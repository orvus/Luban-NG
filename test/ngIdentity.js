const { test } = require('tape');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { EventEmitter } = require('events');
const { transformFileSync } = require('@babel/core');
const vm = require('vm');
const { configureProfile, requestPreferences } = require('../src/electron-app/ngProfile');
const pkg = require('../src/package.json');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const noop = () => {};

function temporaryApp() {
    const paths = { appData: fs.mkdtempSync(path.join(os.tmpdir(), 'Luban NG profile ')) };
    return Object.assign(new EventEmitter(), {
        paths,
        setName(value) { this.name = value; },
        setAppUserModelId(value) { this.id = value; },
        setPath(key, value) { paths[key] = value; },
        getPath(key) { return paths[key]; },
        getLocale: () => 'fr-FR'
    });
}

test('00C / package, installer and pre-existing associations', (t) => {
    const builder = require('js-yaml').load(read('electron-builder.yml'));
    t.equal(pkg.productName, 'Luban NG');
    t.equal(builder.productName, pkg.productName);
    t.equal(builder.appId, 'io.github.orvus.lubanng');
    t.equal(builder.executableName, 'Luban-NG');
    t.equal(builder.nsis.shortcutName, pkg.productName);
    t.equal(builder.nsis.perMachine, false);
    t.equal(builder.nsis.deleteAppDataOnUninstall, false);
    t.notOk(fs.existsSync(path.join(root, 'build/installer.nsh')), 'no upstream install directory override');
    t.deepEqual(builder.fileAssociations, []);
    t.equal(builder.publish, null);
    t.equal(pkg.homepage, 'https://github.com/orvus/Luban-NG');
    t.deepEqual(pkg.config, require('../package.json').config);
    t.notOk(pkg.dependencies['electron-updater'] || pkg.dependencies['@sentry/electron']);
    t.notOk(/react-ga4|machineStore|\buuid\b/.test(read('src/app/lib/gaEvent.ts')));
    t.end();
});

test('00C / starting normally, cancelling and confirming use distinct profiles', (t) => {
    const app = temporaryApp();
    const source = path.join(app.paths.appData, 'Luban Next');
    try {
        fs.mkdirSync(source);
        const file = path.join(source, 'machine.json');
        const original = JSON.stringify({ state: { shouldHideConsole: true, session: { token: 'test-only' } } });
        fs.writeFileSync(file, original);
        configureProfile(app);
        t.equal(app.paths.userData, path.join(app.paths.appData, 'Luban NG'));
        const destination = path.join(app.paths.userData, 'machine.json');
        requestPreferences(app, {}, ['project.snapcnc']);
        const args = ['--import-preferences'];
        const dialog = { showOpenDialogSync: () => [source], showMessageBoxSync: (options) => {
            t.equal(options.defaultId, 0);
            t.equal(options.cancelId, 0);
            return 0;
        } };
        requestPreferences(app, dialog, args);
        t.notOk(fs.existsSync(destination), 'cancel leaves NG untouched');
        dialog.showMessageBoxSync = () => 1;
        requestPreferences(app, dialog, args);
        t.deepEqual(JSON.parse(fs.readFileSync(destination)).state, { shouldHideConsole: true });
        t.equal(fs.readFileSync(file, 'utf8'), original);
        t.ok(fs.readdirSync(app.paths.userData).some(entry => entry.startsWith('.ng-preferences-')));
        fs.rmSync(app.paths.userData, { recursive: true });
        t.equal(fs.readFileSync(file, 'utf8'), original, 'deleting just the NG profile preserves the source');
    } finally {
        fs.rmSync(app.paths.appData, { recursive: true, force: true });
    }
    t.end();
});

test('00C / the legacy HTTP route does not query the upstream version service', (t) => {
    const { code } = transformFileSync(path.join(root, 'src/server/services/api/api-version.js'), {
        babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs']
    });
    const endpoints = {};
    vm.runInNewContext(code, { exports: endpoints });
    endpoints.getLatestVersion({}, {
        status(value) { t.equal(value, 410); return this; },
        send(body) { t.equal(body.code, 'NG_UPDATES_DISABLED'); }
    });
    t.end();
});

// Boot the real main module with local, allowlisted imports and a fake server.
// No renderer, network, OS installer or machine transport is launched.
test('00C / upstream update, download and offline events have no receiver', async (t) => {
    const app = temporaryApp();
    try {
        const ipcMain = Object.assign(new EventEmitter(), { handle: noop });
        const server = new EventEmitter();
        const updater = new EventEmitter();
        const calls = [];
        for (const method of ['setFeedURL', 'checkForUpdates', 'downloadUpdate', 'quitAndInstall']) {
            updater[method] = () => calls.push(method);
        }
        let boot;
        Object.assign(app, {
            commandLine: { appendSwitch: noop },
            requestSingleInstanceLock: () => true,
            whenReady: () => ({ then: fn => { boot = fn; } })
        });
        const contents = Object.assign(new EventEmitter(), {
            session: Object.assign(new EventEmitter(), { setProxy: async () => {} })
        });
        class Window extends EventEmitter {
            constructor() { super(); this.webContents = contents; }
            async loadFile(file) { t.equal(path.basename(file), 'loading.html', 'local startup page'); }
            async loadURL(url) { t.equal(url, 'http://127.0.0.1:31415', 'renderer follows the local server'); }
            setBackgroundColor() {}
            setTitle() {}
            show() {}
        }
        const imports = {
            'core-js': {},
            '@electron/remote/main': { enable: noop, initialize: noop },
            'electron-updater': { autoUpdater: updater },
            electron: {
                app, ipcMain, BrowserWindow: Window,
                Menu: { buildFromTemplate: noop, setApplicationMenu: noop },
                powerSaveBlocker: { start: noop },
                protocol: { registerFileProtocol: noop, registerSchemesAsPrivileged: noop },
                screen: { getPrimaryDisplay: () => ({ workArea: { x: 0, y: 0, width: 1400 } }) },
                session: { defaultSession: { webRequest: { onBeforeRequest: noop } } }
            },
            'electron-store': class extends Map {
                constructor() { super(); t.equal(path.basename(app.paths.userData), 'Luban NG', 'isolated before storage'); }
            },
            'child_process': { fork: (script, args, options) => {
                t.equal(options.env.USER_DATA_DIR, app.paths.userData, 'server inherits NG profile');
                return server;
            } },
            fs, path, url: require('url'), loglevel: { levels: {}, setLevel: noop },
            './DataStorage': { init: noop },
            './electron-app/Menu': class {},
            './electron-app/window': { configureWindow: noop },
            './electron-app/ngProfile': { configureProfile, requestPreferences },
            './package.json': pkg
        };
        const { code } = transformFileSync(path.join(root, 'src/main.js'), {
            babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs']
        });
        vm.runInNewContext(code, {
            __dirname: path.join(root, 'src'), global: {}, console,
            process: { argv: [], env: { NODE_ENV: 'production' }, platform: process.platform },
            require(id) {
                if (!Object.hasOwn(imports, id)) throw new Error(`Unexpected startup import: ${id}`);
                return imports[id];
            }
        });
        await boot();
        server.emit('message', { type: 'serverData', address: '127.0.0.1', port: 31415 });
        await Promise.resolve();
        t.ok(ipcMain.listenerCount('open-saved-path'), 'server started and file dialogs remain registered');
        t.notOk(ipcMain.emit('checkForUpdate', {}, { provider: 'github', owner: 'Snapmaker', repo: 'Luban' }));
        t.notOk(updater.emit('update-available', { version: '99.0.0' }));
        t.notOk(ipcMain.emit('startingDownloadUpdate'));
        t.notOk(updater.emit('update-downloaded', { version: '99.0.0' }));
        t.equal(updater.listenerCount('error'), 0, 'no connection or error subscription');
        updater.on('error', noop);
        updater.emit('error', new Error('ENETUNREACH'));
        t.deepEqual(calls, [], 'no feed, request, download or install');
    } catch (error) {
        t.fail(error.stack);
    } finally {
        fs.rmSync(app.paths.appData, { recursive: true, force: true });
    }
    t.end();
});

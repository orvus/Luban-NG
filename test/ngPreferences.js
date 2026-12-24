// Run directly with Node, or let the project's Tape runner discover this file.
const assert = require('assert').strict;
const fs = require('fs');
const os = require('os');
const path = require('path');
const { migratePreferences } = require('../src/electron-app/ngPreferences');

const save = (dir, name, state) => fs.writeFileSync(
    path.join(dir, name), JSON.stringify({ version: '4.15.0', state })
);
const read = (dir, name) => fs.readFileSync(path.join(dir, name), 'utf8');

function scenario(title, run) {
    const check = () => {
        const root = fs.mkdtempSync(path.join(os.tmpdir(), 'Luban NG test '));
        try {
            const sourceDir = path.join(root, 'Luban Next');
            const destinationDir = path.join(root, 'Luban NG');
            fs.mkdirSync(sourceDir);
            fs.mkdirSync(destinationDir);
            run({ sourceDir, destinationDir, consent: true });
        } finally {
            fs.rmSync(root, { recursive: true, force: true });
        }
    };
    if (require.main === module) {
        check();
        console.log(`ok - ${title}`);
    } else {
        require('tape')(title, (t) => {
            t.doesNotThrow(check);
            t.end();
        });
    }
}

scenario('declining migration skips even unreadable preferences', (options) => {
    const { sourceDir, destinationDir } = options;
    fs.writeFileSync(path.join(sourceDir, 'machine.json'), '{');
    save(destinationDir, 'editor.json', { objectListSize: { width: 350 } });
    const initial = read(destinationDir, 'editor.json');
    [false, undefined, 'true', 1].forEach((consent) => {
        assert.deepEqual(migratePreferences({ ...options, consent }), {
            status: 'declined', files: [], backupDir: null,
        });
    });
    assert.deepEqual(fs.readdirSync(destinationDir), ['editor.json']);
    assert.equal(read(destinationDir, 'editor.json'), initial);
});

scenario('only safe scalar preferences cross profiles and the backup excludes tokens', (options) => {
    const { sourceDir, destinationDir } = options;
    save(sourceDir, 'editor.json', {
        objectListSize: { width: 390, height: 155, extra: 'private' },
        toolPathListSize: { height: 190 },
        laserLastDefinitionId: 'private',
    });
    save(sourceDir, 'machine.json', {
        session: { token: 'private' },
        server: { token: 'private' },
        shouldCheckForUpdate: true,
        shouldHideConsole: false,
        shouldAutoPreviewGcode: true,
        machine: { series: 'private' },
    });
    save(sourceDir, 'config.json', { projectFile: 'private' });
    save(destinationDir, 'machine.json', {
        shouldHideConsole: true, session: { token: 'keep-existing' }, shouldCheckForUpdate: false,
    });
    save(destinationDir, 'editor.json', { objectListSize: { width: 285, local: true } });
    const before = fs.readdirSync(sourceDir).map(name => read(sourceDir, name));
    const result = migratePreferences(options);
    assert.equal(result.status, 'copied');
    assert.deepEqual(result.files, ['editor.json', 'machine.json']);
    assert.deepEqual(fs.readdirSync(sourceDir).map(name => read(sourceDir, name)), before);
    assert.equal(fs.existsSync(path.join(destinationDir, 'config.json')), false);
    assert.deepEqual(JSON.parse(read(destinationDir, 'editor.json')), {
        version: '4.15.0',
        state: { objectListSize: { width: 390, height: 155, local: true }, toolPathListSize: { height: 190 } },
    });
    assert.deepEqual(JSON.parse(read(destinationDir, 'machine.json')).state, {
        shouldHideConsole: false, shouldAutoPreviewGcode: true,
        session: { token: 'keep-existing' }, shouldCheckForUpdate: false,
    });
    assert.deepEqual(fs.readdirSync(result.backupDir), ['previous.json']);
    assert.deepEqual(JSON.parse(read(result.backupDir, 'previous.json')), {
        'editor.json': { 'objectListSize.width': 285, 'objectListSize.height': null, 'toolPathListSize.height': null },
        'machine.json': { shouldHideConsole: true, shouldAutoPreviewGcode: null },
    });
    assert.deepEqual(migratePreferences(options), { status: 'unchanged', files: [], backupDir: null });
    assert.equal(fs.readdirSync(destinationDir).length, 3);
});

scenario('a new profile receives only compatible preferences with the current version', (options) => {
    const { sourceDir, destinationDir } = options;
    save(sourceDir, 'machine.json', { session: { token: 'private' } });
    assert.equal(migratePreferences(options).status, 'unchanged');
    assert.deepEqual(fs.readdirSync(destinationDir), []);
    save(sourceDir, 'editor.json', { toolPathListSize: { height: 140 } });
    assert.deepEqual(migratePreferences(options).files, ['editor.json']);
    assert.deepEqual(JSON.parse(read(destinationDir, 'editor.json')), {
        version: require('../src/package.json').version, state: { toolPathListSize: { height: 140 } },
    });
    assert.equal(fs.existsSync(path.join(destinationDir, 'machine.json')), false);
});

scenario('invalid input or destination aborts before changing the first store', (options) => {
    const { sourceDir, destinationDir } = options;
    save(sourceDir, 'editor.json', { objectListSize: { width: 388 } });
    save(sourceDir, 'machine.json', { shouldAutoPreviewGcode: 'private' });
    assert.throws(() => migratePreferences(options), /NG_INVALID_PREFERENCE/);
    assert.deepEqual(fs.readdirSync(destinationDir), []);
    save(sourceDir, 'machine.json', { shouldAutoPreviewGcode: false });
    fs.writeFileSync(path.join(destinationDir, 'machine.json'), 'invalid and private');
    assert.throws(() => migratePreferences(options), /^Error: NG_INVALID_PREFERENCES_JSON$/);
    assert.equal(read(destinationDir, 'machine.json'), 'invalid and private');
    assert.deepEqual(fs.readdirSync(destinationDir), ['machine.json']);
});

scenario('rejects overlapping profiles and indirect files', (options) => {
    const { sourceDir, destinationDir } = options;
    save(sourceDir, 'editor.json', { objectListSize: { width: 388 } });
    assert.throws(() => migratePreferences({ ...options, destinationDir: sourceDir }), /NG_OVERLAPPING_PROFILES/);
    const nested = path.join(sourceDir, 'nested');
    fs.mkdirSync(nested);
    assert.throws(() => migratePreferences({ ...options, destinationDir: nested }), /NG_OVERLAPPING_PROFILES/);
    fs.symlinkSync(sourceDir, path.join(destinationDir, 'editor.json'), 'junction');
    assert.throws(() => migratePreferences(options), /NG_INVALID_PREFERENCES_FILE/);
    assert.deepEqual(fs.readdirSync(destinationDir), ['editor.json']);
});

scenario('failure on the second store rolls back both new and existing destinations', (options) => {
    const { sourceDir, destinationDir } = options;
    save(sourceDir, 'editor.json', { objectListSize: { width: 388 } });
    save(sourceDir, 'machine.json', { shouldHideConsole: false });
    save(destinationDir, 'machine.json', { shouldHideConsole: true });
    const originalMachine = read(destinationDir, 'machine.json');
    const rename = fs.renameSync;
    try {
        fs.renameSync = (from, to) => {
            if (path.basename(to) === 'machine.json') {
                throw new Error('simulated write failure');
            }
            return rename(from, to);
        };
        assert.throws(() => migratePreferences(options), /simulated write failure/);
        assert.deepEqual(fs.readdirSync(destinationDir), ['machine.json']);
        save(destinationDir, 'editor.json', { objectListSize: { width: 310 } });
        const originalEditor = read(destinationDir, 'editor.json');
        assert.throws(() => migratePreferences(options), /simulated write failure/);
        assert.equal(read(destinationDir, 'editor.json'), originalEditor);
    } finally {
        fs.renameSync = rename;
    }
    assert.equal(read(destinationDir, 'machine.json'), originalMachine);
    assert.deepEqual(fs.readdirSync(destinationDir).sort(), ['editor.json', 'machine.json']);
});

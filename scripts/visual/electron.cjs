const fs = require('fs');
const path = require('path');
const { app, BrowserWindow } = require('electron');
const { out, software, mockLock } = JSON.parse(process.env.NG_VISUAL);
const projects = require('../../test/fixtures/ng/projects.json');
// A single colour keeps both contours without invoking the colour separation wizard.
const plate = fs.readFileSync(path.resolve(__dirname, '../../test/fixtures/ng/plate.svg'), 'utf8').replace('#ff0000', '#0000ff');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const url = `http://127.0.0.1:${require('../../package.json').config.CLIENT_PORT}/`;
const shots = [];
require('./profile.cjs')({ software, mockLock });

async function until(label, test) {
    const limit = Date.now() + 30000;
    do {
        if (await test()) return;
        await pause(150);
    } while (Date.now() < limit);
    throw new Error(`Délai dépassé — ${label}`);
}

async function run() {
    let win;
    await until('éditeur', () => {
        win = BrowserWindow.getAllWindows().find(w => w.isVisible() && w.webContents.getURL().startsWith(url));
        return win && !win.webContents.isLoadingMainFrame();
    });
    const web = win.webContents;
    const call = (action, ...args) => web.executeJavaScript(`window.ngVisual.${action}(...${JSON.stringify(args)})`);
    const home = async () => {
        await web.loadURL(`${url}?lang=fr`);
        await until('accueil', () => call('home'));
    };
    const activate = async label => {
        win.focus();
        web.focus();
        await call('focus', label);
        await pause(120);
        web.sendInputEvent({ type: 'keyDown', keyCode: 'Space' });
        web.sendInputEvent({ type: 'keyUp', keyCode: 'Space' });
        await until(label, async () => !(await call('ready', label)));
        await pause(300);
    };

    web.setZoomFactor(1);
    win.setPosition(0, 0);
    for (const { name, headType: head, diameter } of projects) {
        const rotary = diameter > 0;
        const capture = async view => {
            for (const [width, height] of [[1440, 900], [1024, 720]]) {
                const file = `${name}-${view}-${width}x${height}.png`;
                win.setContentSize(width, height);
                await until(file, () => web.executeJavaScript(`innerWidth === ${width} && innerHeight === ${height}`));
                await web.executeJavaScript('document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))');
                await pause(400);
                const checks = await call('inspect', head, rotary, view);
                const image = await web.capturePage();
                if (image.getSize().width !== width || image.getSize().height !== height) throw new Error(file);
                fs.writeFileSync(path.join(out, file), image.toPNG(), { flag: 'wx' });
                shots.push({ name, view, width, height, file, checks });
                console.log('00G', file, ...checks);
            }
        };
        await home();
        await call('begin', head, rotary);
        await until(name, () => call('ready', 'Confirmer'));
        await capture('setup');
        await activate('Confirmer');
        if (head === 'laser' && rotary) {
            await call('importFile', head, null);
            await until('erreur', () => call('ready', 'Fermer'));
            await capture('error');
            await activate('Fermer');
        }
        await call('importFile', head, plate);
        await until('import', () => call('loaded', head, rotary, 0));
        await call('processModel', head);
        const count = head === 'laser' ? 1 : 2;
        await until('parcours', () => call('loaded', head, rotary, count));
        await capture('process');

        const target = await call('save', head);
        const profile = app.getPath('userData');
        const ext = head === 'laser' ? '.snaplzr' : '.snapcnc';
        if (path.basename(target) !== target || path.extname(target) !== ext) throw new Error('Archive invalide');
        const archive = path.join(profile, name + ext);
        fs.copyFileSync(path.join(profile, 'Tmp', target), archive);
        await home();
        await until('récupération', () => call('ready', 'Reprendre'));
        await capture('resume');
        await activate('Reprendre');
        await until('reprise', () => call('loaded', head, rotary, count));
        await call('process', head);
        await capture('restored');

        await call('clear', head);
        await home();
        await call('open', { name: name + ext, path: archive });
        await until('réouverture', () => call('loaded', head, rotary, count, name + ext));
        await call('process', head);
        await capture('reopened');
        await call('clear', head);
    }
    const gpu = app.getGPUFeatureStatus();
    fs.writeFileSync(path.join(out, 'shots.json'), JSON.stringify({ shots, gpu }, null, 2), { flag: 'wx' });
}

run().then(() => app.exit(0), (error) => {
    console.error('00G', error.message);
    app.exit(1);
});

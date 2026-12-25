const fs = require('fs');
const path = require('path');
const { app } = require('electron');

module.exports = ({ software, mockLock }) => {
    if (software) app.commandLine.appendSwitch('disable-gpu');
    if (mockLock && process.platform === 'linux') app.requestSingleInstanceLock = () => true;
    app.commandLine.appendSwitch('force-device-scale-factor', '1');
    app.commandLine.appendSwitch('lang', 'fr');
    app.on('web-contents-created', (_, contents) => {
        contents.on('did-start-navigation', (event, url) => {
            if (!url.startsWith('http://127.0.0.1:18080/')) return;
            // Keep the dynamic dev bundle in memory. Only the image assets use Luban's local protocol.
            contents.session.webRequest.onBeforeRequest((request, done) => {
                const target = new URL(request.url);
                const remote = !['127.0.0.1', 'localhost'].includes(target.hostname);
                if (/^(http|ws)s?:$/.test(target.protocol) && remote) return done({ cancel: true });
                if (target.protocol === 'http:' && target.pathname.startsWith('/resources/images/')) {
                    return done({ redirectURL: request.url.replace(/^http/, 'luban') });
                }
                return done({});
            });
        });
        contents.on('will-attach-webview', event => event.preventDefault());
        contents.setWindowOpenHandler(() => ({ action: 'deny' }));
    });
    require('../doctor.preview.cjs');
    const profile = app.getPath('userData');
    if (path.basename(profile) !== 'Luban NG' || !path.basename(path.dirname(profile)).startsWith('luban-ng-preview-')) {
        throw new Error('Profil isolé absent.');
    }
    const state = {
        machine: {
            series: 'Snapmaker 2.0 A350',
            toolHead: {
                printingToolhead: 'singleExtruderToolheadForSM2',
                laserToolhead: 'levelTwoLaserToolheadForSM2',
                cncToolhead: 'levelTwoCNCToolheadForSM2',
            },
        },
        settings: { guideVersion: 4, finishGuide: true },
        guideTours: { guideTourscnc4Axis: true, guideTourslaser4Axis: true, guideTourslaser: true, guideTourscnc: true },
    };
    fs.mkdirSync(profile, { recursive: true });
    fs.writeFileSync(path.join(profile, 'machine.json'), JSON.stringify({ version: require('../../package.json').version, state }));
};

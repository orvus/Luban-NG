// Recette manuelle du build de développement, uniquement dans un environnement isolé.
const fs = require('fs');
const { createRequire } = require('module');
const os = require('os');
const path = require('path');
const { mockSerial } = require('./doctor.cjs');

if (process.type !== 'browser' || process.env.ELECTRON_RUN_AS_NODE) {
    throw new Error('Démarrer cette recette avec le binaire Electron du clone.');
}
const { app } = require('electron');
const fromOutput = createRequire(path.resolve(__dirname, '../output/src/main.js'));
const main = fromOutput.resolve('./main.js');
const serial = fromOutput.resolve('serialport');
if (require.cache[main] || require.cache[serial]) {
    throw new Error('Recette interrompue, processus déjà initialisé.');
}

// Le serveur de développement utilise le même processus CommonJS que main.js.
function replaceServerModule(name, exports) {
    const file = fromOutput.resolve(name);
    if (require.cache[file]) {
        throw new Error('Recette interrompue, module déjà initialisé.');
    }
    require.cache[file] = { id: file, filename: file, loaded: true, exports: { __esModule: true, ...exports } };
}
const bindings = fromOutput('serialport');
require.cache[serial].exports = { ...bindings, SerialPort: mockSerial(bindings) };
replaceServerModule('./server/services/machine/network-discover/NetworkedMachineFinder', {
    default: { list: async () => [] },
});
// Le canal UDP réel ouvrirait un port dès son import, même sans découverte.
class OfflineUdpChannel {
    async test() { return false; }
    async connectionOpen() { return false; }
}
replaceServerModule('./server/services/machine/channels/SacpUdpChannel', {
    default: OfflineUdpChannel, sacpUdpChannel: new OfflineUdpChannel(),
});
// Le profil vierge déclenche sinon le téléchargement d’une police et de cartes caméra.
replaceServerModule('./server/lib/downloadManager', {
    default: { downloadIfNotExist: async () => {}, download: async () => {
        throw new Error('Téléchargement indisponible hors ligne');
    } },
});

// The Home screen requests Snapmaker news even with no machine selected.
// Return the normal empty state and keep Chromium on loopback in this preview.
const offline = (req, res) => res.status(503).send({});
replaceServerModule('./server/services/api/api-online-resources-service', {
    getInformationFlowData: (req, res) => res.status(200).send({}),
    getCaseList: offline,
    getSvgShapeList: offline,
    getSvgShapeLabelList: offline,
    getUserInfoData: offline,
});
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'luban-ng-preview-'));
app.setPath('appData', profile);
app.setPath('userData', profile);
process.env.NODE_ENV = 'development';
console.log('Profil temporaire de recette —', profile);
console.log('Port factice LUBAN-NG-MOCK et découverte réseau simulée.');
fromOutput(main);

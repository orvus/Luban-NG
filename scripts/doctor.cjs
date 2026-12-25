// Exécuté par le binaire Electron du clone avec ELECTRON_RUN_AS_NODE=1.
const { createRequire } = require('module');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const fromProject = createRequire(path.join(root, 'package.json'));
const mockPath = 'LUBAN-NG-MOCK';

function mockSerial(serial) {
    const { SerialPortMock } = serial;
    if (!SerialPortMock || !SerialPortMock.binding || SerialPortMock === serial.SerialPort) {
        throw new Error('SerialPortMock indisponible');
    }
    SerialPortMock.binding.createPort(mockPath);
    // MachineDiscoverer ne présente que les entrées munies d’un productId.
    class PreviewPort extends SerialPortMock {
        static async list() {
            return [{ path: mockPath, manufacturer: 'Luban NG', productId: '0000', serialNumber: 'MOCK' }];
        }
    }
    return PreviewPort;
}

async function probe() {
    const { electron, node, modules: abi } = process.versions;
    if (!electron || process.env.ELECTRON_RUN_AS_NODE !== '1') {
        throw new Error('La sonde requiert Electron en mode Node');
    }
    const checks = [];
    async function test(name, action) {
        try {
            checks.push({ name, status: 'ok', detail: await action() });
        } catch (error) {
            const message = String(error.message);
            let status = 'error';
            if (/NODE_MODULE_VERSION|compiled against a different Node/i.test(message)) {
                status = 'abi';
            } else if (error.code === 'MODULE_NOT_FOUND' || /no native build|bindings file|no built binary/i.test(message)) {
                status = 'missing';
            }
            checks.push({ name, status, detail: message.replace(/\s+/g, ' ').slice(0, 400) });
        }
    }

    await test('@snapmaker/luban-platform', () => {
        const platform = fromProject('@snapmaker/luban-platform');
        if (!platform.WorkflowStatus) {
            throw new Error('Export WorkflowStatus absent');
        }
        return 'module CommonJS chargé';
    });
    for (const name of ['font-scanner', '@serialport/bindings-cpp']) {
        await test(name, () => {
            const load = name === 'font-scanner' ? fromProject : createRequire(fromProject.resolve('serialport'));
            const initial = new Set(Object.keys(require.cache));
            try {
                load(name);
            } catch (error) {
                // font-scanner 0.2.1 masque les erreurs du chargeur natif derrière
                // le même message que l’absence du binaire. Relever l’erreur réelle.
                if (name === 'font-scanner' && /no built binary/i.test(error.message)) {
                    const folder = path.dirname(load.resolve(name));
                    for (const mode of ['Release', 'Debug']) {
                        const binary = path.join(folder, 'build', mode, 'fontmanager.node');
                        if (fs.existsSync(binary)) {
                            load(binary);
                        }
                    }
                }
                throw error;
            }
            const binary = Object.keys(require.cache).find(file => !initial.has(file) && file.endsWith('.node'));
            if (!binary) {
                throw new Error('Chargement du binaire natif non confirmé');
            }
            return path.basename(binary);
        });
    }
    await test('SerialPortMock', async () => {
        const Port = mockSerial(fromProject('serialport'));
        const port = new Port({ path: mockPath, baudRate: 115200, autoOpen: false });
        await new Promise((resolve, reject) => port.open(error => (error ? reject(error) : resolve())));
        await new Promise((resolve, reject) => port.close(error => (error ? reject(error) : resolve())));
        return 'ouverture et fermeture du port factice';
    });
    return { electron, node, abi, platform: process.platform, arch: process.arch, checks };
}

module.exports = { probe, mockSerial };
if (require.main === module) {
    probe().then(result => {
        process.stdout.write(JSON.stringify(result));
    }).catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

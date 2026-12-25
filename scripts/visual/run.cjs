const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { parseArgs } = require('util');
const { setDefaultResultOrder } = require('dns');
const revision = require('../../build/revision');
const serve = require('./renderer.cjs');
const { review } = require('./compare.cjs');

async function run() {
    const { values } = parseArgs({
        options: {
            out: { type: 'string' },
            baseline: { type: 'string' },
            software: { type: 'boolean', default: false },
            'mock-lock': { type: 'boolean', default: false },
        },
    });
    if (!values.out) throw new Error('Dossier neuf requis avec --out');
    const out = path.resolve(values.out);
    const baseline = values.baseline && path.resolve(values.baseline);
    const software = values.software;
    const mockLock = values['mock-lock'];
    if (mockLock && process.platform !== 'linux') throw new Error('--mock-lock réservé au banc Linux');
    const commit = revision();
    if (!commit) throw new Error('Révision Git introuvable');
    if (baseline) fs.accessSync(path.join(baseline, 'report.json'));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.mkdirSync(out); // EEXIST is intentional. Never replace a reference.
    setDefaultResultOrder('ipv4first');
    const server = await serve();
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-visual-'));
    try {
        fs.mkdirSync(path.join(tmp, 'Downloads'));
        const options = { out, software, mockLock };
        const child = spawn(require('electron'), [path.join(__dirname, 'electron.cjs')], {
            stdio: ['ignore', 'inherit', 'inherit'],
            env: {
                ...process.env,
                TMP: tmp, TEMP: tmp, TMPDIR: tmp, HOME: tmp,
                NG_VISUAL: JSON.stringify(options),
            },
            timeout: 300000,
        });
        await new Promise((resolve, reject) => {
            child.on('error', reject);
            child.on('exit', code => code === 0 ? resolve() : reject(new Error(`Electron interrompu (${code})`)));
        });
        const { shots, gpu } = JSON.parse(fs.readFileSync(path.join(out, 'shots.json'), 'utf8'));
        const environment = {
            protocol: 1, platform: process.platform, arch: process.arch,
            electron: require('electron/package.json').version, locale: 'fr', mockLock,
            mode: software ? 'logiciel' : 'natif demandé',
            gpu,
        };
        const passed = review(out, { revision: commit, environment, shots }, baseline);
        console.log('00G', passed ? 'OK' : 'Écarts à examiner', path.join(out, 'rapport.md'));
        if (!passed) process.exitCode = 1;
    } finally {
        await server.stop();
        fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
    }
}
run().catch((error) => {
    console.error(error.message);
    process.exit(1);
});

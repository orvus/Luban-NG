import fs from 'fs';
import os from 'os';
import path from 'path';
import { PNG } from 'pngjs';
import { test } from 'tape';
import { archiveApi } from './fixtures/ng/archiveApi';
import audit from '../scripts/visual/audit.cjs';
import { compare, checkReference, review } from '../scripts/visual/compare.cjs';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});

test('00G | contrôler les boutons et les alertes en fenêtre étroite', (t) => {
    const rect = { width: 120, height: 32, left: 80, top: 50, right: 200, bottom: 82 };
    const style = { visibility: 'visible', opacity: '1' };
    const node = {
        getBoundingClientRect: () => rect,
        contains: v => v === node,
        clientWidth: 120,
        scrollWidth: 120,
        clientHeight: 32,
        scrollHeight: 32
    };
    const viewport = {
        getComputedStyle: () => style,
        document: { elementFromPoint: () => node },
        innerWidth: 1024,
        innerHeight: 720
    };
    t.equal(audit(node, viewport), null, 'contrôle visible');
    t.equal(audit(null, viewport), 'absent', 'alerte supprimée');
    t.equal(audit({ ...node, scrollWidth: 144 }, viewport), 'texte tronqué', 'libellé français trop long');
    style.opacity = '0';
    t.equal(audit(node, viewport), 'masqué', 'alerte transparente');
    style.opacity = '1';
    viewport.document.elementFromPoint = () => null;
    t.equal(audit(node, viewport), 'recouvert', 'bouton sous une modale');
    rect.right = 1028;
    t.equal(audit(node, viewport), 'hors cadre', 'bouton partiellement hors fenêtre');
    t.end();
});

test('00G | seuils et références incompatibles', (t) => {
    const image = () => new PNG({ width: 100, height: 10, fill: true });
    const before = image();
    const after = image();
    after.data[0] = 16;
    t.equal(compare(before, after, 100, 10).count, 0, 'bruit au seuil');
    after.data[0] = 17;
    t.equal(compare(before, after, 100, 10).failed, false, 'un pixel sur mille toléré');
    after.data[4] = 17;
    const { count, failed, diff } = compare(before, after, 100, 10);
    t.equal(count, 2, 'deux pixels changés');
    t.ok(failed, 'refus au-delà du seuil');
    t.equal(diff.data[0], 220, 'écart visible en magenta');
    t.throws(() => compare(before, after, 100, 11), /Dimensions/);
    const ref = { environment: { mode: 'software' }, shots: [{ file: 'a.png' }] };
    t.throws(() => checkReference(ref, { ...ref, environment: { mode: 'native' } }), /Environnement/);
    t.throws(() => checkReference(ref, { ...ref, shots: [] }), /Scénarios/);
    t.end();
});

test('00G | l’éditeur retrouve la session sans corps GET ni profil d’impression', async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-session-'));
    const invoke = async (endpoint, request) => {
        let response;
        await endpoint(request, {
            status(code) { return { send() { response = code; } }; },
            send(body) { response = body; },
            end() {}
        });
        return response;
    };
    try {
        const { getEnv, recoverEnv } = archiveApi(root);
        fs.mkdirSync(path.join(root, 'Tmp'));
        for (const headType of ['laser', 'cnc']) {
            const dir = path.join(root, 'Env', headType);
            fs.mkdirSync(dir, { recursive: true });
            const content = JSON.stringify({
                machineInfo: { headType, series: 'A350' },
                models: [{ originalName: 'plate.svg', uploadName: 'plate.svg' }]
            });
            fs.writeFileSync(path.join(dir, 'config.json'), content);
            fs.writeFileSync(path.join(dir, 'plate.svg'), headType);
            t.deepEqual(await invoke(getEnv, { query: { headType } }), { result: 1, content }, 'GET du navigateur');
            t.deepEqual(await invoke(getEnv, { body: { headType } }), { result: 1, content }, 'ancien client');
            t.deepEqual(await invoke(recoverEnv, { body: { content } }), { result: 1 }, 'restauration sans extrudeur');
            t.equal(fs.readFileSync(path.join(root, 'Tmp', 'plate.svg'), 'utf8'), headType, 'modèle copié');
        }
        t.deepEqual(await invoke(getEnv, { query: { headType: 'printing' } }), { result: 0 }, 'impression sans session');
        for (const headType of [undefined, 'unknown', ['laser']]) {
            t.equal(await invoke(getEnv, { query: { headType } }), 400, 'type de tête invalide');
        }
    } catch (error) {
        t.error(error);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
        t.end();
    }
});

test('00G | les différences sont examinables sans écraser la référence', (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-review-'));
    const write = (revision, black, baseline) => {
        const out = path.join(root, revision);
        fs.mkdirSync(out);
        const file = 'laser-flat-process-12x10.png';
        const image = new PNG({ width: 12, height: 10, fill: true });
        if (!black) image.data[0] = 255;
        fs.writeFileSync(path.join(out, file), PNG.sync.write(image));
        const shot = { name: 'laser-flat', view: 'process', width: 12, height: 10, file, checks: [] };
        return review(out, { revision, environment: { platform: 'linux', mode: 'logiciel' }, shots: [shot] }, baseline);
    };
    try {
        t.ok(write('avant', true), 'référence créée');
        const baseline = path.join(root, 'avant');
        const original = fs.readFileSync(path.join(baseline, 'report.json'), 'utf8');
        t.ok(write('stable', true, baseline), 'comparaison identique');
        t.notOk(write('apres', false, baseline), 'écart hors seuil');
        const report = JSON.parse(fs.readFileSync(path.join(root, 'apres', 'report.json'), 'utf8'));
        t.equal(report.baseline, 'avant', 'révision de référence');
        t.equal(report.shots[0].changed, 1, 'écart conservé');
        t.ok(fs.existsSync(path.join(root, 'apres', report.shots[0].delta)), 'image de différence');
        t.equal(fs.readFileSync(path.join(baseline, 'report.json'), 'utf8'), original, 'rapport de départ intact');
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
        t.end();
    }
});

const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const limits = { channel: 16, ratio: 0.001 };

function compare(before, after, width, height) {
    for (const image of [before, after]) {
        if (image.width !== width || image.height !== height) throw new Error('Dimensions incompatibles');
    }
    const diff = new PNG({ width, height });
    let count = 0;
    for (let i = 0; i < after.data.length; i += 4) {
        let changed = false;
        for (let c = i; c < i + 4; c++) {
            if (Math.abs(before.data[c] - after.data[c]) > limits.channel) changed = true;
        }
        if (changed) {
            count++;
            diff.data.set([220, 0, 100, 255], i);
        } else {
            const grey = 165 + Math.floor(after.data[i + 1] / 3);
            diff.data.fill(grey, i, i + 3);
            diff.data[i + 3] = 255;
        }
    }
    return { count, failed: count > width * height * limits.ratio, diff };
}

function checkReference(report, reference) {
    if (JSON.stringify(reference.environment) !== JSON.stringify(report.environment)) {
        throw new Error('Environnement de référence incompatible');
    }
    const inventory = data => data.shots.map(({ file }) => file).sort();
    if (JSON.stringify(inventory(report)) !== JSON.stringify(inventory(reference))) {
        throw new Error('Scénarios de référence incompatibles');
    }
}

function review(out, report, baseline) {
    const lines = [
        '# Recette visuelle de Luban NG', '',
        `Révision \`${report.revision}\` · ${report.environment.platform} · ${report.environment.mode} · fr · A350 · 10 W · 200 W`, '',
    ];
    if (baseline) {
        const reference = JSON.parse(fs.readFileSync(path.join(baseline, 'report.json'), 'utf8'));
        checkReference(report, reference);
        report.baseline = reference.revision;
        lines.push(`Référence \`${reference.revision}\``, '');
    }
    lines.push('| Scénario | Vue | Capture | Écart en pixels | Contrôles |', '|---|---|---|---|---|');
    for (const shot of report.shots) {
        const { name, view, file, width, height, checks } = shot;
        let delta = '—';
        if (baseline) {
            const read = root => PNG.sync.read(fs.readFileSync(path.join(root, file)));
            const { count, failed, diff } = compare(read(baseline), read(out), width, height);
            shot.changed = count;
            delta = String(count);
            if (count) {
                shot.delta = `diff-${file}`;
                fs.writeFileSync(path.join(out, shot.delta), PNG.sync.write(diff), { flag: 'wx' });
                delta = `[${count}](${shot.delta})`;
            }
            if (failed) checks.push('Seuil dépassé');
        }
        lines.push(`| ${name} | ${view} | [${width} × ${height}](${file}) | ${delta} | ${checks.join(', ') || 'OK'} |`);
    }
    report.limits = limits;
    report.passed = report.shots.every(s => s.checks.length === 0);
    fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2), { flag: 'wx' });
    fs.writeFileSync(path.join(out, 'rapport.md'), lines.join('\n') + '\n', { flag: 'wx' });
    return report.passed;
}

module.exports = { compare, checkReference, review };

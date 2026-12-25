import fs from 'fs';
import os from 'os';
import path from 'path';
import { test } from 'tape';
import { importPhysicalSvg } from '../src/shared/lib/SVGParser/physical';

require('./fixtures/ng/register-typescript');
const { parseDrawing, previewDrawing, renderDrawing } = require('../src/shared/lib/DXFParser/physical');

function drawing(entities, unit = 4, blocks = []) {
    const header = unit ? [0, 'SECTION', 2, 'HEADER', 9, '$INSUNITS', 70, unit, 0, 'ENDSEC'] : [];
    return [...header,
        0, 'SECTION', 2, 'TABLES', 0, 'LAYER', 2, 'Outline', 62, 1, 0, 'LAYER', 2, 'Note', 62, -3, 0, 'ENDSEC',
        0, 'SECTION', 2, 'BLOCKS', ...blocks, 0, 'ENDSEC',
        0, 'SECTION', 2, 'ENTITIES', ...entities, 0, 'ENDSEC', 0, 'EOF'
    ].join('\n');
}

function plate(unit) {
    const k = unit === 4 ? 25.4 : 1;
    return drawing([
        0, 'CIRCLE', 8, 'Outline', 10, 0, 20, 0, 40, k / 2,
        0, 'INSERT', 2, 'plate', 8, 'Holes', 62, 5, 10, k, 20, k * 2, 41, 2, 42, 2, 50, 90,
        0, 'LINE', 8, 'Note', 10, 0, 20, 0, 11, 99, 21, 99
    ], unit, [
        0, 'BLOCK', 2, 'PLATE', 10, k, 20, k,
        0, 'CIRCLE', 8, '0', 62, 0, 10, k * 2, 20, k, 40, k / 8,
        0, 'CIRCLE', 8, '0', 62, 0, 10, k, 20, k * 2, 40, k / 8,
        0, 'ENDBLK'
    ]);
}

test('DXF inches and millimetres give identical contours, rotated holes and selected physical SVG', async t => {
    const inch = parseDrawing(plate(1));
    const metric = parseDrawing(plate(4));
    t.deepEqual(inch.summary.groups.map(g => [g.layer, g.color, g.hidden]), [
        ['Outline', '#ff0000', false], ['Holes', '#0000ff', false], ['Note', '#00ff00', true]
    ], 'BYLAYER, BYBLOCK and off layer');
    inch.geometry.slice(0, 2).forEach((group, i) => {
        group.contours.forEach(({ points }, j) => {
            const mm = metric.geometry[i].contours[j].points;
            t.ok(points.length === mm.length && points.every(([x, y], n) => Math.hypot(x * 25.4 - mm[n][0], y * 25.4 - mm[n][1]) < 0.00001));
        });
    });
    inch.geometry[1].contours.forEach(({ points }, i) => {
        const center = i ? [-1, 2] : [1, 4];
        t.ok(points.every(([x, y]) => Math.abs(Math.hypot(x - center[0], y - center[1]) - 0.25) < 1e-8), 'block base, rotation and insertion');
    });
    const selection = { unit: 1, ids: [inch.summary.groups[0].id] };
    const plan = previewDrawing(inch.summary, selection);
    t.equal(plan.witness, 1);
    t.equal(plan.width, 25.4);
    const svg = renderDrawing(plate(1), selection);
    t.notOk(/Holes|Note|#0000ff|#00ff00/.test(svg), 'unselected paths absent');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dxf-import-'));
    try {
        const file = path.join(dir, 'drawing.svg');
        fs.writeFileSync(file, svg);
        const normalized = await importPhysicalSvg(file);
        t.ok(Math.abs(normalized.width - 25.4) <= 0.01 && Math.abs(normalized.height - 25.4) <= 0.01);
        t.deepEqual(normalized.report.layers, ['Outline']);
        t.ok(Math.abs(normalized.boundingBox.maxX - normalized.boundingBox.minX - 25.4) <= 0.01, 'actual parser contour');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
        t.end();
    }
});

test('DXF units, 3D exclusion and unsupported entities require an explicit choice', t => {
    const text = drawing([
        0, 'LINE', 10, 0, 20, 0, 11, 3, 21, 4, 420, 1193046,
        0, 'LINE', 10, 20, 20, 30, 31, 5, 11, 30, 21, 40,
        0, 'CIRCLE', 230, -1, 40, 100,
        0, 'INSERT', 2, 'loop', 0, 'TEXT', 1, 'item', 0, 'DIMENSION', 0, 'HATCH'
    ], 0, [0, 'BLOCK', 2, 'loop', 0, 'INSERT', 2, 'loop', 0, 'ENDBLK']);
    const { summary } = parseDrawing(text);
    t.equal(summary.unit, 0);
    t.equal(summary.groups[0].color, '#123456');
    t.deepEqual(summary.offPlane, [['LINE', 1], ['CIRCLE', 1]]);
    t.deepEqual(summary.skipped, [['INSERT · LOOP', 1], ['TEXT', 1], ['DIMENSION', 1], ['HATCH', 1]]);
    const choice = { ids: [summary.groups[0].id] };
    t.throws(() => renderDrawing(text, choice));
    t.throws(() => renderDrawing(text, { ...choice, unit: 4 }));
    t.throws(() => renderDrawing(text, { ids: [], unit: 4, exclude3D: true }));
    t.ok(renderDrawing(text, { ...choice, unit: 5, exclude3D: true }).includes('width="30mm"'));
    t.end();
});

test('DXF arcs, both kinds of bulged polylines, clamped splines and rational weights', t => {
    const text = drawing([
        0, 'ARC', 10, 0, 20, 0, 40, 10, 50, 0, 51, 90,
        0, 'LWPOLYLINE', 10, 0, 20, 0, 42, 1, 10, 20, 20, 0,
        0, 'POLYLINE', 0, 'VERTEX', 10, 0, 20, 0, 42, -1, 0, 'VERTEX', 10, 20, 20, 0, 0, 'SEQEND',
        0, 'SPLINE', 71, 2, 40, 0, 40, 0, 40, 0, 40, 1, 40, 1, 40, 1,
        10, 0, 20, 0, 10, 10, 20, 20, 10, 20, 20, 0,
        0, 'SPLINE', 71, 2, 40, 0, 40, 0, 40, 0, 40, 1, 40, 1, 40, 1,
        41, 1, 41, Math.SQRT1_2, 41, 1, 10, 10, 20, 0, 10, 10, 20, 10, 10, 0, 20, 10
    ]);
    const { geometry, summary } = parseDrawing(text);
    t.deepEqual(summary.skipped, []);
    const [arc, below, above, spline, weighted] = geometry[0].contours.map(c => c.points);
    t.ok(arc.length > 10);
    t.ok(below.some(([x, y]) => Math.abs(x - 10) < 1e-6 && y === -10));
    t.ok(above.some(([x, y]) => Math.abs(x - 10) < 1e-6 && y === 10));
    t.ok(spline.some(([x, y]) => x === 10 && y === 10));
    t.ok(weighted.every(([x, y], i) => {
        if (!i) return true;
        const [u, v] = weighted[i - 1];
        return Math.abs(Math.hypot(x + u, y + v) / 2 - 10) <= 0.005;
    }), 'every chord within 0.005 mm');
    t.end();
});

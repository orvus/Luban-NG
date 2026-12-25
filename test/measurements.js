import fs from 'fs';
import path from 'path';
import { test } from 'tape';
import SVGParser from '../src/shared/lib/SVGParser';
import { collectSnapGeometry, normalizePhysicalSvg } from '../src/shared/lib/SVGParser/physical';

require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs', esModuleInterop: true } });

const { sceneFor, snap, measure, readAnnotations } = require('../src/app/lib/measurements');
const AnnotationsOperation = require('../src/app/flux/operation-history/AnnotationsOperation').default;
const ToolPath = require('../src/app/toolpaths/ToolPath').default;

function drawing(paths) {
    return {
        modelID: 'plate',
        sourceWidth: 100,
        sourceHeight: 60,
        transformation: { width: 100, height: 60, positionX: 50, positionY: 30 },
        snapGeometry: { paths }
    };
}

test('03E | physical endpoints, projections and intersections re-evaluate after transforms', t => {
    const model = drawing([
        { points: [[0, 60], [30, 20]] },
        { points: [[0, 40], [40, 40]] },
        { points: [[0, 60], [0, 30]] },
        { points: [[0, 60], [30, 60]] },
        { points: [[0, 60], [30, 30]] }
    ]);
    const scene = sceneFor([model]);
    const pick = point => snap(scene, point, 0.1);
    const diagonal = [pick([0, 0]), pick([30, 40])];
    const { length, dx, dy } = measure(scene, diagonal);
    t.deepEqual([length, dx, dy], [50, 30, 40]);
    t.equal(diagonal[0].kind, 'endpoint');
    const onLine = pick([35, 20.05]);
    const crossing = pick([15, 20.05]);
    t.equal(onLine.kind, 'projection');
    t.equal(crossing.kind, 'intersection');
    t.deepEqual(measure(scene, [onLine, crossing]).points, [[35, 20], [15, 20]]);
    t.equal(snap(scene, [15, 20.05], 0.1, true).kind, 'free', 'temporary override');
    t.equal(snap(sceneFor([model], () => true), [15, 20], 0.1).kind, 'free', 'hidden layer');
    const right = [pick([0, 30]), pick([0, 0]), pick([30, 0])];
    const acute = [pick([30, 30]), pick([0, 0]), pick([30, 0])];
    for (const rotationZ of [0, Math.PI / 3]) {
        Object.assign(model.transformation, { rotationZ, scaleX: -1 });
        const rotated = sceneFor([model]);
        t.ok(Math.abs(measure(rotated, right).angle - 90) < 1e-8);
        t.ok(Math.abs(measure(rotated, acute).angle - 45) < 1e-8);
        t.ok(Math.abs(measure(rotated, [onLine, crossing]).length - 20) < 1e-8);
        t.ok(Math.abs(measure(rotated, diagonal).length - 50) < 1e-8);
    }
    t.end();
});

test('03E | transformed holes, persistent center distance and ellipse warning', async t => {
    const svg = fs.readFileSync(path.join(__dirname, 'fixtures/ng/measurements.svg'), 'utf8');
    const parser = new SVGParser();
    const model = drawing([]);
    model.snapGeometry = collectSnapGeometry(parser);
    await parser.parseObject(normalizePhysicalSvg(await parser.readString(svg)).document);
    const scene = sceneFor([model]);
    t.equal(model.snapGeometry.paths.length, 3, 'two holes and border, no hidden stroke');
    for (const zoom of [0.2, 1, 25, 1000]) {
        const a = snap(scene, [40, 30], 8 / zoom);
        const b = snap(scene, [60, 30], 8 / zoom);
        const result = measure(scene, [a, b]);
        t.ok(result.centerDistance && result.length === 20, `pitch at zoom ${zoom}`);
        t.equal(result.radius, 3);
        t.notOk(result.approximate);
    }
    const anchors = [[40, 30], [60, 30]].map(p => snap(scene, p, 0.1));
    const saved = readAnnotations(JSON.parse(JSON.stringify({ dimensions: [{ id: 'pitch', anchors }] })));
    Object.assign(model.transformation, { width: 200, rotationZ: Math.PI / 2 });
    const moved = measure(sceneFor([model]), saved.dimensions[0].anchors);
    t.ok(Math.abs(moved.dy - 40) < 1e-8 && Math.abs(moved.dx) < 1e-8);
    t.ok(moved.ellipse && moved.radius === undefined, 'ellipse has no circular diameter');
    t.equal(measure(sceneFor([]), anchors), null, 'deleted model breaks reference');
    t.deepEqual(readAnnotations({ dimensions: [{ id: 'broken', anchors: [null] }] }).dimensions, []);
    const points = Array.from({ length: 17 }, (_, i) => [50 + 10 * Math.cos(i * Math.PI / 8), 30 + 10 * Math.sin(i * Math.PI / 8)]);
    const curve = sceneFor([drawing([{ closed: true, approximate: true, points }])]);
    const estimate = measure(curve, [snap(curve, [50, 30], 0.1)]);
    t.ok(estimate.approximate && Math.abs(estimate.radius - 10) < 1e-8, 'approximate curve stays approximate');
    t.end();
});

test('03E | annotation history does not change CNC or laser task data', t => {
    for (const headType of ['laser', 'cnc']) {
        const model = drawing([{ points: [[0, 0], [30, 40]] }]);
        model.visible = true;
        model.getTaskInfo = () => ({ ...model, headType, mode: 'vector' });
        const group = { models: [model], annotations: readAnnotations(), getModels() { return this.models; } };
        const toolPath = new ToolPath({ headType, type: 'vector', modelGroup: group, visibleModelIDs: ['plate'] });
        const tasks = () => JSON.stringify(toolPath.getSelectModelsAndToolPathInfo());
        const baseline = tasks();
        t.equal(JSON.parse(baseline).length, 1);
        t.notOk(baseline.includes('snapGeometry'), 'no editor-only geometry in the worker payload');
        const anchors = [[0, 60], [30, 20]].map(p => snap(sceneFor(group.models), p, 0.01));
        const op = new AnnotationsOperation(group, { visible: true, dimensions: [{ id: 'd', anchors }] });
        op.redo();
        t.equal(tasks(), baseline, 'identical worker input while visible');
        op.undo();
        t.equal(group.annotations.dimensions.length, 0);
        op.redo();
        t.equal(group.annotations.dimensions.length, 1);
        t.equal(tasks(), baseline, 'identical after undo and redo');
    }
    t.end();
});

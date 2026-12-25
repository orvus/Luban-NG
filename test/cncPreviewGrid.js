import { test } from 'tape';
import SVGParser from '../src/shared/lib/SVGParser';
import { createPreviewBudget, previewGrid } from '../src/server/lib/ToolPathGenerator/cncPreviewGrid';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});
const Generator = require('../src/server/lib/ToolPathGenerator/CncToolPathGenerator').default;
const GcodeGenerator = require('../src/server/lib/GcodeGenerator/GcodeGenerator').default;

function model(isRotate = false, rotationZ = 0) {
    return {
        headType: 'cnc',
        mode: 'vector',
        sourceType: 'svg',
        materials: { isRotate, diameter: 32, length: 150 },
        transformation: { width: 100, height: 80.634, positionX: 0, positionY: 0, positionZ: 0, scaleX: 1, scaleY: 1, rotationZ },
        toolParams: { toolAngle: 180, toolDiameter: 0.4, toolShaftDiameter: 0.4 },
        gcodeConfig: {
            pathType: 'path',
            targetDepth: 0.2,
            stepDown: 0.2,
            stepOver: 0.1,
            jogSpeed: 400,
            workSpeed: 100,
            plungeSpeed: 50,
            safetyHeight: 2,
            stopHeight: 5
        }
    };
}

function rectangle(width = 1136, height = 916, x = 0, y = 0, omit = false) {
    const box = omit ? '' : `viewBox="${x} ${y} ${width} ${height}"`;
    const points = `M${x} ${y} L${x + width} ${y} L${x + width} ${y + height} L${x} ${y + height} Z`;
    return new SVGParser().parse(
        `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="80.634mm" ${box}>`
        + `<path fill="none" stroke="black" d="${points}"/></svg>`
    );
}

test('CNC vector preview reproduces the old grid without allocating its rows', async (t) => {
    const input = await rectangle();
    const params = model();
    const generator = new Generator(params);
    // The pre-fix preview used the toolpath transform directly on the viewport.
    generator._processSVG(input, params);
    const columns = 1 + Math.round((input.viewBox[2] + 0.4) * 10);
    const rows = 1 + Math.round((input.viewBox[3] + 0.4) * 10);
    t.equal(columns * rows, 104160225);
    t.throws(() => previewGrid(input, 10, 0.2, null), /11365 × 9165/);
    const reserve = createPreviewBudget();
    reserve(3000, 3000, 0);
    t.throws(() => reserve(3000, 3000, 0), /points available/, 'sum simultaneous grids in a job');
    t.throws(() => createPreviewBudget()(3000, 3000, 3000), /rotary width 3000/, 'count the rotary copy');
    t.end();
});

test('CNC preview measures 100 × 80.634 mm at 0.1 mm, independent of coordinates or rotation', async (t) => {
    for (const isRotate of [false, true]) {
        for (const angle of [0, Math.PI / 2]) {
            const params = model(isRotate, angle);
            const generator = new Generator(params);
            // 0.4 mm cutter, rounded to the closest cell. Include both end samples.
            const expected = angle ? [811, 1005] : [1005, 811];
            const rotaryColumns = isRotate ? 1006 : 0;
            const inputs = await Promise.all([
                rectangle(), rectangle(100, 80.634), rectangle(1136, 916, -46, 24),
                rectangle(100, 80.634, 0, 0, true)
            ]);
            for (const svg of inputs) {
                // Capture before the first row. Large fixtures must not exhaust the test runner.
                const probe = (...dimensions) => {
                    t.deepEqual(dimensions, [...expected, rotaryColumns]);
                    t.equal(dimensions[0] * dimensions[1], 815055);
                    throw new Error('grid measured');
                };
                t.throws(() => generator.generateViewPathObj(svg, params, probe), /grid measured/);
            }
            // Exercise the real cutting/rotary loops on a scaled drawing with the same sampling pitch.
            params.transformation.width = 10;
            params.transformation.height = 8.0634;
            params.materials.diameter = 3.2;
            const render = async (svg) => new Generator(params).generateViewPathObj(await svg, params);
            const actual = await render(rectangle());
            const other = await render(rectangle(100, 80.634));
            t.deepEqual(actual.boundingBox, other.boundingBox);
            t.deepEqual(actual.data, other.data);
            t.equal(actual.boundingBox.length.x, angle ? 8.5 : 10.4);
            t.equal(actual.boundingBox.length.y, angle ? 10.4 : 8.5);
            t.ok(actual.data.some(row => row.some(point => (isRotate ? point.z < 1.6 : point.y < 0))));
        }
    }
    t.end();
});

test('CNC preview rejects invalid input and preserves original motion commands', async (t) => {
    const params = model();
    const generator = new Generator(params);
    const invalid = await rectangle(0, 916);
    t.throws(() => generator.generateViewPathObj(invalid, params), /viewBox/);
    const huge = await rectangle();
    const large = { ...params, transformation: { ...params.transformation, width: 1200, height: 900 } };
    t.throws(() => generator.generateViewPathObj(huge, large), /CNC preview grid rejected/);
    t.throws(() => previewGrid(huge, 10, 0.2, 0), /positive rotary/);
    t.throws(() => previewGrid(huge, NaN, 0.2, null), /sampling density/);

    const motion = async () => {
        const path = generator.generateToolPathObj(await rectangle(100, 80.634), params);
        return new GcodeGenerator().parseAsCNC(path, params.gcodeConfig);
    };
    const before = await motion();
    t.ok(before.includes('M3 P100') && before.includes('M5'));
    t.ok(before.includes('G1 X50.00 Y40.32 F100'));
    const view = generator.generateViewPathObj(await rectangle(), params);
    t.equal(view.data.length * view.data[0].length, 815055);
    t.deepEqual(view.boundingBox.min, { x: -50.2, y: -40.5, z: -0.2 });
    t.deepEqual(view.boundingBox.max, { x: 50.2, y: 40.5, z: 0 });
    t.deepEqual(await motion(), before);
    t.end();
});

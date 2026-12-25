import { test } from 'tape';

require('./fixtures/ng/register-typescript');
const { GcodeLimits } = require('../src/shared/lib/gcodeLimits');
const { readGcode, readGcodeStream } = require('../src/shared/lib/gcodeTrace');

const position = { X: 0, Y: 0, Z: 5 };
const limits = {
    origin: { X: 50, Y: 50, Z: 10 },
    work: { X: { min: -50, max: 50 }, Y: { min: -50, max: 50 }, Z: { min: -8, max: 10 } },
    machine: { X: { min: 0, max: 100 }, Y: { min: 0, max: 100 }, Z: { min: 0, max: 30 } },
    stock: { surface: 0, thickness: 5, operations: { cut: { through: true, overcut: 0.2 } } }
};

function inspect(source, setup = limits, trace = {}) {
    const reader = new GcodeLimits(setup);
    const events = readGcode(`G21 G90\n${source}`, { position, ...trace });
    return { issues: events.flatMap(e => reader.check(e)), bounds: reader.bounds };
}

test('02B · centred and corner stock, exact edge, approaches, return and G92', (t) => {
    const result = inspect('G0 X-50 Y-50\nG1 X50 Y50\nG0 X0 Y0\nG92 X-10\nG0 X40.1');
    t.deepEqual(result.bounds.machine.X, { min: 0, max: 100.1 });
    t.deepEqual(result.issues.map(i => [i.line, i.space, i.axis, i.limit]), [[6, 'work', 'X', 50], [6, 'machine', 'X', 100]]);
    const corner = { ...limits, origin: { X: 0, Y: 0, Z: 10 }, work: { ...limits.machine, Z: limits.work.Z } };
    t.deepEqual(inspect('G0 X100 Y100\nG0 X0 Y0', corner).issues, []);
    t.equal(inspect('G0 X-0.1', corner).issues[0].value, -0.1);
    t.end();
});

test('02B · located work frames, G92.1 and missing translations are distinct', (t) => {
    const frames = { G54: { X: 10, Y: 0, Z: 0 }, G55: { X: 20, Y: 0, Z: 0 } };
    const source = 'G54\nG1 X10\nG92 X0\nG55\nG92.1\nG0 X31';
    const result = inspect(source, limits, { frames });
    t.deepEqual(result.issues.map(i => [i.frame, i.axis, i.value]), [['G55', 'X', 51], ['G55', 'X', 101]]);
    t.ok(inspect(source).issues.some(i => i.issue === 'unknown-motion'));
    t.end();
});

test('02B · arc vertex, helical depth, pocket and through cut ignore optimistic header', (t) => {
    const result = inspect(';max_y(mm): 49\n;operation: pocket\nG0 X-10 Y41\nG2 X10 Y41 I10 J0 Z-5');
    t.deepEqual(result.issues.map(i => [i.line, i.issue, i.operation, i.space, i.axis, i.value, i.limit]), [
        [5, 'max', 'pocket', 'work', 'Y', 51, 50],
        [5, 'max', 'pocket', 'machine', 'Y', 101, 100],
        [5, 'stock-through', 'pocket', 'work', 'Z', -5, -5]
    ]);
    t.deepEqual(inspect(';operation: cut\nG1 Z-5.2').issues, []);
    t.equal(inspect(';operation: cut\nG1 Z-5.3').issues[0].issue, 'overcut');
    t.equal(inspect(';operation: cut\nG1 Z-5\n;operation: pocket\nG1 Z-5').issues[0].issue, 'stock-through');
    t.equal(inspect('G1 Z-1\nG0 X2').issues[0].issue, 'rapid-below-surface');
    t.equal(inspect('G18\nG0 Z5\nG3 X0 Z-5 K-5').issues[0].issue, 'stock-through');
    t.end();
});

test('02B · continuous B, missing bounds and unlocated approach, fragmented input', async (t) => {
    const setup = { ...limits, machine: { ...limits.machine, B: { min: -360, max: 360 } }, origin: { ...limits.origin, B: 0 } };
    const reader = new GcodeLimits(setup);
    const issues = [];
    for await (const event of readGcodeStream(['G20 G9', '0\r', '\nG0 B360\nG91 B1'], { position: { ...position, B: 0 } })) {
        issues.push(...reader.check(event));
    }
    t.deepEqual(reader.bounds.machine.B, { min: 0, max: 361 });
    t.deepEqual(issues.map(i => [i.issue, i.unit, i.value]), [['unknown-limit', '°', null], ['unknown-limit', '°', null], ['max', '°', 361]]);
    const missing = inspect('G0 X51', { ...limits, origin: {} }, { position: {} });
    t.ok(missing.issues.some(i => i.issue === 'unknown-position'));
    t.ok(missing.issues.some(i => i.issue === 'max' && i.space === 'work'));
    t.notOk(missing.bounds.machine.X);
    t.end();
});

test('02B · worker reads the final bytes and takes overcut permission only from the associated operation', async (t) => {
    const inspectGcode = require('../src/app/workers/inspectGcode').default;
    const source = 'G21 G90\n;operation: cut\nG1 Z-5.2\nG1 Z-5.2';
    const result = await inspectGcode({
        url: `data:text/plain,${encodeURIComponent(source)}`,
        trace: { position },
        setup: limits,
        operations: [{ line: 2, id: 'cut' }, { line: 4, id: 'pocket' }]
    });
    t.deepEqual(result.errors.map(i => [i.line, i.operation, i.issue]), [[4, 'pocket', 'stock-through']]);
    t.equal(result.motions, 2);
    t.equal(result.count, 1);
    t.end();
});

import { Readable } from 'stream';
import { test } from 'tape';
import { parseLine } from '../src/shared/lib/gcodeParser';
import Interpreter from '../src/shared/lib/gcodeInterpreter';

require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs', esModuleInterop: true } });
const { GcodeTrace, readGcode, readGcodeStream } = require('../src/shared/lib/gcodeTrace');

const start = { position: { X: 0, Y: 0, Z: 0, B: 0 } };

test('02A | signed angles, distances and feeds across modal changes', (t) => {
    const a = readGcode('G21 G90\nG1 X25.4 Y-12.7 B360 F50.8\nY0B450', start);
    const b = readGcode('G20 G91\nG01 X1 Y-.5 (inches) B360 F2\nY+.5B90', start);
    t.deepEqual(a.map(e => e.after.position), b.map(e => e.after.position));
    t.deepEqual(a[2].after.position, { X: 25.4, Y: 0, Z: 0, B: 450 });
    t.equal(b[2].after.feed, 50.8);
    t.deepEqual(b[2].commands, ['G1']);
    t.equal(b[2].before.position.B, 360);
    t.equal(a[2].capability.G1, 'unknown');
    const o = readGcode('G21 G90 G0 X12 B370\nG92 X2 B10\nG91 G1 X1 B-20\nG92.1', start);
    t.deepEqual(o[1].after.offset, { X: 10, Y: 0, Z: 0, B: 360 });
    t.equal(o[2].after.position.B, -10);
    t.deepEqual(o[3].after.position, { X: 13, Y: 0, Z: 0, B: 350 });
    t.end();
});

test('02A | byte stream, UTF-8, mixed newlines, operation, no final newline', async (t) => {
    try {
        const text = ';operation: Ébauche\r\nN12 G21 G90\r\n\nG0X1Y2\rM3 P80\nG1Y3\r\nM5\nM0\nG4 P500\nM600\nM30';
        const bytes = Buffer.from(text);
        const expected = readGcode(text, start);
        const events = [];
        for await (const e of readGcodeStream(Readable.from(Array.from(bytes, b => Buffer.from([b]))), start)) events.push(e);
        t.deepEqual(events, expected);
        t.equal(events.length, 11);
        t.equal(events[1].number, 12);
        t.equal(events[3].line, 4);
        t.equal(events[5].operation, 'Ébauche');
        t.equal(events[5].after.powerP, 80);
        t.equal(events[6].after.tool, 'M5');
        t.equal(events[7].kind, 'pause');
        t.equal(events[8].dwellSeconds, 0.5);
        t.equal(events[9].determinate, false);
        t.equal(events[10].kind, 'end');
        const blocks = new GcodeTrace(start);
        t.deepEqual([...blocks.write(text.slice(0, 3)), ...blocks.write(text.slice(3)), ...blocks.end()], expected);
        t.throws(() => blocks.write('G0 X2'), /ended/);
        t.equal(blocks.firstIndeterminate, 10);
        t.equal(readGcode('M0')[0].after.operation, null);
    } catch (e) {
        t.error(e);
    } finally {
        t.end();
    }
});

test('02A | arc excursions, handedness, long and full circles', (t) => {
    const [semi, circle, long] = readGcode('G21G90G2X10Y0I5J0\nG3I-5J0\nG2X5Y5R-5', start);
    t.equal(semi.arc.sweepRadians, -Math.PI);
    t.deepEqual(semi.arc.bounds.Y, [0, 5]);
    t.equal(circle.arc.sweepRadians, 2 * Math.PI);
    t.deepEqual(circle.arc.bounds.Y, [-5, 5]);
    t.equal(long.arc.sweepRadians, -1.5 * Math.PI);
    const [xz] = readGcode('G18G21G90G2Z10K5', start);
    t.deepEqual(xz.arc.bounds.X, [0, 5]);
    const [yz] = readGcode('G19G21G90G3Y10J5', start);
    t.deepEqual(yz.arc.bounds.Z, [-5, 0]);
    const [bad] = readGcode('G21G90G2X9R2', start);
    t.equal(bad.kind, 'unknown');
    t.equal(bad.after.position.X, null);
    t.end();
});

test('02A | unknown coordinates, unsupported commands and checksum zero', (t) => {
    const trace = new GcodeTrace({ capability: cmd => (cmd === 'G1' ? 'excluded' : 'unknown') });
    const data = trace.write('; test\nG21 G91\nG1X3\nG90 G0 X10\nG1 X11\nG38.2 X0\nX4\n');
    t.equal(trace.firstIndeterminate, 3);
    t.equal(data[2].after.position.X, null);
    t.equal(data[3].determinate, false);
    t.equal(data[4].determinate, true);
    t.equal(data[4].capability.G1, 'excluded');
    t.equal(data[5].kind, 'unknown');
    t.equal(data[6].after.position.X, null);
    t.equal(readGcode('X4')[0].determinate, false);
    for (const bad of ['X--2', 'X1.2.3', 'X1 X2', 'XNaN', 'X1 2', 'G91 G90', 'X1*0', 'X1 (open', '$H', 'X1e3']) {
        t.equal(readGcode(`G21 G90 G1 ${bad}`, start)[0].kind, 'unknown', bad);
    }
    const block = 'N19 G21 G90 G1 X1';
    // eslint-disable-next-line no-bitwise
    const checksum = Array.from(Buffer.from(block)).reduce((acc, byte) => acc ^ byte, 0);
    t.equal(readGcode(`${block}*${checksum}`, start)[0].after.position.X, 1);
    t.equal(parseLine('$H').cmds[0], '$H');
    const moves = [];
    new Interpreter({ handlers: { G1: args => moves.push(args.X) } }).loadFromStringSync('G1X1\nX2');
    t.deepEqual(moves, [1, 2]);
    t.end();
});

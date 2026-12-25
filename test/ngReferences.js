import assert from 'assert';
import { EventEmitter } from 'events';
import fs from 'fs';
import Module from 'module';
import os from 'os';
import path from 'path';
import { test } from 'tape';
import DxfParser from '../src/shared/lib/DXFParser';
import { scale } from '../src/shared/lib/SVGParser/Operations';
import { asyncFor } from '../src/shared/lib/array-async';
import Interpreter from '../src/shared/lib/gcodeInterpreter';
import { parseLubanGcodeHeader } from '../src/server/lib/parseGcodeHeader';
import RotaryPath from '../src/server/lib/ToolPath/XToBToolPath';
import Relief from '../src/server/lib/ToolPathGenerator/CncReliefToolPathGenerator';
import projects from './fixtures/ng/projects.json';
import profiles from './fixtures/ng/profiles.json';
import { developedToB, bToDeveloped, placeRotaryPath, projectRotaryPoint } from '../src/shared/lib/rotaryFrame';

require('./fixtures/ng/register-typescript');

const Marlin = require('../src/server/controllers/Marlin/Marlin').default;
const { readGcode } = require('../src/shared/lib/gcodeTrace');
const { SnapmakerA350Machine } = require('../src/app/machines');
const { highPower10WLaserToolHead, highPower200WCNCToolHead } = require('../src/app/machines/snapmaker-2-toolheads');

const fixture = name => fs.readFileSync(path.join(__dirname, 'fixtures/ng', name), 'utf8');
const speeds = { workSpeed: 200, jogSpeed: 500, plungeSpeed: 100 };

// Scoped doubles on direct imports only. Never change require.cache, builtins or other Tape tests.
function isolated(request, doubles) {
    const file = require.resolve(request);
    const unit = new Module(file, module);
    const original = unit.require.bind(unit);
    unit.require = id => (Object.prototype.hasOwnProperty.call(doubles, id) ? doubles[id] : original(id));
    unit.load(file);
    return unit.exports;
}

function check(name, run) {
    test(`00B | ${name}`, async (t) => {
        try {
            await run(t);
        } catch (error) {
            t.error(error);
        } finally {
            t.end();
        }
    });
}

async function vectorPaths(project) {
    const contents = fixture(project.source);
    let lines;
    if (project.source.endsWith('.svg')) {
        // The reference contains paths only. Keep the system font scanner out of this test.
        const SvgParser = isolated('../src/shared/lib/SVGParser/Parser', { './TextParser': null }).default;
        const svg = await new SvgParser().parse(contents);
        scale(svg, { x: svg.width / svg.viewBox[2], y: svg.height / svg.viewBox[3] });
        lines = svg.shapes.map(shape => shape.paths[0].points);
    } else {
        const dxf = new DxfParser().parseSync(contents);
        assert.strictEqual(dxf.header.$INSUNITS, 4, 'UNITS_MM | DXF');
        assert.deepStrictEqual(dxf.entities.map(e => e.layer), project.operations, 'ORDER | DXF layers');
        lines = dxf.entities.map(e => e.vertices.map(v => [v.x, v.y]));
    }

    const [positionX, positionY, rotationB] = project.placement;
    const { diameter } = project;
    const isRotate = diameter > 0;
    // Feed the local motion API with the imported vertices. No Lunar executable or machine.
    return lines.map(([start, ...points]) => {
        const motion = new RotaryPath({ isRotate, diameter });
        motion.setCommand({ G: 90 });
        motion.move0XY(...start, speeds.jogSpeed);
        motion.spindleOn({ P: 10 });
        points.forEach(point => motion.move1XY(...point, speeds.workSpeed));
        motion.spindleOff();
        return {
            data: motion.commands,
            boundingBox: motion.boundingBox,
            estimatedTime: motion.estimatedTime,
            positionX,
            positionY,
            rotationB,
            diameter,
            isRotate
        };
    });
}

async function reliefPaths(project) {
    const { width, height, stepOver, pixelsByColumn } = JSON.parse(fixture(project.source));
    const { diameter, depths } = project;
    const [x, positionY, angle] = project.placement;
    const positionX = diameter ? Math.PI * diameter * angle / 360 : x;
    return Promise.all(depths.map(targetDepth => {
        const generator = new Relief({
            config: { invert: false },
            transformation: { width, height, positionX, positionY },
            materials: { isRotate: diameter > 0, diameter },
            toolParams: { toolAngle: 180, toolDiameter: 1, toolShaftDiameter: 1 },
            gcodeConfig: { ...speeds, targetDepth, stepOver, stepDown: 1, safetyHeight: 2, stopHeight: 3 },
            headType: 'cnc',
            mode: 'greyscale',
            taskAsyncFor: asyncFor
        });
        // The local relief generator replaces grey levels with depths in place.
        return generator.parseImageToToolPathObj(pixelsByColumn.map(column => column.slice()));
    }));
}

async function exportProject(project, rotaryFrame, suppliedPaths) {
    const laser = project.headType === 'laser';
    const paths = suppliedPaths || await (laser ? vectorPaths(project) : reliefPaths(project));
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'luban ng 00b '));
    const previous = process.env.Tmpdir;
    try {
        process.env.Tmpdir = tmp;
        const generate = isolated('../src/server/services/task-manager/workers/generateGcode', {
            '../utils/sendMessage': message => message
        }).default;
        const toolPaths = paths.map((data, i) => {
            const file = `path-${i}.json`;
            data.data.unshift({ C: `;operation: ${project.operations[i]}` });
            fs.writeFileSync(path.join(tmp, file), JSON.stringify(data));
            return {
                headType: project.headType,
                baseName: project.name,
                toolPathFiles: [file],
                gcodeConfig: { ...speeds, fixedPowerEnabled: laser, fixedPower: 10 },
                thumbnail: ''
            };
        });
        const result = await generate({
            rotaryFrame,
            toolPaths,
            size: { x: 40, y: 20 },
            origin: 'bottom-left',
            series: SnapmakerA350Machine.identifier,
            toolHead: (laser ? highPower10WLaserToolHead : highPower200WCNCToolHead).identifier
        });
        assert.strictEqual(result.status, 'complete', String(result.value));
        const { gcodeFile, filePath } = result.value;
        const bytes = fs.readFileSync(filePath);
        assert.strictEqual(bytes.length, gcodeFile.size, 'EXPORT_BYTES');
        assert.strictEqual(path.extname(filePath), laser ? '.nc' : '.cnc', 'EXTENSION');
        return { text: bytes.toString('utf8'), header: parseLubanGcodeHeader(filePath) };
    } finally {
        if (previous === undefined) {
            delete process.env.Tmpdir;
        } else {
            process.env.Tmpdir = previous;
        }
        fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
    }
}

// Deliberately narrow oracle for these fixtures. Reject unexpected commands, never infer a
// machine capability. The local exporter assumes millimetres and emits two decimal places.
function inspect(text, project) {
    const rotary = project.diameter > 0;
    const cnc = project.headType === 'cnc';
    const coordinates = {};
    const samples = { X: [], Y: [], Z: [], B: [] };
    const operations = [];
    const cuts = [];
    const approaches = [];
    let absolute = false;
    let active = false;
    let starts = 0;
    let stops = 0;
    const reader = new Interpreter({
        defaultHandler(cmd, args) {
            if (cmd === ';operation') {
                assert(!active, 'ORDER | active between operations');
                operations.push(args);
                cuts.push([]);
                absolute = false;
            } else if (cmd === 'G90') {
                absolute = true;
            } else if (cmd === 'M3') {
                assert(!active && absolute, 'TOOL_START');
                assert.strictEqual(args.P, cnc ? 100 : 10, 'POWER');
                starts++;
                active = true;
                approaches.push([coordinates[rotary ? 'B' : 'X'], coordinates.Y]);
            } else if (cmd === 'M5') {
                assert(active, 'TOOL_STOP');
                stops++;
                active = false;
            } else if (cmd === 'G92' && cnc && rotary) {
                assert(!active, 'RESET_B | tool active');
                assert.strictEqual(args.B, coordinates.B, 'RESET_B | unexpected origin');
            } else if (cmd === 'G0' || cmd === 'G1') {
                assert(absolute, 'ABSOLUTE');
                assert(cnc || cmd !== 'G0' || !active, 'LASER_RAPID');
                for (const axis of Object.keys(samples)) {
                    if (args[axis] !== undefined) {
                        coordinates[axis] = args[axis];
                        samples[axis].push(args[axis]);
                    }
                }
                if (cmd === 'G1') {
                    assert(active, 'TOOL_OFF_DURING_CUT');
                    const point = [coordinates[rotary ? 'B' : 'X'], coordinates.Y];
                    if (cnc) point.push(coordinates.Z);
                    cuts[cuts.length - 1].push(point);
                }
            } else if (!cmd.startsWith(';')) {
                throw new Error(`UNSUPPORTED | ${cmd}`);
            }
        }
    });
    reader.loadFromStringSync(text);
    assert.deepStrictEqual(operations, project.operations, 'ORDER');
    assert.strictEqual(starts, operations.length, 'START_COUNT');
    assert.strictEqual(stops, starts, 'STOP_COUNT');
    assert(!active, 'FINAL_OFF');
    if (rotary) {
        const first = cuts[0].find(([b]) => b !== approaches[0][0]);
        assert(first && first[0] > approaches[0][0], 'ANGLE_B_SIGN');
        if (!cnc) {
            assert.strictEqual(first[0] - approaches[0][0], 90, 'ANGLE_B_QUARTER');
            assert.strictEqual(cuts[1][0][0] - approaches[1][0], -90, 'ANGLE_B_RETURN');
        }
    } else {
        const width = Math.max(...samples.X) - Math.min(...samples.X);
        assert(Math.abs(width - (cnc ? 2 : 25.4)) < 0.005, 'UNITS_MM');
        assert.strictEqual(samples.B.length, 0, 'FLAT_NO_B');
    }
    for (const [axis, values] of Object.entries(samples)) {
        const bounds = values.length ? [Math.min(...values), Math.max(...values)] : [0, 0];
        assert.deepStrictEqual(bounds, project.expected.bounds[axis], `BOUNDS_${axis}`);
    }
    assert.deepStrictEqual(cuts, project.expected.cuts, 'CUTS_BY_OPERATION');
    if (cnc) assert.strictEqual(coordinates.Z, project.diameter / 2 + 3, 'RETRACT');
}

function withoutClock(text) {
    return text.replace(/^;[A-Z][a-z]{2} [A-Z][a-z]{2} \d{2} \d{4} \d{1,2}:\d{1,2}:\d{1,2}$/m, ';<clock>');
}

for (const project of projects) {
    check(project.name, async (t) => {
        const { header, text } = await exportProject(project);
        const laser = project.headType === 'laser';
        const tool = laser ? 'levelTwoLaserToolheadForSM2' : 'levelTwoCNCToolheadForSM2';
        t.ok(text.startsWith(`;Header Start\n;header_type: ${project.headType}\n;tool_head: ${tool}\n;machine: Snapmaker 2.0 A350\n;gcode_flavor: marlin\n`), 'HEADER_BYTES');
        t.equal(header[';origin'], 'bottom-left', 'ORIGIN');
        t.equal(header[';is_rotate'], String(project.diameter > 0), 'ROTARY_MODE');
        t.equal(header[';diameter'], project.diameter, 'DIAMETER_MM');
        for (const [axis, bounds] of Object.entries(project.expected.bounds)) {
            const suffix = axis.toLowerCase();
            const actual = [header[`;min_${suffix}(mm)`], header[`;max_${suffix}(mm)`]];
            // Legacy header includes Z=0 even though the rotating relief never reaches it.
            const observed = axis === 'Z' && project.name === 'cnc-rotary' ? [0, 23] : bounds;
            t.deepEqual(actual, observed, `LEGACY_HEADER_${axis}`);
        }
        inspect(text, project);
        const events = readGcode(Buffer.from(text), { units: 'mm' });
        t.deepEqual(events.filter(e => e.kind === 'unknown').map(e => e.source), [], '02A | native commands');
        const cuts = events.filter(e => e.kind === 'motion' && e.after.motion === 'G1');
        const actualCuts = project.operations.map(op => cuts.filter(e => e.operation === op).map(({ after }) => {
            const { X, Y, Z, B } = after.position;
            return [project.diameter ? B : X, Y, ...(laser ? [] : [Z])];
        }));
        t.deepEqual(actualCuts, project.expected.cuts, '02A | ordered geometry from exported bytes');
        t.equal(events[events.length - 1].after.tool, 'M5', '02A | final stop');
        t.pass('UNITS_MM | ANGLE_B | ORDER | CUTS | TOOL_STATE');
        const replay = await exportProject(project);
        t.equal(withoutClock(text), withoutClock(replay.text), 'REPLAY | exact bytes except wall clock');
        if (project.name === 'laser-flat') {
            const inches = text.replace(/\bX(-?\d+\.\d+)/g, (_, x) => `X${Number(x) * 25.4}`);
            t.throws(() => inspect(inches, project), /UNITS_MM/, 'MUTATION | factor 25.4');
            t.throws(() => inspect(text.replace(';operation: inside', ';operation: outside'), project), /ORDER/, 'MUTATION | operation order');
            t.throws(() => inspect(text.replace('G90', 'G999'), project), /UNSUPPORTED/, 'MUTATION | unknown instruction');
        }
        if (project.diameter) {
            const reversed = text.replace(/\bB(-?\d+\.\d+)/g, (_, b) => `B${-Number(b)}`);
            t.throws(() => inspect(reversed, project), /ANGLE_B_SIGN/, 'MUTATION | reverse B');
        }
    });
}

check('read-only serial sessions | Marlin head, disconnect and late frame', (t) => {
    const port = new EventEmitter();
    const parser = new Marlin();
    const received = [];
    const read = line => parser.parse(line);
    parser.on('headType', () => received.push(parser.state.toolHead));
    port.on('data', read);
    port.emit('data', 'Tool Head: 10W LASER');
    port.removeListener('data', read);
    port.emit('data', 'Tool Head: CNC');
    port.on('data', read);
    port.emit('data', 'Tool Head: 200W CNC');
    port.removeListener('data', read);
    parser.removeAllListeners();
    t.deepEqual(received, ['levelTwoLaserToolheadForSM2', 'levelTwoCNCToolheadForSM2'], 'head changes only on a live session');
    t.equal(port.listenerCount('data'), 0, 'serial double released');
});

check('network | SACP preference, refusal, timeout and late success', async (t) => {
    const trace = [];
    let tcp;
    let udp;
    let http;
    const fakeNet = {
        createConnection(options, connected) {
            const socket = new EventEmitter();
            socket.destroy = () => trace.push(['closed', options.port]);
            const result = options.port === 8080 ? http : tcp;
            trace.push(['probe', options.port]);
            queueMicrotask(() => {
                if (result === 'ok') {
                    connected();
                } else {
                    socket.emit(result, new Error('in-memory refusal'));
                    if (result === 'timeout') connected();
                }
            });
            return socket;
        }
    };
    const { default: Detector, NetworkProtocol } = isolated('../src/server/services/machine/ProtocolDetector', {
        net: fakeNet,
        serialport: {},
        './channels/SacpUdpChannel': {
            sacpUdpChannel: {
                test: async (host, port) => {
                    trace.push(['probe', port]);
                    return udp;
                }
            }
        }
    });
    const detector = new Detector();
    for (const [tcpReply, udpReply, httpReply, expected] of [
        ['ok', true, 'ok', NetworkProtocol.SacpOverTCP],
        ['error', true, 'ok', NetworkProtocol.SacpOverUDP],
        ['error', false, 'ok', NetworkProtocol.HTTP],
        ['timeout', false, 'error', NetworkProtocol.Unknown]
    ]) {
        tcp = tcpReply;
        udp = udpReply;
        http = httpReply;
        trace.length = 0;
        const result = await detector.detectNetworkProtocol('fixture.invalid');
        t.equal(result, expected, `protocol ${expected}`);
        t.deepEqual(trace.filter(([kind]) => kind === 'probe').map(([, port]) => port), [8888, 8889, 8080], 'only the expected probes');
    }
});

check('camera | 10 W HTTP calibration, refused image and SACP response', async (t) => {
    const calls = [];
    const calibration = { points: [[0, 0], [25.4, 0], [0, 10]] };
    let sacp = false;
    const camera = isolated('../src/server/lib/image-getPhoto', {
        './logger': () => ({ info() {}, debug() {} }),
        '../DataStorage': {},
        '../services/machine/ConnectionManager': {
            isUsingSACP: () => sacp,
            connectionManager: {
                getCameraCalibration: callback => callback(calibration),
                getPhoto: callback => callback({ success: true, filename: 'synthetic.jpg' })
            }
        },
        superagent: {
            get(url) {
                calls.push(url);
                return { end: reply => reply(null, url.includes('camera_image')
                    ? { status: 404 }
                    : { status: 200, text: JSON.stringify(calibration) }) };
            }
        }
    });
    const options = { address: 'fixture.invalid', toolHead: highPower10WLaserToolHead.identifier, index: 2 };
    const http = await camera.getCameraCalibration(options);
    t.deepEqual(JSON.parse(http.res.text), calibration, 'HTTP calibration points');
    t.deepEqual(await camera.getPhoto(options), { status: 404 }, 'missing image');
    sacp = true;
    const reply = await camera.getCameraCalibration(options);
    t.deepEqual(JSON.parse(reply.res.text), calibration, 'same calibration over SACP');
    t.deepEqual(await camera.getPhoto(options), { fileName: 'synthetic.jpg' }, 'camera response in memory');
    t.deepEqual(calls, [
        'http://fixture.invalid:8080/api/request_10w_laser_camera_calibration',
        'http://fixture.invalid:8080/api/get_camera_image?index=2'
    ], 'read-only requests, no capture or motion');
});

const rotarySetup = profile => ({
    schema: 1,
    profile,
    origin: 'bottom-left',
    diameter: 40,
    length: 60,
    direction: -1,
    zeroY: 2.5,
    zeroB: 12.5,
    height: 'surface',
    machineZero: { x: 150, y: 120, z: 50 }
});

test('09A | reversible outer coordinates, independent of depth, through seams and reversals', (t) => {
    const frame = rotarySetup(profiles[1]);
    const quarter = 10 * Math.PI;
    const motion = new RotaryPath({ isRotate: true, diameter: 40 });
    t.equal(motion.toB(quarter), 90);
    t.equal(motion.toB(quarter * 4), 360);
    motion.setCircle(2);
    t.equal(motion.toCircleB(-quarter), 630);
    motion.move0X(quarter, 300);
    motion.resetB();
    t.equal(motion.commands.at(-1).B, 810, 'no modulo even at reset');
    t.equal(motion.toRotateF(90, 0, 0, 0, 200), 573, 'B only, degrees per minute');
    t.equal(motion.toRotateF(90, 0, 10, 0, 200), Math.round(200 * Math.hypot(90, 10) / Math.hypot(quarter, 10)), 'mixed feed convention');
    for (const turns of [-9, -4, -1, 0, 1, 2, 3, 4, 8, 9.34567]) {
        const x = turns * quarter;
        const b = developedToB(x, frame);
        t.ok(Math.abs(b - (12.5 - turns * 90)) < 1e-8, 'cumulative B');
        t.ok(Math.abs(bToDeveloped(Number(b.toFixed(2)), frame) - x) < 0.002, 'inverse from serialized B');
    }
    const cut = projectRotaryPoint(frame, quarter, 8, 1.25);
    t.deepEqual(cut.work, { x: 0, y: 10.5, z: -1.25, b: -77.5 });
    t.deepEqual(cut.machine, { x: 150, y: 130.5, z: 48.75, b: -77.5 });
    const axis = projectRotaryPoint({ ...frame, height: 'axis', machineZero: null }, quarter, 8, 1.25);
    t.equal(axis.work.z, 18.75);
    t.equal(axis.work.b, cut.work.b);
    t.equal(axis.machine, null, 'no implicit machine registration');
    for (const diameter of [0, -40, NaN, Infinity, '40']) {
        t.throws(() => developedToB(quarter, { ...frame, diameter }));
        t.throws(() => bToDeveloped(90, { ...frame, diameter }));
    }
    const bare = { isRotate: true, diameter: 40 };
    for (const bad of [{ G: 91 }, { G: 92, B: 0 }, { G: 2, B: 45 }, { G: 1, B: null }]) {
        t.throws(() => placeRotaryPath({ ...bare, data: [{ G: 90 }, { G: 0, B: 4 }, bad, { G: 1, B: 90 }] }, frame, 'cnc'));
    }
    t.throws(() => placeRotaryPath({ ...bare, diameter: 41 }, frame, 'cnc'), /stock/);
    t.end();
});

for (const project of projects.filter(p => p.diameter)) {
    const frame = rotarySetup(profiles.find(profile => profile.id === project.name));
    const laser = project.headType === 'laser';
    test(`09A | ${project.name} exported bytes, offsets applied once and simultaneous axes`, async (t) => {
        const { text, header } = await exportProject(project, frame);
        const events = readGcode(text, { units: 'mm' });
        const cuts = events.filter(e => e.kind === 'motion' && e.after.motion === 'G1');
        t.deepEqual(events.filter(e => e.kind === 'unknown'), []);
        t.deepEqual(cuts.map(({ after }) => {
            const { B, Y, Z } = after.position;
            return [B, Y, ...(laser ? [] : [Z])];
        }), project.expected.cuts.flat().map(([b, y, z]) => [
            Number((12.5 - b).toFixed(2)), y + 2.5, ...(laser ? [] : [Number((z - 20).toFixed(2))])
        ]), 'DXF or relief through real worker and independent 02A reader');
        t.ok(cuts.every(e => e.after.tool === 'M3'));
        t.equal(events.at(-1).after.tool, 'M5');
        t.ok(!text.includes('G92') && text.includes(`;rotary_profile: ${project.name}@1`));
        t.equal(header[';min_b(mm)'], Number((12.5 - project.expected.bounds.B[1]).toFixed(2)));
        t.equal(header[';max_b(mm)'], Number((12.5 - project.expected.bounds.B[0]).toFixed(2)));
        if (!laser) {
            t.equal(header[';min_z(mm)'], -1);
            t.equal(header[';max_z(mm)'], 3);
        }

        const motion = new RotaryPath({ isRotate: true, diameter: 40 });
        motion.setCommand({ G: 90 });
        motion.move0XY(0, 0, 250);
        motion.spindleOn({ P: 10 });
        [1, 2, 3, 4, 9, -1].forEach((q, i) => motion.move1XY(q * 10 * Math.PI, i % 2, 200));
        motion.spindleOff();
        motion.resetB();
        const marks = {
            data: motion.commands,
            boundingBox: motion.boundingBox,
            estimatedTime: motion.estimatedTime,
            diameter: 40,
            isRotate: true
        };
        const marked = await exportProject(project, frame, [marks]);
        const moves = readGcode(marked.text, { units: 'mm' }).filter(e => e.kind === 'motion');
        t.deepEqual(moves.map(e => e.after.position.B), [12.5, -77.5, -167.5, -257.5, -347.5, -797.5, 102.5]);
        t.deepEqual(moves.map(e => e.after.position.Y), [2.5, 2.5, 3.5, 2.5, 3.5, 2.5, 3.5]);
        t.equal(marks.data.at(-1).B, -90, 'cached path intact');
        await assert.rejects(exportProject(project, { ...frame, origin: 'center' }), /setup/);
        t.end();
    });
}

test('09A | native LunarTPP 1.4.9 paths preserve feeds, process commands and terminal stop', async (t) => {
    const samples = JSON.parse(fixture('rotary-engine.json'));
    for (const project of projects.filter(p => p.diameter)) {
        const sample = samples[project.headType];
        const frame = rotarySetup(profiles.find(profile => profile.id === project.name));
        const { text } = await exportProject(project, frame, [sample]);
        const events = readGcode(text, { units: 'mm' });
        t.ok(text.includes('G0 Y4.50 B57.50'));
        t.ok(text.includes('G1 Y0.50 B-32.50'));
        t.ok(text.includes('G0 Y2.50 B12.50'));
        t.notOk(text.includes('G92'));
        if (project.headType === 'laser') {
            t.ok(text.includes('G1 Y0.50 B-32.50 S25'));
            t.ok(text.includes('M5 S0'));
            t.ok(events.some(e => e.kind === 'unknown' && e.source.includes('M2000')), 'firmware command remains unverified');
        } else {
            t.ok(text.includes('G1 Y0.50 B-32.50 F560'));
            t.ok(text.includes('G1 Z-1.00 F100'));
            t.equal(events.at(-1).after.tool, 'M5');
        }
    }
    t.end();
});

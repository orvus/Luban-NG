import { test } from 'tape';

require('./fixtures/ng/register-typescript');
const { observe, compareSetup, prepareRun, selectedJob } = require('../src/app/machines/a350-connection');
const { currentMount, reviseProfile } = require('../src/app/machines/a350-profile');
const { highPower200WCNCToolHead, highPower10WLaserToolHead } = require('../src/app/machines/snapmaker-2-toolheads');

const heads = { 15: highPower200WCNCToolHead.identifier, 14: highPower10WLaserToolHead.identifier };
const machine = { series: 'A350', toolHead: { cncToolhead: heads[15], laserToolhead: heads[14] } };
const profile = reviseProfile(currentMount(machine, 'cnc', false), {
    name: 'Bois', variant: 'A350T', platform: 'cnc', quickSwap: 'absent', bracing: 'present'
}, 'cnc');
const serial = { id: 'one', source: 'serial' };
const wifi = { id: 'two', source: 'wifi' };
const state = { series: 'Snapmaker 2.0 A350', toolHead: heads[15], headType: 'cnc', version: '1.0.0' };
const initial = observe(serial, { connectionId: 'one', state }, heads, true);
const file = { type: 'cnc', setup: { series: machine.series, profile }, tool_head: heads[15], is_rotate: false };
const job = selectedJob({
    machine,
    project: { cnc: { hardwareProfile: profile } },
    workspace: { observedSetup: initial, gcodeFile: file, isConnected: true, workflowStatus: 'idle', headType: 'cnc', toolHead: heads[15] }
});

test('01C · serial CNC then Wi-Fi laser, late serial response, partial telemetry and no auto-resume', (t) => {
    const sent = [];
    const send = id => sent.push(id);
    t.ok(job.required);
    t.notOk(initial.firmware, 'ignore the Marlin default version');
    const pending = prepareRun(job);
    t.ok(pending.available);
    t.notOk(prepareRun({ ...job, isConnected: false, observedSetup: null }).available);
    const partial = observe(wifi, { connectionId: wifi.id, state: { firmwareVersion: 'unknown' } }, heads, true);
    t.notOk(partial.firmware);
    t.notOk(partial.toolHead);
    t.equal(observe(partial, { connectionId: serial.id, state }, heads, true), partial);
    const next = observe(partial, {
        connectionId: wifi.id, state: { ...state, version: '1.2.3', headType: 'laser', toolHead: heads[14] }
    }, heads);
    t.equal(next.firmware, '1.2.3');
    const switched = { ...job, observedSetup: next, workflowStatus: 'paused' };
    t.notOk(pending.confirm(switched, send));
    const review = prepareRun(switched);
    t.notOk(review.available);
    t.ok(review.conflicts.some(c => c.expected === heads[15] && c.actual === heads[14]));
    t.notOk(review.confirm(switched, send));
    t.deepEqual(sent, []);
    t.end();
});

test('01C · incompatible machine, reported modules, unknown accessory and tool change', (t) => {
    const report = (packet) => observe(initial, { connectionId: serial.id, ...packet }, heads);
    const incomplete = report({ moduleList: [{ moduleId: 519, status: false }] });
    t.equal(incomplete.quickSwap, undefined);
    t.equal(incomplete.bracing, undefined);
    t.equal(incomplete.toolHead, heads[15]);
    const kits = report({ moduleList: [519, 522, 6, 14].map(moduleId => ({ moduleId, status: true })) });
    t.deepEqual(compareSetup(file, profile, kits).map(c => c.field).sort(), ['head', 'mode', 'quickSwap'].sort());
    t.notOk(prepareRun({ ...job, observedSetup: report({ state: { series: 'A250' } }) }).available);
    t.notOk(prepareRun({ ...job, observedSetup: report({ state: { toolHead: heads[14] } }) }).available);
    t.notOk(prepareRun({ ...job, profile: { ...profile, revision: 2 } }).available);
    t.end();
});

test('01C · consent is single-use, invalidated on file, head, reconnect, profile, resume or disconnect', (t) => {
    const sent = [];
    const send = id => sent.push(id);
    for (const change of [{ gcodeFile: { ...file } }, { observedSetup: { ...initial } }, { profile: { ...profile } },
        { toolHead: heads[14] }, { workflowStatus: 'paused' }, { isConnected: false }]) {
        const attempt = prepareRun(job);
        t.notOk(attempt.confirm({ ...job, ...change }, send));
        t.notOk(attempt.confirm(job, send));
    }
    t.deepEqual(sent, []);
    const valid = prepareRun(job);
    t.ok(valid.confirm(job, send));
    t.notOk(valid.confirm(job, send));
    t.deepEqual(sent, ['one']);
    t.end();
});

test('01C · actual serial parser reports firmware independently of defaults', (t) => {
    const Marlin = require('../src/server/controllers/Marlin/Marlin').default;
    const parser = new Marlin();
    const read = () => observe(serial, { connectionId: serial.id, state: parser.state }, heads, true);
    t.notOk(read().firmware);
    parser.parse('Marlin SM2-1.2.1.0-beta2');
    parser.parse('Tool Head: 200W CNC');
    t.equal(read().firmware, '1.2.1');
    t.equal(read().toolHead, heads[15]);
    t.notOk(read().series, 'SM2 alone does not identify a size');
    const unknown = observe(wifi, { connectionId: wifi.id, state: { headType: 'printing' } }, heads, true);
    t.notOk(unknown.headType, 'HTTP fallback is not a detection');
    parser.removeAllListeners();
    t.end();
});

import { test } from 'tape';

require('./fixtures/ng/register-typescript');

const { cutterError, setupError, mountCutter, cuttingRadius } = require('../src/shared/lib/cncCutter');
const { buildCncToolChangeLines, cncToolsDiffer } = require('../src/shared/lib/cncToolChange');
const { draftCutter, newCutter, readCutter, saveCutter, loadCutters, filterCutters, operationError } = require('../src/app/lib/cutter-library');
const { resolveBitProfile, radiusAtHeightAboveTip } = require('../src/server/lib/cnc/solidSimulation/bitProfile');
const { surfaceZUnderBit, stampBitAtTip } = require('../src/server/lib/cnc/solidSimulation/bitStamp');
const { createDexelStock } = require('../src/server/lib/cnc/solidSimulation/dexelStock');
const { vbitPocketDiameter, vbitReliefTipDiameter } = require('../src/server/lib/cnc/vbitPocketDiameter');

const v = {
    id: 'a',
    reference: 'V90',
    manufacturer: 'Atelier',
    revision: 1,
    kind: 'vbit',
    diameter: 6,
    shank: 3.175,
    tip: 0,
    angle: 90,
    teeth: 2,
    length: 38,
    flute: 10,
    stickout: 18,
    holder: 'A',
    bore: 3.175,
    outside: 16,
    height: 15,
    machine: 'A350',
    module: '200W'
};
const entry = { cutter: v, favorite: false, archived: false, photo: '' };
const preset = { definitionName: 'Flat end mill', toolType: 'flat', toolDiameter: 2, toolAngle: 180, toolShaftDiameter: 3.175 };
const near = (a, b) => Math.abs(a - b) < 1e-8;

test('05B | strict physical measurements, mount and migration', t => {
    t.equal(cutterError(v), '');
    for (const change of [{ teeth: 0 }, { teeth: 1.5 }, { stickout: 39 }, { stickout: 38 }, { stickout: 9 }, { bore: 3 }, { outside: 2 }, { angle: 180 }, { tip: -1 }, { tip: 6 }, { flute: null }, { height: Infinity }, { reference: 'a\nM3' }]) {
        t.ok(cutterError({ ...v, ...change }), JSON.stringify(change));
    }
    t.ok(setupError(v, 'A350', 'other', 1));
    t.ok(setupError(v, 'A250', '200W', 1));
    t.ok(setupError(v, 'A350', '200W', 10.1));
    t.equal(setupError(v, 'A350', '200W', 10), '');
    const draft = draftCutter(entry);
    draft.cutter.shank = '3,175';
    t.deepEqual(readCutter(draft), entry);
    for (const invalid of ['', ' ', '3 mm', '-1', '0x1', '1e2']) {
        t.ok(cutterError(readCutter({ ...draft, cutter: { ...draft.cutter, tip: invalid } }).cutter));
    }
    const legacy = { name: 'V', settings: { angle: { default_value: 90 }, diameter: { default_value: 3.175 }, shaft_diameter: { default_value: 3.175 } } };
    const source = JSON.stringify(legacy);
    const copy = newCutter('new', 'A350', '200W', legacy);
    t.equal(copy.cutter.diameter, '', 'do not assume that the shank is the cutting width');
    t.equal(copy.cutter.flute, '');
    t.ok(cutterError(readCutter(copy).cutter), 'no invented dimensions');
    t.equal(JSON.stringify(legacy), source);
    t.equal(operationError({ toolParams: preset }, 'A350', '200W'), '', 'old operations remain available');
    t.ok(operationError({ toolParams: { cutter: null } }, 'A350', '200W'));
    t.end();
});

test('05B | revisioned selection, archive and local storage failure', t => {
    let raw = null;
    const store = { getItem: () => raw, setItem: (key, value) => { raw = value; } };
    const empty = loadCutters(store);
    const first = saveCutter(store, empty, entry);
    const other = { ...v, id: 'b', reference: 'V90-L', flute: 12 };
    const second = saveCutter(store, first, { ...entry, favorite: true, cutter: other });
    t.deepEqual(filterCutters(second.entries, 'ATELIER', false).map(e => e.cutter.flute), [12, 10]);
    const old = mountCutter(preset, v);
    const current = saveCutter(store, second, { ...entry, archived: true, cutter: { ...v, stickout: 17 } });
    t.equal(filterCutters(current.entries, 'V90', true)[0].cutter.revision, 2);
    t.deepEqual(loadCutters(store).entries, current.entries);
    t.equal(old.cutter.stickout, 18);
    t.equal(old.cutter.photo, undefined);
    t.deepEqual(mountCutter(old), preset);
    t.equal(cncToolsDiffer(old, mountCutter(preset, other)), true);
    t.equal(cncToolsDiffer(old, mountCutter(preset, current.entries[0].cutter)), true);
    t.equal(cncToolsDiffer(old, { ...old, definitionId: 'other feed' }), false);
    t.throws(() => buildCncToolChangeLines({ toolParams: old, materials: { isRotate: true } }, { toolParams: mountCutter(preset, other) }), /rotary/);
    t.throws(() => saveCutter(store, empty, entry), /changed/);
    raw = 'invalid';
    t.ok(loadCutters(store).damaged);
    t.throws(() => saveCutter(store, loadCutters(store), entry));
    t.equal(raw, 'invalid');
    t.end();
});

test('05B | selected assembly, engine widths and solid stock use the same profile', t => {
    const flat = { ...v, kind: 'flat', tip: 6, angle: 180 };
    const ball = { ...v, kind: 'ball', angle: 180 };
    const tip = { ...v, tip: 0.4 };
    for (const [c, radius] of [[flat, 3], [ball, Math.sqrt(5)], [v, 1], [tip, 1.2]]) {
        const tool = mountCutter(preset, c);
        const profile = resolveBitProfile(tool);
        t.equal(profile.kind, c.kind, 'explicit cutter overrides preset name');
        t.ok(near(cuttingRadius(c, 1), radius));
        t.ok(near(radiusAtHeightAboveTip(profile, 1), radius));
        t.ok(near(radiusAtHeightAboveTip(profile, 5), 3), 'cutting diameter independent of shank');
        t.equal(surfaceZUnderBit(profile, 0, 0, -1, 3.1, 0), null);
        if (c.kind === 'vbit') t.ok(near(vbitPocketDiameter(tool, 1), 2 * radius));
    }
    t.equal(vbitPocketDiameter(mountCutter(preset, v), 1), 2, 'exact 2 mm at Lunar boundary');
    t.equal(vbitReliefTipDiameter(mountCutter(preset, tip)), 0.4);
    t.throws(() => vbitReliefTipDiameter(mountCutter(preset, v)), /non-zero/);
    t.throws(() => resolveBitProfile({ cutter: {} }));
    const prof = resolveBitProfile(mountCutter(preset, tip));
    t.equal(surfaceZUnderBit(prof, 0, 0, -1, 0.1, 0), -1);
    t.ok(near(surfaceZUnderBit(prof, 0, 0, -1, 1.2, 0), 0));
    const stock = createDexelStock({ minX: -4.05, maxX: 4.05, minY: -4.05, maxY: 4.05, stockDepth: 3 });
    const center = 40 * stock.nx + 40;
    t.equal(stock.z[center], 0);
    stampBitAtTip(stock, prof, 0, 0, -1);
    t.equal(stock.z[center], -1);
    t.equal(stock.z[center + 13], 0, 'outside 1.2 mm radius');
    stampBitAtTip(stock, resolveBitProfile(mountCutter(preset, flat)), 0, 0, -0.5);
    t.equal(stock.z[center], -1, 'second operation retains first cut');
    t.equal(stock.z[center + 25], -0.5, 'cut beyond shank radius');
    t.end();
});

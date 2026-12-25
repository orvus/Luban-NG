import { test } from 'tape';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});
const { currentMount, reviseProfile } = require('../src/app/machines/a350-profile');
const { machineTravel, projectReach, affectedOperations, exceedsSpan } = require('../src/app/machines/a350-reach');
const { highPower200WCNCToolHead, highPower10WLaserToolHead } = require('../src/app/machines/snapmaker-2-toolheads');
const { bracingKitModule, quickSwapKitModule } = require('../src/app/machines/snapmaker-2-modules');

const machine = {
    series: 'A350',
    toolHead: { cncToolhead: highPower200WCNCToolHead.identifier, laserToolhead: highPower10WLaserToolHead.identifier }
};
const stock = { isRotate: false, x: 315, y: 338 };

function profile(headType, quickSwap, bracing, rotary = false) {
    return reviseProfile(currentMount(machine, headType, rotary), {
        variant: 'A350', platform: headType, name: '01B', quickSwap, bracing
    }, 'setup');
}

test('A350 catalogue travel and published work areas are independent (docs/validation-01b.md)', (t) => {
    // Explicit reference values. No area is inferred from printer size or KIT deltas.
    const cases = [
        ['absent', 'absent', 357, 334, { x: 320, y: 350 }, null],
        ['present', 'absent', 342, 319, { x: 320, y: 335 }, null],
        ['absent', 'present', 345, 328, { x: 315, y: 338 }, { x: 320, y: 325 }],
        ['present', 'present', 330, 313, null, null]
    ];
    cases.forEach(([quick, bracing, y, z, laserArea, cncArea]) => {
        const ids = [];
        if (quick === 'present') ids.push(quickSwapKitModule.identifier);
        if (bracing === 'present') ids.push(bracingKitModule.identifier);
        const setup = { ...machine, modules: [...ids, ...ids] };
        const laser = projectReach(setup, 'laser', profile('laser', quick, bracing), stock);
        const cnc = projectReach(setup, 'cnc', profile('cnc', quick, bracing), stock);
        t.deepEqual(laser.travel, { x: { min: 0, max: 345 }, y: { min: 0, max: y }, z: { min: 0, max: z } });
        t.deepEqual(laser.plate, laserArea);
        t.deepEqual(cnc.travel, { x: null, y: null, z: null });
        t.deepEqual(cnc.plate, cncArea);
        t.ok(cnc.incomplete);
        t.equal(laser.corrections.length, ids.length);
    });
    const correction = { identifier: 'test', offset: [3, -6, -1] };
    t.deepEqual(machineTravel({ min: [2, 5], max: [12, 14] }, [correction, correction]),
        { x: { min: 5, max: 15 }, y: { min: 0, max: 8 }, z: null }, 'translate both ends exactly once, leave Z unknown');
    t.end();
});

test('A350 mounting changes warn without editing stock, models or operations', (t) => {
    const initial = projectReach(machine, 'laser', profile('laser', 'absent', 'absent'), stock);
    const setup = profile('laser', 'absent', 'present');
    const exact = projectReach(machine, 'laser', setup, stock);
    const over = { ...stock, x: 315.1 };
    const after = projectReach(machine, 'laser', setup, over);
    t.notOk(exact.oversized);
    t.ok(after.oversized);
    const box = { min: { x: -40, y: 0 }, max: { x: 275.1, y: 338 } };
    t.notOk(exceedsSpan(initial.area, box));
    t.ok(exceedsSpan(after.area, box));
    const models = [{ modelID: 'a', visible: true, boundingBox: { min: { x: 312, y: 0 }, max: { x: 315.1, y: 1 } } }];
    const paths = ['Cut', 'Mark'].map(name => ({ name, visible: true, visibleModelIDs: ['a'] }));
    const saved = JSON.stringify({ models, paths, over });
    const operations = reach => affectedOperations(reach, over, { x: 1, y: 1 }, models, paths);
    t.deepEqual(operations(initial), []);
    t.deepEqual(operations(after), ['Cut', 'Mark']);
    t.equal(JSON.stringify({ models, paths, over }), saved);
    const centered = { x: 0, y: 0 };
    const rotated = {
        ...models[0],
        transformation: { positionX: 155, positionY: 0, width: 1, height: 5, rotationZ: Math.PI / 2 }
    };
    t.deepEqual(affectedOperations(after, over, centered, [rotated], paths), [], 'exact rotated edge despite stale cache');
    rotated.transformation.positionX += 0.1;
    t.deepEqual(affectedOperations(after, over, centered, [rotated], paths), ['Cut', 'Mark']);
    const unknown = projectReach(machine, 'laser', profile('laser', 'present', 'present'), over);
    t.deepEqual(operations(unknown), ['Cut', 'Mark'], 'recheck all operations when reach becomes unknown');
    t.end();
});

test('A350 unresolved references, module conflicts and rotary exclusions remain explicit', (t) => {
    const setup = profile('laser', 'absent', 'absent');
    const old = { ...setup, catalogueVersion: '0'.repeat(40) };
    [old, null, { ...setup, quickSwap: 'unknown' }, { ...setup, mode: 'rotary' }].forEach((value) => {
        const result = projectReach(machine, 'laser', value, stock);
        t.equal(result.area, null);
        t.equal(result.travel.z, null);
    });
    const conflict = projectReach({ ...machine, modules: [bracingKitModule.identifier] }, 'laser', setup, stock);
    t.ok(conflict.conflict);
    t.equal(conflict.area, null);
    t.equal(projectReach({ ...machine, series: 'A250' }, 'laser', setup, stock), null);
    const cylinder = { isRotate: true, diameter: 20, length: 60, fixtureLength: 20 };
    const rotarySetup = profile('cnc', 'absent', 'present', true);
    const result = projectReach(machine, 'cnc', rotarySetup, cylinder);
    t.deepEqual(result.area, { x: 20 * Math.PI, y: 40 });
    t.ok(result.incomplete);
    t.equal(projectReach(machine, 'cnc', rotarySetup, { ...cylinder, fixtureLength: undefined }).area, null);
    t.end();
});

import Module from 'module';
import { test } from 'tape';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});

const { emptyLot, setRestriction } = require('../src/app/lib/material-lots');
const { conflictsWithLot, excludedOperations, identifiedOperation } = require('../src/app/lib/material-operations');

const pocket = { type: 'vector', gcodeConfig: { pathType: 'pocket' } };
const outline = { type: 'vector', gcodeConfig: { pathType: 'outline' } };
const line = { type: 'vector', gcodeConfig: { pathType: 'path', fixedPower: 95, multiPasses: 4 } };
const scope = { machine: 'A350', module: 'cnc-200', rotary: false, operation: 'cnc.contour' };
function setup() {
    const lot = setRestriction(emptyLot('lot'), { ...scope, operation: 'cnc.pocket' }, 'excluded', 'local');
    return {
        machine: { series: scope.machine, toolHead: { cncToolhead: scope.module } },
        cnc: {
            materials: { isRotate: false },
            modelGroup: {},
            toolPathGroup: {
                getToolPaths: () => [pocket],
                getToolPath: () => pocket,
                computeReferenceBox: () => {},
                checkoutToolPathStatus: () => {}
            }
        },
        project: { cnc: { materialLot: { lot, scope } } }
    };
}

test('05A | operation restrictions use the active mount, not the original setup', t => {
    const state = setup();
    t.deepEqual(excludedOperations(state, 'cnc'), ['cnc.pocket']);
    t.ok(conflictsWithLot(state, 'cnc', [outline, pocket]), 'excluded pocket on a contour project');
    t.notOk(conflictsWithLot(state, 'cnc', [outline, line]), 'no inference for on-path engraving');
    t.notOk(conflictsWithLot(state, 'cnc', [{ ...pocket, visible: false }]), 'inactive');
    t.notOk(conflictsWithLot(state, 'cnc', [{ ...pocket, visibleModelIDs: [] }]), 'objects hidden');
    state.cnc.materials.isRotate = true;
    t.notOk(conflictsWithLot(state, 'cnc', [pocket]), 'rotary has its own restrictions');
    state.cnc.materials.isRotate = false;
    state.machine.toolHead.cncToolhead = 'other';
    t.notOk(conflictsWithLot(state, 'cnc', [pocket]), 'another module');
    state.project.cnc.materialLot = null;
    t.deepEqual(excludedOperations(state, 'cnc'), [], 'old project');
    t.end();
});

test('05A | laser intent is explicit, never inferred from line, fill, power or pass count', t => {
    t.equal(identifiedOperation('cnc', outline), 'cnc.contour');
    t.equal(identifiedOperation('cnc', { type: 'sculpt' }), 'cnc.relief');
    t.equal(identifiedOperation('cnc', { type: 'image', modelMode: 'greyscale' }), 'cnc.relief');
    t.equal(identifiedOperation('cnc', { type: 'image' }), null);
    t.equal(identifiedOperation('laser', line), null);
    t.equal(identifiedOperation('laser', { type: 'vector', gcodeConfig: { pathType: 'fill' } }), null);
    const intent = { ...scope, operation: 'laser.cut', module: 'laser-10' };
    const lot = setRestriction(emptyLot('lot'), { ...intent, rotary: true }, 'excluded', 'local');
    const state = {
        project: { laser: { materialLot: { lot, scope: intent } } },
        laser: { materials: { isRotate: false } },
        machine: { series: 'A350', toolHead: { laserToolhead: 'laser-10' } }
    };
    t.notOk(conflictsWithLot(state, 'laser', [line]));
    state.laser.materials.isRotate = true;
    t.ok(conflictsWithLot(state, 'laser', [line]), 'declared use is excluded on the new mount');
    t.end();
});

test('05A | changing, previewing and exporting an excluded pocket stop before calculation', t => {
    const state = setup();
    const warnings = [];
    const filename = require.resolve('../src/app/flux/editor/actions-process');
    const unit = new Module(filename, module);
    const original = unit.require.bind(unit);
    // Only the action module receives these doubles. No connection or real task manager.
    const doubles = {
        '../../ui/components/Toast': { toast: message => warnings.push(message) },
        '../../ui/views/toasts/SceneToast': { makeSceneToast: (level, text) => text },
        '../../lib/i18n': { _: text => text },
        './actions-base': { baseActions: { updateState: (head, patch) => Object.assign(state[head], patch), render: () => null } }
    };
    unit.require = id => (['../../lib/material-operations', './gcode-generation'].includes(id) ? original(id) : doubles[id] || {});
    unit.load(filename);
    const { processActions } = unit.exports;
    const dispatch = action => (typeof action === 'function' ? action(dispatch, () => state) : action);
    state.workspace = {};
    state.cnc.gcodeFile = { name: 'previous.cnc' };
    dispatch(processActions.saveToolPath('cnc', pocket));
    dispatch(processActions.duplicateOperation('cnc', 'pocket', 'Copy'));
    dispatch(processActions.updateToolPath('cnc', 'pocket', { visible: true }));
    dispatch(processActions.preview('cnc'));
    t.equal(state.cnc.gcodeFile, null);
    t.ok(state.cnc.needToPreview);
    dispatch(processActions.commitGenerateGcode('cnc'));
    t.deepEqual(warnings, Array(5).fill('This operation is excluded for the material lot.'));
    t.end();
});

import Module from 'module';
import { test } from 'tape';
import profiles from './fixtures/ng/profiles.json';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});

const {
    catalogueReferences, currentMount, isIncomplete, matchesMount, profileSettings,
    readLibrary, readProfile, recoverProfile, reviseProfile
} = require('../src/app/machines/a350-profile');
const { machine } = require('../src/app/machines/snapmaker-a350');
const { highPower200WCNCToolHead, highPower10WLaserToolHead } = require('../src/app/machines/snapmaker-2-toolheads');
const OperationHistory = require('../src/app/core/OperationHistory').default;

const tools = {
    cncToolhead: highPower200WCNCToolHead.identifier,
    laserToolhead: highPower10WLaserToolHead.identifier
};

// Load the real project and history reducers without bringing up the renderer or server.
function isolated(request, doubles) {
    const file = require.resolve(request);
    const unit = new Module(file, module);
    const original = unit.require.bind(unit);
    unit.require = id => (Object.prototype.hasOwnProperty.call(doubles, id) ? doubles[id] : original(id));
    unit.load(file);
    return unit.exports;
}

function workshop(headType, isRotate) {
    let saved = null;
    const models = [];
    const toolpaths = [];
    const editor = {
        materials: { isRotate, diameter: 40, length: 60, x: 80, y: 60, z: 5 },
        coordinateSize: { x: 80, y: 60 },
        coordinateMode: { value: 'center' },
        origin: { type: 0, reference: 'center' },
        contentGroup: {},
        modelGroup: {
            getModels: () => models.map(({ headType: head, modelID, transformation, visible, locked }) => ({
                getSerializableConfig: () => ({ headType: head, modelID, transformation, visible, locked })
            })),
            removeAllModels: () => { models.length = 0; }
        },
        toolPathGroup: {
            getToolPaths: () => toolpaths,
            toolPaths: toolpaths,
            deleteAllToolPaths: () => { toolpaths.length = 0; },
            saveToolPath: item => toolpaths.push(item),
            selectToolPathById: () => {}
        },
        gcodeFile: 'old.cnc',
        history: new OperationHistory(),
        excludeModelIDs: {}
    };
    const editorActions = {
        updateState: (head, patch) => () => Object.assign(editor, patch),
        generateModel: (head, model) => () => models.push({ headType: head, ...model }),
        clearGcodeFile: () => () => { editor.gcodeFile = null; },
        resetProcessState: () => () => { editor.needToPreview = true; },
        setWorkpiece: () => () => {},
        updateWorkpieceObject: () => () => {},
        setOrigin: () => () => {}
    };
    const actions = {};
    const history = isolated('../src/app/flux/operation-history', {
        '../editor/actions-base': { baseActions: editorActions },
        '../printing/actions-base': {},
        '../project': { actions }
    });
    const project = isolated('../src/app/flux/project', {
        '../../api': { env: { saveEnv: ({ content }) => { saved = content; } } },
        '../../lib/check-name': {},
        '../../lib/editor-ready': {},
        '../../lib/gaEvent': {},
        '../../lib/log': { error: error => { throw error; } },
        '../../lib/manager/ProgressManager': { PROCESS_STAGE: {} },
        '../../lib/manager/workerManager': {},
        '../../lib/uni-api': { Window: { setOpenedFile: () => {} } },
        '../../lib/url-utils': {},
        '../../store/local-storage': {},
        '../../models/ThreeModel': class {},
        '../operation-history': history,
        '../editor': { actions: editorActions },
        '../printing': {},
        '../printing/actions-mesh': {},
        '../workspace': {},
        '../app-global': {}
    });
    Object.assign(actions, project.actions);
    const state = {
        project: project.default(undefined, {}),
        machine: { series: machine.identifier, toolHead: { ...tools }, size: { x: 320, y: 350, z: 325 } },
        printing: { progressStatesManager: { startProgress: () => {} } },
        [headType]: editor
    };
    const dispatch = (action) => {
        if (typeof action === 'function') {
            return action(dispatch, () => state);
        }
        state.project = project.default(state.project, action);
        return action;
    };
    return {
        state,
        models,
        toolpaths,
        apply: profile => dispatch(actions.applyHardwareProfile(headType, profile)),
        reopen: async (env) => {
            await dispatch(actions.onRecovery(headType, env, false, false));
            // onRecovery queues afterOpened after all generated models resolve.
            await new Promise(resolve => setImmediate(resolve));
        },
        undo: () => dispatch(history.actions.undo(headType)),
        redo: () => dispatch(history.actions.redo(headType)),
        read: () => JSON.parse(saved)
    };
}

function addGeometry(app, headType) {
    app.models.push({
        headType,
        modelID: 'plate',
        transformation: { positionX: 4.25, positionY: 3, positionZ: 0, width: 25.4, height: 7 },
        visible: true,
        locked: true
    });
    app.toolpaths.push({ id: 'outside', modelIDs: ['plate'], gcodeConfig: { workSpeed: 200 } });
}

for (const fixture of profiles) {
    test(`01A | ${fixture.id} preserves its setup through project serialization and recovery`, async (t) => {
        const [headType, mode] = fixture.id.split('-');
        const app = workshop(headType, mode === 'rotary');
        const mount = currentMount(app.state.machine, headType, mode === 'rotary');
        addGeometry(app, headType);
        t.equal(fixture.machineIdentifier, machine.identifier);
        t.ok(matchesMount(fixture, mount));
        t.notEqual(fixture.quickSwap, 'present');
        t.notEqual(fixture.bracing, 'present');
        t.ok(app.apply(fixture));
        const first = app.read();
        t.deepEqual(first.machineInfo.hardwareProfile, fixture);
        t.equal(app.state[headType].gcodeFile, null);
        const changed = reviseProfile(mount, { ...profileSettings(fixture), bracing: 'present' }, fixture.id, fixture);
        t.equal(changed.revision, fixture.revision + 1);
        t.ok(app.apply(changed));
        app.undo();
        t.deepEqual(app.read().machineInfo.hardwareProfile, fixture);
        app.redo();
        t.deepEqual(app.read().machineInfo.hardwareProfile, changed);
        await app.reopen(first);
        t.deepEqual(app.state.project[headType].hardwareProfile, fixture, 'embedded revision wins over the previous project');
        t.deepEqual(app.read().machineInfo.hardwareProfile, fixture);
        t.deepEqual(app.read().models[0].transformation, first.models[0].transformation);
        t.deepEqual(app.read().toolpaths, first.toolpaths);
        t.deepEqual(app.read().materials, first.materials);
        t.notOk(app.state[headType].history.canUndo, 'no cross-project undo');
        t.end();
    });
}

test('01A | old A350 and damaged profiles warn without borrowing a setup', async (t) => {
    const app = workshop('cnc', false);
    addGeometry(app, 'cnc');
    app.apply(profiles[0]);
    const old = app.read();
    old.machineInfo = { series: 'A350', headType: 'cnc' };
    const original = JSON.stringify(old);
    await app.reopen(old);
    t.equal(JSON.stringify(old), original, 'source unchanged');
    t.equal(app.state.project.cnc.profileWarning, 'missing');
    t.equal(app.state.project.cnc.hardwareProfile, null);
    t.equal(app.read().machineInfo.hardwareProfile, undefined);
    t.deepEqual(app.read().models, old.models);
    t.deepEqual(app.read().toolpaths, old.toolpaths);
    t.deepEqual(app.read().coordinateSize, old.coordinateSize);
    t.deepEqual(profileSettings(), { name: '', variant: 'unknown', platform: 'unknown', quickSwap: 'unknown', bracing: 'unknown' });
    old.machineInfo.hardwareProfile = { ...profiles[0], schema: 99 };
    await app.reopen(old);
    t.equal(app.state.project.cnc.profileWarning, 'invalid');
    t.equal(app.state.project.cnc.hardwareProfile, null);
    t.deepEqual(app.read().models, old.models);
    t.equal(recoverProfile({ series: 'Snapmaker 2.0 A250' }, machine.identifier).profileWarning, null);
    t.end();
});

test('01A | malformed, mismatched and stale declarations never validate a capability', (t) => {
    const [cnc, rotary, laser] = profiles;
    const app = workshop('cnc', false);
    t.notOk(app.apply(rotary));
    t.notOk(app.apply(laser));
    t.notOk(app.apply({ ...cnc, variant: 'unlisted' }));
    app.state.cnc.isGcodeGenerating = true;
    t.notOk(app.apply(cnc), 'no profile change during G-code generation');
    app.state.cnc.isGcodeGenerating = false;
    app.state.machine.toolHead.cncToolhead = 'different';
    t.notOk(app.apply(cnc), 'head changed while editing');
    t.equal(app.state.cnc.gcodeFile, 'old.cnc', 'rejected change has no effect');
    t.notOk(currentMount({ series: 'A350', toolHead: tools }, 'cnc', undefined));
    t.notOk(currentMount({ series: 'A250', toolHead: tools }, 'cnc', false));
    t.deepEqual(readLibrary([null, ...profiles, {}, { ...cnc, quickSwap: true }]), profiles);
    for (const patch of [{ name: ' ' }, { name: 'x'.repeat(61) }, { revision: 1.5 }, { revision: -1 }, { variant: null }, { bracing: undefined }]) {
        t.equal(readProfile({ ...cnc, ...patch }), null);
    }
    const imported = readProfile({ ...cnc, confirmed: true, firmware: 'claimed', travelMm: [500, 500, 500] });
    t.deepEqual(imported, cnc);
    t.ok(isIncomplete(cnc));
    t.notOk(isIncomplete(laser));
    const refs = catalogueReferences(imported);
    t.equal(refs.travelMm.validation, 'unknown', 'no CNC travel inferred from the printer');
    t.equal(refs.travelMm.value, null);
    t.equal(refs.camera.validation, 'unknown');
    t.equal(refs.declaration.version, cnc.revision);
    t.equal(refs.quickSwap.presence, 'unknown');
    t.equal(refs.bracing.presence, 'absent');
    const archived = readProfile({ ...laser, catalogueVersion: '0'.repeat(40) });
    t.ok(isIncomplete(archived));
    t.equal(catalogueReferences(archived).travelMm.validation, 'unknown', 'no current limits imposed on archived data');
    const laserRefs = catalogueReferences(laser);
    for (const ref of [laserRefs.camera, laserRefs.travelMm, laserRefs.quickSwap.offsetMm, laserRefs.bracing.offsetMm]) {
        t.equal(ref.validation, 'catalogue');
        t.equal(ref.version, laser.catalogueVersion);
        t.equal(ref.source, 'src/app/machines/snapmaker-a350.ts');
    }
    t.deepEqual(laserRefs.travelMm.value.max, [345, 357, 334], 'catalogue reference only');
    t.end();
});

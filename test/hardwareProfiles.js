import Module from 'module';
import { test } from 'tape';
import profiles from './fixtures/ng/profiles.json';

require('./fixtures/ng/register-typescript');

const {
    catalogueReferences, currentMount, isIncomplete, matchesMount, profileSettings,
    readLibrary, readProfile, recoverProfile, reviseProfile
} = require('../src/app/machines/a350-profile');
const { machine } = require('../src/app/machines/snapmaker-a350');
const { highPower200WCNCToolHead, highPower10WLaserToolHead } = require('../src/app/machines/snapmaker-2-toolheads');
const OperationHistory = require('../src/app/core/OperationHistory').default;
const { editDrawingLayers, initialDrawingLayers, layerEditable } = require('../src/app/lib/drawing-layers');
const { measure, readAnnotations, sceneFor, snap } = require('../src/app/lib/measurements');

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
            models,
            selectedModelArray: [],
            annotations: readAnnotations(),
            drawingLayers: initialDrawingLayers('Base'),
            setDrawingLayers(layers) { this.drawingLayers = layers; },
            layerEditable(model) { return layerEditable(this.drawingLayers, model); },
            getModels: () => models.map(({ headType: head, modelID, transformation, visible, locked, sourceWidth, sourceHeight, snapGeometry }) => ({
                modelID,
                getSerializableConfig: () => ({ headType: head, modelID, transformation, visible, locked, sourceWidth, sourceHeight, snapGeometry })
            })),
            removeAllModels() {
                models.length = 0;
                this.annotations = readAnnotations();
                this.drawingLayers = initialDrawingLayers('Base');
            }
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
        setWorkpiece: (head, shape, size) => () => {
            editor.materials = { ...editor.materials, ...size };
        },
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
        useLot: item => dispatch(actions.applyMaterialLot(headType, item)),
        useFrame: frame => dispatch(actions.applyRotaryFrame(headType, frame)),
        loseFrame: () => dispatch(actions.loseRotaryFrame(headType)),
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

const {
    compatibility, duplicateLot, emptyLot, filterLots, migrateLots, OPERATIONS, parseThickness,
    readLot, setRestriction, snapshot, stockThickness
} = require('../src/app/lib/material-lots');

const plywood = {
    ...emptyLot('p1'),
    family: 'Wood',
    name: 'Birch',
    supplier: 'ABC',
    reference: 'A15',
    measured: 2.85,
    nominal: 3,
    grain: 'x',
    notes: 'Two faces',
    photo: 'data:image/png;base64,QQ=='
};
const second = { ...duplicateLot(plywood, 'p2'), reference: 'A16', measured: 2.95, favorite: true };

for (const headType of ['laser', 'cnc']) {
    const scope = {
        machine: machine.identifier, module: tools[`${headType}Toolhead`], operation: OPERATIONS[headType][0], rotary: false
    };
    test(`Integration | ${headType} restores the setup, lot, layer, measurement and ordered operations together`, async (t) => {
        const app = workshop(headType, false);
        const profile = profiles.find(item => item.id === `${headType}-flat`);
        addGeometry(app, headType);
        const { modelGroup } = app.state[headType];
        Object.assign(app.models[0], {
            locked: false,
            sourceWidth: 20,
            sourceHeight: 10,
            transformation: { positionX: 10, positionY: 5, positionZ: 0, width: 20, height: 10 },
            snapGeometry: { paths: [{ id: 'edge', points: [[0, 10], [20, 10]] }] }
        });
        const layers = editDrawingLayers(modelGroup.drawingLayers, { type: 'add', id: 'part', name: 'Part' }, app.models, []);
        modelGroup.setDrawingLayers(editDrawingLayers(layers, { type: 'assign', id: 'part' }, app.models, app.models));
        const scene = sceneFor(app.models);
        const anchors = [[0, 0], [20, 0]].map(point => snap(scene, point, 0.1));
        modelGroup.annotations = { visible: true, dimensions: [{ id: 'width', anchors }] };
        app.toolpaths.push({ id: 'finish', modelIDs: ['plate'], dependsOn: ['outside'], visible: true });
        t.ok(app.apply(profile));
        t.ok(app.useLot({ lot: plywood, scope }));
        const saved = app.read();
        t.equal(saved.drawingLayers.assignments.plate, 'part');
        t.deepEqual(saved.annotations.dimensions[0].anchors.map(anchor => anchor.kind), ['endpoint', 'endpoint']);

        const other = workshop(headType, false);
        await other.reopen(saved);
        const restored = other.read();
        t.deepEqual(restored.machineInfo.hardwareProfile, profile);
        t.deepEqual(restored.machineInfo.materialLot, snapshot({ lot: plywood, scope }, headType));
        t.equal(restored.materials.z, 2.85);
        t.deepEqual(restored.models, saved.models);
        t.deepEqual(restored.drawingLayers, saved.drawingLayers);
        t.deepEqual(restored.annotations, saved.annotations);
        t.equal(measure(sceneFor(other.models), restored.annotations.dimensions[0].anchors).length, 20);
        t.deepEqual(restored.toolpaths.map(path => path.id), ['outside', 'finish']);
        t.deepEqual(restored.toolpaths[1].dependsOn, ['outside']);
        t.notOk(other.state[headType].history.canUndo);
        t.end();
    });
    test(`05A | ${headType} embeds stock, undoes and reopens two homonymous lots`, async (t) => {
        const app = workshop(headType, false);
        addGeometry(app, headType);
        const library = [plywood, second].map(item => ({ ...item }));
        const projects = [];
        for (const lot of library) {
            t.ok(app.useLot({ lot, scope }));
            const env = app.read();
            t.equal(env.materials.z, lot.measured);
            t.equal(env.machineInfo.materialLot.lot.nominal, 3);
            t.equal(env.machineInfo.materialLot.lot.photo, '', 'the image remains local');
            t.equal(app.state[headType].gcodeFile, null);
            t.ok(app.state[headType].needToPreview);
            projects.push(env);
            lot.archived = true;
            lot.name = 'Archived';
        }
        app.undo();
        t.equal(app.read().materials.z, 2.85);
        app.undo();
        t.equal(app.read().materials.z, 5);
        t.notOk(app.read().machineInfo.materialLot);
        app.redo();
        t.equal(app.read().machineInfo.materialLot.lot.id, 'p1');
        for (const env of projects) {
            await app.reopen(env);
            t.deepEqual(app.read().machineInfo.materialLot, env.machineInfo.materialLot);
            t.equal(app.read().machineInfo.materialLot.lot.name, 'Birch');
            t.equal(app.read().materials.z, env.materials.z);
            t.deepEqual(app.read().toolpaths, env.toolpaths);
        }
        const old = JSON.parse(JSON.stringify(projects[0]));
        delete old.machineInfo.materialLot;
        await app.reopen(old);
        t.notOk(app.read().machineInfo.materialLot, 'old project clears lot');
        t.ok(app.useLot({ lot: second, scope }));
        t.ok(app.useLot(null));
        t.notOk(app.read().machineInfo.materialLot);
        t.equal(app.read().materials.z, 2.95, 'detach preserves workpiece');
        t.end();
    });
    test(`05A | ${headType} rejects exclusions and keeps rotary diameter`, (t) => {
        const excluded = setRestriction(plywood, scope, 'excluded', 'Supplier');
        const app = workshop(headType, false);
        t.notOk(app.useLot({ lot: excluded, scope }));
        t.notOk(app.useLot({ lot: { ...second, archived: true }, scope }));
        t.notOk(app.useLot({ lot: second, scope: { ...scope, module: 'other' } }));
        t.deepEqual(filterLots([excluded, second], 'Birch', 'usable', scope), [second]);
        t.equal(compatibility(excluded, { ...scope, operation: OPERATIONS[headType][1] }), 'unknown');
        t.equal(compatibility(excluded, { ...scope, module: 'other' }), 'unknown');
        t.notOk(snapshot({ lot: { ...excluded, rules: [...excluded.rules, ...excluded.rules] }, scope }, headType));
        const declared = setRestriction(excluded, scope, 'declared', 'Supplier');
        t.equal(compatibility(declared, scope), 'declared');
        const rotary = workshop(headType, true);
        addGeometry(rotary, headType);
        t.ok(rotary.useLot({ lot: excluded, scope: { ...scope, rotary: true } }));
        t.equal(rotary.read().materials.diameter, 40);
        t.equal(rotary.read().materials.z, 5);
        t.end();
    });
}

test('05A | migration is additive, repeatable and preserves unknowns', (t) => {
    const defs = [
        { definitionId: 'ply.3', category: 'Plywood', name: 'Cutting 3mm' },
        { definitionId: 'ply.engrave', category: 'Plywood', name: 'Engraving' },
        { definitionId: 'bad', category: 'Other', thickness: -1 }
    ];
    const initial = JSON.stringify(defs);
    const migrate = items => migrateLots(items, defs, 'laser', 'a', 'b');
    const lots = migrate([plywood]);
    t.equal(lots.length, 3);
    t.equal(stockThickness(lots[1]), 3);
    t.equal(stockThickness(lots[2]), null);
    t.deepEqual(lots[1].rules, []);
    lots[2].archived = true;
    t.deepEqual(migrate(lots), lots);
    t.equal(JSON.stringify(defs), initial);
    t.deepEqual(migrateLots([], defs, 'cnc', 'a', 'b'), [], 'a cutter is not a material');
    t.deepEqual(filterLots(lots, 'engrave', 'archived'), [lots[2]]);
    t.deepEqual(filterLots([plywood, second], 'abc', 'favorites'), [second]);
    t.equal(parseThickness(' 2,85 '), 2.85);
    for (const invalid of ['0', '-1', 'Infinity', '3 .0', '2mm', '0x10']) {
        t.notOk(readLot({ ...plywood, nominal: parseThickness(invalid) }));
    }
    t.notOk(readLot({ ...plywood, photo: 'https://host/image' }));
    t.end();
});

test('05A | local quota, damaged data and stale writes cannot replace the last library', (t) => {
    const { loadLots, persistLots } = require('../src/app/lib/material-lots');
    let value = null;
    const store = { getItem: () => value, setItem: (key, v) => { value = v; } };
    const start = loadLots(store);
    const saved = persistLots(store, start, [plywood]);
    t.deepEqual(loadLots(store).items, [plywood]);
    t.throws(() => persistLots(store, start, [second]), /stale/);
    const full = { ...store, setItem: () => { throw new Error('QuotaExceeded'); } };
    t.throws(() => persistLots(full, saved, [second]), /QuotaExceeded/);
    t.deepEqual(loadLots(store).items, [plywood]);
    value = JSON.stringify([{ ...plywood, rules: [{}] }]);
    t.ok(loadLots(store).blocked);
    t.throws(() => persistLots(store, loadLots(store), []), /Unreadable/);
    value = '{';
    t.ok(loadLots(store).blocked);
    t.end();
});

test('05A | conflicts retain embedded dimensions and both sets of restrictions', async (t) => {
    const { lotDraft, restoreLot } = require('../src/app/lib/material-lots');
    const scope = { machine: machine.identifier, module: tools.cncToolhead, rotary: false, operation: 'cnc.contour' };
    const other = { ...scope, operation: 'cnc.pocket' };
    const project = snapshot({ lot: setRestriction(plywood, other, 'excluded', 'Test'), scope }, 'cnc');
    const local = setRestriction({ ...plywood, revision: 3, measured: 8 }, scope, 'excluded', 'Supplier');
    const copy = lotDraft(project, [local], 'copy');
    t.ok(copy.conflict);
    t.equal(copy.lot.id, 'copy');
    t.equal(copy.lot.measured, 2.85);
    t.equal(compatibility(copy.lot, scope), 'excluded');
    t.equal(compatibility(copy.lot, other), 'excluded');
    t.equal(lotDraft(project, [], 'new').lot.name, 'Birch');
    t.equal(restoreLot({ lot: local, scope }, 'cnc').lot.measured, 8);
    const app = workshop('cnc', false);
    addGeometry(app, 'cnc');
    t.ok(app.useLot(project));
    const env = app.read();
    env.machineInfo.materialLot.lot = local;
    await app.reopen(env);
    t.ok(app.state.project.cnc.lotWarning);
    t.equal(app.read().machineInfo.materialLot.lot.id, local.id);
    env.machineInfo.materialLot.lot = { ...local, rules: [{}] };
    await app.reopen(env);
    t.ok(app.state.project.cnc.lotWarning);
    t.notOk(app.state.project.cnc.materialLot);
    t.end();
});

for (const profile of profiles.filter(item => item.mode === 'rotary')) {
    test(`09A | ${profile.id} frame lifecycle, old projects and invalidation`, async (t) => {
        const { rotaryConflict } = require('../src/app/machines/a350-rotary');
        const head = profile.id.split('-')[0];
        const app = workshop(head, true);
        const editor = app.state[head];
        const conflict = () => rotaryConflict(app.state, head);
        const frame = {
            schema: 1,
            profile,
            origin: 'center',
            diameter: 40,
            length: 60,
            direction: -1,
            zeroB: -17,
            zeroY: 7,
            height: 'surface',
            machineZero: null
        };
        addGeometry(app, head);
        t.notOk(app.useFrame(frame), 'profile not selected');
        t.ok(app.apply(profile));
        const legacy = app.read();
        t.notOk(conflict());
        for (const invalid of [{ length: 0 }, { diameter: 0 }, { direction: 0 }, { origin: 'bottom-center' },
            { zeroB: Infinity }, { zeroY: '' }, { machineZero: { x: 1 } }, { height: 'unknown' }]) {
            t.notOk(app.useFrame({ ...frame, ...invalid }));
        }
        t.ok(app.useFrame(frame));
        const saved = app.read();
        t.deepEqual(saved.machineInfo.rotaryFrame, frame);
        t.deepEqual(saved.models, legacy.models);
        t.deepEqual(saved.toolpaths, legacy.toolpaths);
        t.notOk(conflict());
        app.undo();
        t.notOk(app.read().machineInfo.rotaryFrame);
        app.redo();
        t.deepEqual(app.read().machineInfo.rotaryFrame, frame);
        t.ok(conflict(), 'history cannot confirm the physical mark');
        t.ok(app.useFrame(frame));
        editor.gcodeFile = 'previous.cnc';
        app.loseFrame();
        t.ok(conflict());
        t.equal(editor.gcodeFile, null);
        await app.reopen(saved);
        t.deepEqual(app.read().machineInfo.rotaryFrame, frame);
        t.ok(conflict(), 'reconfirm after reopening');
        t.ok(app.useFrame(frame));
        t.notOk(conflict());
        editor.materials.diameter = 42;
        t.ok(conflict());
        editor.materials.diameter = 40;
        t.ok(app.apply({ ...profile, revision: profile.revision + 1 }));
        t.ok(conflict(), 'mount changed');
        await app.reopen({ ...saved, machineInfo: { ...saved.machineInfo, rotaryFrame: { schema: 9 } } });
        t.ok(conflict(), 'invalid frame is not an implicit legacy project');
        await app.reopen(legacy);
        t.notOk(conflict(), 'legacy cylinder');
        t.notOk(app.read().machineInfo.rotaryFrame);
        t.end();
    });
}

import { test } from 'tape';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});

const {
    BASE_LAYER, drawingLayerOf, drawingToolsDisabled, editDrawingLayers, initialDrawingLayers, layerEditable,
    layerOnScreen, machiningObjects, readDrawingLayers, selectableLayerObjects, syncDrawingCanvas
} = require('../src/app/lib/drawing-layers');
const DrawingLayersOperation = require('../src/app/flux/operation-history/DrawingLayersOperation').default;
const VisibleOperation = require('../src/app/flux/operation-history/VisibleOperation2D').default;
const { beginGcodeTask, acceptGcodeResult } = require('../src/app/flux/editor/gcode-generation');
const { withProjectOpening } = require('../src/app/flux/project/opening');
const OperationHistory = require('../src/app/core/OperationHistory').default;
const CompoundOperation = require('../src/app/core/CompoundOperation').default;
const ToolPath = require('../src/app/toolpaths/ToolPath').default;

function drawing(headType = 'laser') {
    const stack = [];
    const parentNode = {
        appendChild(elem) {
            stack.splice(stack.indexOf(elem), 1);
            stack.push(elem);
        }
    };
    const models = ['logo', 'text', 'holes', 'edge'].map((modelID, index) => {
        const elem = {
            parentNode,
            toggleAttribute(key, value) { this[key] = value; },
            setAttribute(key, value) { this[key] = value; }
        };
        stack.push(elem);
        return {
            modelID,
            elem,
            visible: true,
            locked: false,
            meshObject: { visible: true },
            transformation: { positionX: index - 1, positionY: index * 2, positionZ: index * 0.02, scaleX: -1, scaleY: 0.5, width: 10, height: 5 },
            getTaskInfo() {
                return { modelID, headType, visible: this.visible, mode: 'vector', transformation: { ...this.transformation } };
            }
        };
    });
    const group = {
        models,
        getModels() { return this.models; },
        selectedModelArray: [],
        drawingLayers: initialDrawingLayers('Contour'),
        setDrawingLayers(state) {
            this.drawingLayers = state;
            syncDrawingCanvas(state, this.models);
        },
        setModelVisibility(objects, visible) {
            objects.forEach(model => { model.visible = visible; });
        },
        modelChanged() {},
        layerEditable(model) { return layerEditable(this.drawingLayers, model); }
    };
    models.forEach(model => { model.modelGroup = group; });
    const history = new OperationHistory();
    const svgActions = { clearSelection() { group.selectedModelArray = []; } };
    const change = action => {
        const from = group.drawingLayers;
        const to = editDrawingLayers(from, action, models, group.selectedModelArray);
        if (from !== to) {
            const op = new CompoundOperation();
            op.push(new DrawingLayersOperation({ modelGroup: group, svgActions, from, to }));
            op.redo();
            history.push(op);
        }
        return group.drawingLayers;
    };
    const path = config => new ToolPath({ headType, type: 'vector', modelGroup: group, ...config });
    return { models, group, stack, change, history, svgActions, path };
}

const modelIDs = models => models.map(model => model.modelID);
const roundTrip = data => JSON.parse(JSON.stringify(data));

test('drawing layers retain stable IDs, transforms, stacking and independent visibility on reopen', t => {
    const { models, group, stack, change, history, path } = drawing();
    const original = models.map(model => model.getTaskInfo());
    const toolpath = path({ id: 'laser', visibleModelIDs: modelIDs(models) });
    const before = toolpath.getSelectModelsAndToolPathInfo();
    change({ type: 'add', id: 'drill', name: 'Perçage' });
    change({ type: 'add', id: 'engrave', name: 'Gravure' });
    group.selectedModelArray = models.slice(0, 2);
    change({ type: 'assign', id: 'engrave' });
    t.deepEqual(group.drawingLayers.assignments, { logo: 'engrave', text: 'engrave' }, 'move two objects at once');
    history.undo();
    t.deepEqual(group.drawingLayers.assignments, {}, 'one undo restores both');
    history.redo();
    group.selectedModelArray = [models[2]];
    change({ type: 'assign', id: 'drill' });
    change({ type: 'color', id: 'engrave', color: '#131b72' });
    change({ type: 'order', id: 'engrave', direction: -1 });
    change({ type: 'visibility', id: 'drill' });
    change({ type: 'lock', id: BASE_LAYER });
    const isolated = change({ type: 'isolate', id: 'drill' });
    t.deepEqual(isolated.layers.map(layer => layer.id), ['base', 'engrave', 'drill'], 'drawing order');
    t.deepEqual(stack.map(elem => models.find(model => model.elem === elem).modelID), ['edge', 'logo', 'text', 'holes'], 'actual SVG stack');
    t.deepEqual(models.map(model => model.elem['data-drawing-hidden']), [true, true, false, true], 'solo shows even a previously hidden layer');
    t.deepEqual(modelIDs(selectableLayerObjects(isolated, models, 'drill')), ['holes'], 'select the isolated layer by ID');
    t.deepEqual(selectableLayerObjects(isolated, models, 'engrave'), [], 'no selection through isolation');
    const saved = roundTrip(readDrawingLayers(isolated, models, 'Base'));
    const reopened = readDrawingLayers(saved, roundTrip(original), 'Base');
    t.deepEqual(reopened, isolated, 'names, colors, assignments, order, locks, isolation and eyes persist');
    t.deepEqual(original.map(model => drawingLayerOf(reopened, model).name), ['Gravure', 'Gravure', 'Perçage', 'Contour']);
    const restored = change({ type: 'isolate', id: 'drill' });
    t.deepEqual(restored.layers.map(layer => layerOnScreen(restored, layer)), [true, true, false], 'isolation did not overwrite the eyes');
    t.deepEqual(models.map(model => model.getTaskInfo()), original, 'same model geometry, dimensions, order and flags');
    t.deepEqual(toolpath.getSelectModelsAndToolPathInfo(), before, 'identical laser task inputs in identical order');
    t.end();
});

['cnc', 'laser'].forEach(head => {
    test(`${head} legacy project keeps excluded objects and disabled paths out of machining`, t => {
        const { models, group, path, change, svgActions, history } = drawing(head);
        models[0].visible = false;
        models[1].locked = true;
        const paths = [
            path({ id: 'enabled', modelIDs: ['logo', 'text', 'holes'], visibleModelIDs: ['text', 'holes'] }),
            path({ id: 'disabled', visible: false, visibleModelIDs: ['edge'] })
        ];
        const operations = list => list.filter(item => item.visible).map(item => item.getState().visibleModelIDs);
        const old = operations(paths);
        t.deepEqual(old, [['text', 'holes']], 'legacy fabrication baseline');
        group.setDrawingLayers(readDrawingLayers(undefined, models, 'Base'));
        change({ type: 'visibility', id: BASE_LAYER });
        t.deepEqual(modelIDs(machiningObjects(models, paths)), ['text', 'holes'], 'all hidden active objects reported, including locked text');
        const reopened = paths.map(item => path(roundTrip(item.getState())));
        t.deepEqual(operations(reopened), old, 'same enabled paths after round trip');
        t.equal(reopened[1].visible, false, 'disabled path remains off');
        t.equal(models[0].visible, false, 'excluded object remains off');
        const output = { gcodeFile: 'old.nc', isChangedAfterGcodeGenerating: false };
        const eye = new CompoundOperation();
        eye.push(new VisibleOperation({
            target: models[2],
            visible: false,
            svgActions,
            updateOutput: patch => Object.assign(output, patch)
        }));
        beginGcodeTask(group, 'obsolete');
        eye.redo();
        history.push(eye);
        t.deepEqual(operations(reopened), [['text']], 'explicitly exclude a single hidden object');
        t.equal(output.gcodeFile, null, 'the previously exportable file is removed');
        t.equal(output.isChangedAfterGcodeGenerating, true, 'mark the output stale');
        t.equal(acceptGcodeResult(group, 'obsolete'), false, 'a late generation cannot reinstate the file');
        output.gcodeFile = 'after-exclusion.nc';
        history.undo();
        t.deepEqual(operations(reopened), old, 'undo restores only that eye');
        t.equal(output.gcodeFile, null, 'undo also invalidates a regenerated file');
        t.equal(models[2].elem['data-drawing-hidden'], true, 'layer stays hidden during undo');
        output.gcodeFile = 'after-undo.nc';
        history.redo();
        t.equal(output.gcodeFile, null, 'redo invalidates a regenerated file');
        beginGcodeTask(group, 'first');
        beginGcodeTask(group, 'current');
        t.equal(acceptGcodeResult(group, 'first'), false, 'reject a superseded result');
        t.equal(acceptGcodeResult(group, 'current'), true, 'allow a fresh generation');
        t.end();
    });
});

test('editing guards drop locked selections and reject invalid or stale changes', t => {
    const { group, models, change, history } = drawing();
    change({ type: 'add', id: 'other', name: 'Other' });
    group.selectedModelArray = models.slice(0, 2);
    const locked = change({ type: 'lock', id: BASE_LAYER });
    t.equal(group.selectedModelArray.length, 0, 'lock clears transform selection');
    t.deepEqual(selectableLayerObjects(locked, models, BASE_LAYER), [], 'no layer selection after locking');
    t.equal(group.layerEditable(models[0]), false, 'locked model is not selectable');
    t.equal(models[0].elem['data-drawing-locked'], true, 'pointer events disabled');
    t.equal(editDrawingLayers(locked, { type: 'assign', id: 'other' }, models, models), locked, 'no moving locked objects');
    history.undo();
    t.equal(group.layerEditable(models[0]), true, 'undo unlocks');
    group.selectedModelArray = models.slice(0, 2);
    history.redo();
    t.equal(group.selectedModelArray.length, 0, 'redo clears new selections too');
    t.equal(change({ type: 'add', id: 'other', name: 'Again' }), locked, 'reject duplicate ID');
    t.equal(change({ type: 'color', id: 'other', color: 'url(#bad)' }), locked, 'reject invalid color');
    t.equal(change({ type: 'rename', id: 'other', name: '  ' }), locked, 'reject blank names');
    t.equal(change({ type: 'order', id: 'other', direction: 1 }), locked, 'boundary reorder is a no-op');
    const renamed = change({ type: 'rename', id: 'other', name: '  Gravure  ' });
    t.equal(renamed.layers[1].name, 'Gravure', 'trim names');
    const removed = change({ type: 'remove', id: 'other' });
    t.equal(removed.layers.length, 1, 'empty additional layer can be removed');
    t.equal(change({ type: 'remove', id: BASE_LAYER }), removed, 'never delete the base');
    const malformed = {
        version: 1,
        layers: [null, { id: 'ok', color: 'bad' }, { id: 'ok' }],
        assignments: { logo: 'missing', holes: 'ok', deleted: 'ok' },
        isolated: 'missing'
    };
    const read = readDrawingLayers(malformed, models, 'Base');
    t.deepEqual(read.layers.map(layer => layer.id), ['base', 'ok']);
    t.deepEqual(read.assignments, { holes: 'ok' }, 'no deleted or orphan references on disk');
    t.equal(read.isolated, null, 'invalid isolation removed');
    t.end();
});

test('individual locks also protect range selection and assignment without excluding machining', t => {
    const { models, group, change, path } = drawing();
    const state = change({ type: 'add', id: 'target', name: 'Target' });
    models[1].locked = true;
    t.equal(group.layerEditable(models[1]), false, 'object row and canvas reject a locked model');
    const range = models.slice(0, 3).filter(model => group.layerEditable(model));
    t.deepEqual(modelIDs(range), ['logo', 'holes'], 'Shift selection omits the locked model');
    t.deepEqual(modelIDs(selectableLayerObjects(state, models, BASE_LAYER)), ['logo', 'holes', 'edge'], 'layer selection omits it too');
    group.selectedModelArray = models.slice(0, 2);
    t.equal(change({ type: 'assign', id: 'target' }), state, 'a stale mixed selection cannot move the locked object');
    const active = path({ visibleModelIDs: ['text'] });
    t.deepEqual(modelIDs(machiningObjects(models, [active])), ['text'], 'locking alone never disables fabrication');
    t.end();
});

test('file opening protects slow model recovery, including early exits and failures', async t => {
    const state = { project: { general: { opening: false } } };
    const getState = () => state;
    const dispatch = action => {
        if (typeof action === 'function') {
            return action(dispatch, getState);
        }
        Object.assign(state.project[action.headType], action.state);
        return action;
    };
    const { models, group, change, path } = drawing('cnc');
    const disabled = () => drawingToolsDisabled(state.project.general.opening, {});
    let finish;
    const slowModel = new Promise(resolve => { finish = resolve; });
    const recovery = withProjectOpening(async () => {
        await Promise.all([slowModel]);
        group.setDrawingLayers(readDrawingLayers(initialDrawingLayers('Restored'), models, 'Base'));
        return path({ id: 'cut', visibleModelIDs: ['edge'] }).getState().visibleModelIDs;
    }, false);
    const file = dispatch(withProjectOpening(async () => {
        const ids = await dispatch(recovery);
        t.ok(disabled(), 'nested recovery does not release the file lock prematurely');
        return ids;
    }));
    t.ok(disabled(), 'keep edits disabled during an outstanding STL import');
    t.equal(await dispatch(withProjectOpening(async () => true)), false, 'a concurrent file cannot displace the active recovery');
    if (!disabled()) {
        change({ type: 'rename', id: BASE_LAYER, name: 'Unexpected' });
    }
    t.equal(group.drawingLayers.layers[0].name, 'Contour', 'partial scene untouched');
    finish();
    t.deepEqual(await file, ['edge'], 'active path restored before file is marked open');
    t.equal(group.drawingLayers.layers[0].name, 'Restored', 'saved layers restored');
    t.notOk(disabled(), 'editing available after file recovery');
    await dispatch(withProjectOpening(async () => undefined));
    t.notOk(disabled(), 'early return releases the lock');
    try {
        await dispatch(withProjectOpening(async () => { throw new Error('bad file'); }));
        t.fail('expected a rejected import');
    } catch (error) {
        t.equal(error.message, 'bad file', 'the original error propagates');
    }
    t.notOk(disabled(), 'failed import releases the lock');
    t.end();
});

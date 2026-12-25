import { test } from 'tape';

require('./fixtures/ng/register-typescript');
const OperationHistory = require('../src/app/core/OperationHistory').default;
const CompoundOperation = require('../src/app/core/CompoundOperation').default;
const Add = require('../src/app/flux/operation-history/AddOperation2D').default;
const Move = require('../src/app/flux/operation-history/MoveOperation2D').default;
const Delete = require('../src/app/flux/operation-history/DeleteOperation2D').default;
const Visible = require('../src/app/flux/operation-history/VisibleOperation2D').default;
const { acceptGcodeResult, beginGcodeTask } = require('../src/app/flux/editor/gcode-generation');

test('03C | a large import is one reversible command including callbacks, rollback and branching', t => {
    const history = new OperationHistory();
    const calls = [];
    const step = (i) => {
        const command = new CompoundOperation('Plan');
        command.registerCallbackAll(null, () => calls.push(i), () => calls.push(-i));
        history.push(command);
    };
    history.beginGroup('Import');
    for (let i = 1; i <= 30; i++) step(i);
    history.finishGroup();
    t.equal(history.size(), 1);
    t.equal(history.get().label, 'Import');
    history.markSaved();
    history.undo();
    t.deepEqual(calls, Array.from({ length: 30 }, (_, i) => i - 30));
    t.ok(history.dirty);
    history.redo();
    t.deepEqual(calls.slice(30), Array.from({ length: 30 }, (_, i) => i + 1));
    t.notOk(history.dirty);
    history.undo();
    history.beginGroup('Import');
    step(31);
    history.finishGroup(true);
    t.equal(calls[calls.length - 1], -31, 'rolled back');
    t.ok(history.canRedo, 'cancel leaves redo branch alone');
    step(32);
    t.equal(history.savedPosition, -1, 'same position, different edit');
    t.ok(history.dirty && !history.canRedo);
    history.markSaved();
    for (let i = 1; i <= 20; i++) step(i);
    t.equal(history.savedPosition, 0, 'oldest reachable state after trimming');
    step(21);
    t.equal(history.savedPosition, -1);
    history.clear();
    t.notOk(history.canRedo || history.canUndo || history.dirty);
    t.end();
});

test('03C | create, drag ten objects, duplicate, delete, reactivate and compare both ends', t => {
    const history = new OperationHistory();
    const noop = () => {};
    const group = {
        models: [],
        selectedModelArray: [],
        drawingLayers: { layers: [{}] },
        getSelectedModelArray() { return this.selectedModelArray; },
        object: { add: noop },
        onModelUpdate: noop,
        modelChanged: noop,
        syncDrawingCanvas: noop,
        updateModelNameMap: noop,
        setModelVisibility: ([model], visible) => { model.visible = visible; },
        removeModel(model) { this.models = this.models.filter(item => item !== model); }
    };
    const toolPathGroup = {
        toolPaths: [],
        checkoutToolPathStatus: noop,
        _updated: noop,
        snapshotPlan() { return this.toolPaths.slice(); },
        restorePlan(plan) { this.toolPaths = plan.slice(); }
    };
    const svgActions = {
        svgContentGroup: { deleteElement: noop },
        orderElements: elements => t.deepEqual(elements, group.models.map(model => model.elem), 'canvas order follows model order'),
        clearSelection: () => { group.selectedModelArray = []; },
        moveElementsImmediately: ([elem], { newX, newY }) => {
            group.models.find(m => m.elem === elem).position = [newX, -newY];
        }
    };
    const add = id => new Add({
        target: {
            modelID: id,
            modelGroup: group,
            elem: { setAttribute: noop },
            meshObject: { addEventListener: noop },
            setParent: noop,
            setPreSelection: noop,
            visible: id !== 'copy',
            position: [1, 1]
        },
        toolPathGroup,
        svgActions
    });
    function apply(label, ...ops) {
        const command = new CompoundOperation(label);
        command.push(...ops);
        command.redo();
        history.push(command);
    }
    const snapshot = () => JSON.stringify(group.models.map(m => [m.modelID, m.position, m.visible]));
    const empty = snapshot();
    apply('Import', ...Array.from({ length: 10 }, (_, i) => add(`p${i}`)));
    const original = snapshot();
    apply('Move', ...group.models.map((target, i) => new Move({
        svgActions,
        target,
        machine: { size: { x: 0, y: 0 } },
        from: { positionX: 1, positionY: 1 },
        to: { positionX: i, positionY: 30 }
    })));
    history.undo();
    t.equal(snapshot(), original, 'one undo restores all ten original positions');
    history.redo();
    apply('Duplicate', add('copy'));
    const beforeDelete = snapshot();
    group.selectedModelArray = [group.models[7], group.models[2]];
    toolPathGroup.toolPaths = [{ modelIDs: ['p0', 'p2'], modelMap: new Map() }];
    apply('Delete', new Delete({ modelGroup: group, toolPathGroup, svgActions }));
    t.deepEqual(toolPathGroup.toolPaths[0].modelIDs, ['p0', 'p2'], 'partial operation retains its missing reference');
    history.undo();
    t.equal(snapshot(), beforeDelete, 'original order independent of selection order');
    history.redo();
    const copy = group.models.find(m => m.modelID === 'copy');
    apply('Visibility', new Visible({ target: copy, svgActions, visible: true, updateOutput: noop }));
    const end = snapshot();
    const navigation = history.navigation;
    beginGcodeTask(group, 'obsolete');
    while (history.canUndo) history.undo();
    t.equal(snapshot(), empty);
    while (history.canRedo) history.redo();
    t.equal(snapshot(), end, 'identifiers, order, coordinates and visibility restored');
    t.notEqual(navigation, history.navigation);
    t.notOk(acceptGcodeResult(group, 'obsolete'));
    t.end();
});

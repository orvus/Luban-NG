import fs from 'fs';
import Module from 'module';
import os from 'os';
import path from 'path';
import { test } from 'tape';
import RotaryPath from '../src/server/lib/ToolPath/XToBToolPath';

require('./fixtures/ng/register-typescript');

// Isolate the browser-only ThreeModel imports and worker IPC, leaving the real
// operation group, drawing data, history, motion commands and exporter intact.
function isolated(request, doubles) {
    const file = require.resolve(request);
    const unit = new Module(file, module);
    const original = unit.require.bind(unit);
    unit.require = id => (Object.prototype.hasOwnProperty.call(doubles, id) ? doubles[id] : original(id));
    unit.load(file);
    return unit.exports;
}

const ToolPathGroup = isolated('../src/app/toolpaths/ToolPathGroup', {
    '../models/ThreeModel': class {},
    '../models/ModelInfoUtils': {},
    '../lib/renderer/ViewPathRenderer': {},
    '../lib/renderer/SolidSimRenderer': {}
}).default;
const OperationPlanChange = require('../src/app/flux/operation-history/OperationPlanChange').default;
const OperationHistory = require('../src/app/core/OperationHistory').default;
const CompoundOperation = require('../src/app/core/CompoundOperation').default;
const { editDrawingLayers, initialDrawingLayers, readDrawingLayers } = require('../src/app/lib/drawing-layers');
const { SnapmakerA350Machine } = require('../src/app/machines');
const { highPower10WLaserToolHead, highPower200WCNCToolHead } = require('../src/app/machines/snapmaker-2-toolheads');

const roundTrip = data => JSON.parse(JSON.stringify(data));
const options = { materials: { isRotate: false } };
function job(headType = 'cnc') {
    const models = ['edge', 'logo'].map(modelID => ({
        modelID,
        visible: true,
        x: 1,
        updateIsToolPathSelect() {},
        getTaskInfo() {
            return {
                modelID,
                headType,
                visible: this.visible,
                mode: 'vector',
                transformation: { positionX: this.x, positionY: 0, width: 10, height: 5 }
            };
        }
    }));
    const group = new ToolPathGroup({
        models,
        getModels() { return this.models; },
        getModel(id) { return this.models.find(model => model.modelID === id); }
    }, headType);
    const add = (id, modelIDs = ['edge'], dependsOn = []) => group.saveToolPath({
        id,
        name: id,
        baseName: 'edge.svg',
        type: 'vector',
        headType,
        modelIDs,
        dependsOn,
        gcodeConfig: { targetDepth: 2, workSpeed: 200, jogSpeed: 500, fixedPowerEnabled: true, fixedPower: 10 },
        toolParams: { preset: { size: 2 } }
    }, options, false);
    const history = new OperationHistory();
    const edit = fn => {
        const before = group.snapshotPlan();
        fn();
        const compound = new CompoundOperation();
        compound.push(new OperationPlanChange(group, before, () => {}));
        history.push(compound);
    };
    return { models, group, add, history, edit };
}

function cache(group) {
    group.checkoutToolPathStatus();
    group.toolPaths.forEach(operation => {
        const task = operation.getGenerateToolPathTask();
        if (!task) {
            return;
        }
        task.data.forEach(({ modelID }) => {
            const item = operation.modelMap.get(modelID);
            item.status = 'success';
            item.toolPathFile = `${operation.id}.json`;
        });
        operation.onGenerateToolpathFinail();
    });
}

test('03B | one contour, independent depths and nested parameters, reversible edits', t => {
    const { add, group, history, edit } = job();
    const rough = add('rough');
    let copy;
    edit(() => { copy = group.duplicateOperation(rough.id, 'copy', options); });
    t.notEqual(copy.id, rough.id, 'new stable identifier');
    t.deepEqual(copy.getState().modelIDs, rough.getState().modelIDs, 'same drawing IDs');
    copy.toolParams.preset.size = 3;
    t.equal(rough.toolParams.preset.size, 2, 'independent nested settings');
    edit(() => group.updateToolPath(copy.id, { name: 'finish', gcodeConfig: { targetDepth: 0.4 } }, options));
    t.equal(rough.gcodeConfig.targetDepth, 2);
    t.equal(copy.gcodeConfig.targetDepth, 0.4);
    t.equal(group.getCommitGenerateViewPathInfos(options).length, 2, 'preview retains both passes');
    history.undo();
    t.equal(copy.gcodeConfig.targetDepth, 2);
    history.undo();
    t.equal(group.toolPaths.length, 1, 'one undo removes the copy');
    history.redo();
    history.redo();
    t.equal(group.getToolPaths()[1].name, 'finish');
    edit(() => group.toolPathToUp(copy.id));
    cache(group);
    t.deepEqual(group.getCommitGenerateGcodeInfos().map(item => item.name), ['finish', 'rough']);
    history.undo();
    t.deepEqual(group.getCommitGenerateGcodeInfos().map(item => item.name), ['rough', 'finish'], 'reorder reuses valid calculations');
    edit(() => group.deleteToolPath(rough.id));
    history.undo();
    t.deepEqual(group.getToolPaths().map(item => item.name), ['rough', 'finish'], 'restores deleted step in place');
    t.end();
});

test('03B | disabled, deleted, contradictory and empty operations cannot generate', t => {
    const { add, group } = job();
    add('a');
    add('b', ['edge'], ['a']);
    const reasons = () => group.getOperationIssues().filter(issue => issue.blocking).map(issue => issue.reason);
    group.toolPathToUp('b');
    t.deepEqual(reasons(), ['order']);
    cache(group);
    t.equal(group.getCommitGenerateGcodeInfos(), null);
    group.updateToolPath('a', { dependsOn: ['b'] }, options);
    t.deepEqual(reasons(), ['order'], 'cycle is blocked');
    group.updateToolPath('a', { visible: false }, options);
    t.deepEqual(reasons(), ['disabled']);
    t.equal(group.getCommitGenerateSolidSimulationInfos(), null);
    t.deepEqual(group.getCommitGenerateViewPathInfos(options), []);
    group.deleteToolPath('a');
    t.deepEqual(reasons(), ['missing']);
    group.updateToolPath('b', { dependsOn: [] }, options);
    add('empty', []);
    add('bad', ['edge', 'lost']);
    t.deepEqual(reasons(), ['empty', 'deleted']);
    t.equal(group.getCommitGenerateGcodeInfos(), null);
    t.end();
});

test('03B | revisions invalidate dependent calculations and reject late results', t => {
    const { add, group, models } = job();
    const a = add('a');
    add('b', ['logo'], ['a']);
    add('c', ['logo'], ['b']);
    add('d', ['logo']);
    const files = () => group.getToolPaths().map(item => item.toolPathFiles[0]);
    cache(group);
    group.updateToolPath('a', { gcodeConfig: { targetDepth: 1 } }, options);
    t.deepEqual(files(), [null, null, null, 'd.json'], 'only changed operation and transitive dependants');
    const obsolete = a.getGenerateToolPathTask();
    models[0].x += 1;
    t.notOk(group.getPendingToolPath(obsolete.taskId), 'late geometry result rejected');
    const newer = a.getGenerateToolPathTask();
    t.equal(group.getPendingToolPath(newer.taskId), a);
    group.updateToolPath('a', { visible: false }, options);
    t.notOk(group.getPendingToolPath(newer.taskId), 'late disabled result rejected');
    t.equal(a.getGenerateToolPathTask(), null);
    group.updateToolPath('a', { visible: true }, options);
    cache(group);
    models[0].x += 1;
    group.checkoutToolPathStatus();
    t.deepEqual(files(), [null, null, null, 'd.json'], 'a drawing edit invalidates its downstream passes');
    cache(group);
    group.updateToolPath('a', { visible: false }, options);
    t.deepEqual(files(), [null, null, null, 'd.json'], 'deactivation purges old filenames');
    t.end();
});

test('03B | legacy objects, malformed links and erased objects are explicit', t => {
    const { group, models } = job('laser');
    const source = {
        id: 'legacy',
        headType: 'laser',
        type: 'vector',
        visibleModelIDs: ['edge', 'logo'],
        gcodeConfig: { fixedPower: 10 }
    };
    const original = roundTrip(source);
    const first = group.saveToolPath(source, options, false);
    t.deepEqual(first.getState().dependsOn, [], 'old project has no prerequisites');
    t.deepEqual(first.getState().modelIDs, ['edge', 'logo']);
    t.deepEqual(source, original, 'import leaves source untouched');
    cache(group);
    const before = first.getSelectModelsAndToolPathInfo().map(info => info.transformation);
    const reopened = job('laser').group.saveToolPath(roundTrip(first.getState()), options, false);
    t.deepEqual(reopened.getSelectModelsAndToolPathInfo().map(info => info.transformation), before, '10 × 5 mm geometry preserved');
    models.pop();
    first.modelMap.delete('logo');
    t.deepEqual(group.getOperationIssues().map(issue => issue.reason), ['deleted']);
    t.equal(group.getCommitGenerateGcodeInfos(), null);
    group.updateToolPath('legacy', { modelIDs: ['edge'] }, options);
    t.deepEqual(group.getOperationIssues(), [], 'explicit unlink removes the warning');
    group.saveToolPath({ ...source, id: 'broken', dependsOn: [null] }, options, false);
    t.ok(group.getOperationIssues().some(issue => issue.reason === 'missing' && issue.blocking), 'corrupt prerequisite cannot be skipped');
    t.end();
});

async function checkExport(t, headType) {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'luban-03b-'));
    const previous = process.env.Tmpdir;
    try {
        const { add, group, models } = job(headType);
        add('start');
        add('excluded');
        add('end');
        cache(group);
        group.updateToolPath('excluded', { visible: false }, options);
        group.toolPathToTop('end');
        group.updateToolPath('start', { dependsOn: ['end'] }, options);
        let layers = initialDrawingLayers('Outline');
        layers = editDrawingLayers(layers, { type: 'add', id: 'moved', name: 'Moved' }, models, []);
        layers = editDrawingLayers(layers, { type: 'assign', id: 'moved' }, models, [models[0]]);
        layers = editDrawingLayers(layers, { type: 'order', id: 'moved', direction: -1 }, models, []);
        const saved = roundTrip({ drawingLayers: layers, toolpaths: group.getToolPaths() });
        const reopened = job(headType);
        t.deepEqual(readDrawingLayers(saved.drawingLayers, reopened.models, 'Outline'), layers);
        saved.toolpaths.forEach(item => reopened.group.saveToolPath(item, options, false));
        cache(reopened.group);
        const toolPaths = reopened.group.getCommitGenerateGcodeInfos();
        t.deepEqual(toolPaths.map(item => item.id), ['end', 'start']);
        t.deepEqual(toolPaths[1].dependsOn, ['end']);
        t.deepEqual(toolPaths[1].modelIDs, ['edge'], 'layer moves keep original drawing links');
        process.env.Tmpdir = directory;
        const generate = isolated('../src/server/services/task-manager/workers/generateGcode', {
            '../utils/sendMessage': message => message
        }).default;
        Object.entries({ start: 5, end: 8, excluded: 13 }).forEach(([id, x]) => {
            const motion = new RotaryPath({ isRotate: false, diameter: 0 });
            motion.setCommand({ G: 90 });
            motion.move0XY(0, 0, 500);
            motion.spindleOn({ P: 10 });
            motion.move1XY(x, 0, 200);
            motion.spindleOff();
            fs.writeFileSync(path.join(directory, `${id}.json`), JSON.stringify({
                data: motion.commands,
                boundingBox: motion.boundingBox,
                estimatedTime: motion.estimatedTime,
                positionX: 0,
                positionY: 0,
                rotationB: 0,
                diameter: 0,
                isRotate: false
            }));
        });
        const result = await generate({
            toolPaths,
            size: { x: 40, y: 20 },
            origin: 'bottom-left',
            series: SnapmakerA350Machine.identifier,
            toolHead: (headType === 'laser' ? highPower10WLaserToolHead : highPower200WCNCToolHead).identifier
        });
        t.equal(result.status, 'complete', 'local file generated');
        const text = fs.readFileSync(result.value.filePath, 'utf8');
        t.deepEqual(text.match(/^G1 X[\d.]+/gm), ['G1 X8.00', 'G1 X5.00'], 'only active cuts in display order');
        t.notOk(text.includes('X13.'), 'no command from the disabled file, even if it still exists');
    } catch (error) {
        t.error(error);
    } finally {
        if (previous === undefined) {
            delete process.env.Tmpdir;
        } else {
            process.env.Tmpdir = previous;
        }
        fs.rmSync(directory, { recursive: true, force: true, maxRetries: 3 });
        t.end();
    }
}

['laser', 'cnc'].forEach(headType => {
    test(`03B | ${headType} A350 export follows active order after moving a layer and reopening`, t => checkExport(t, headType));
});

test('05B | changing a mounted cutter survives history and reopening without stale results', t => {
    const { mountCutter } = require('../src/shared/lib/cncCutter');
    const { group, add, history, edit } = job();
    const pathA = add('cut');
    const cutter = {
        id: 'a',
        revision: 1,
        reference: 'F02',
        kind: 'flat',
        diameter: 2,
        tip: 2,
        angle: 180,
        teeth: 2,
        shank: 3,
        flute: 8,
        length: 45,
        stickout: 12,
        holder: 'A',
        bore: 3,
        height: 12,
        outside: 16,
        machine: 'A350',
        module: '200W',
        manufacturer: ''
    };
    cache(group);
    const toolParams = mountCutter(pathA.toolParams, cutter);
    edit(() => group.saveToolPath({ ...pathA.getState(), toolParams }, options, false));
    t.equal(group.getCommitGenerateGcodeInfos(), null, 'old toolpath invalidated');
    history.undo();
    t.equal(group.getToolPath('cut').toolParams.cutter, undefined);
    history.redo();
    const next = job();
    const saved = roundTrip(group.getToolPath('cut'));
    next.group.saveToolPath(saved, options, false);
    cache(next.group);
    t.deepEqual(next.group.getCommitGenerateSolidSimulationInfos().toolPathFiles[0].toolParams.cutter, cutter);
    t.deepEqual(next.group.getCommitGenerateGcodeInfos()[0].toolParams.cutter, cutter);
    t.end();
});

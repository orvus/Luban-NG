import Module from 'module';
import { test } from 'tape';
import profiles from './fixtures/ng/profiles.json';

require('./fixtures/ng/register-typescript');

// Run the editor action and its pending-task guard without an actual socket.
function editorActions(state, tasks, warnings) {
    const filename = require.resolve('../src/app/flux/editor/actions-process');
    const unit = new Module(filename, module);
    const original = unit.require.bind(unit);
    const doubles = {
        uuid: { v4: () => String(tasks.length + 1) },
        '../../communication/socket-communication': { controller: { commitGcodeTask: task => tasks.push(task) } },
        '../../ui/components/Toast': { toast: message => warnings.push(message) },
        '../../ui/views/toasts/SceneToast': { makeSceneToast: (level, text) => text },
        '../../lib/i18n': { _: text => text },
        '../../constants': { HEAD_CNC: 'cnc' },
        '../../constants/coordinate': { OriginType: { CNCLockingBlock: 1 } },
        '../../lib/manager/ProgressManager': { STEP_STAGE: { CNC_LASER_GENERATING_GCODE: 1 } },
        '../../machines': { SnapmakerRayMachine: { identifier: 'Ray' } },
        './actions-base': { baseActions: { updateState: (head, patch) => Object.assign(state[head], patch), render: () => null } }
    };
    const real = ['../../machines/a350-rotary', '../../lib/material-operations', './gcode-generation'];
    unit.require = id => (real.includes(id) ? original(id) : doubles[id] || {});
    unit.load(filename);
    return unit.exports.processActions;
}

for (const profile of profiles.filter(item => item.mode === 'rotary')) {
    test(`09A | ${profile.id} generation applies one frame and rejects a late job after zero loss`, async (t) => {
        const head = profile.id.split('-')[0];
        const frame = {
            schema: 1,
            profile,
            origin: 'center',
            diameter: 40,
            length: 60,
            direction: -1,
            zeroB: 12.5,
            zeroY: 2.5,
            height: 'axis',
            machineZero: null
        };
        const editor = {
            materials: { isRotate: true, diameter: 40, length: 60 },
            coordinateMode: { value: 'center' },
            origin: { type: 0 },
            progressStatesManager: { updateProgress: () => 0.1 },
            modelGroup: {},
            toolPathGroup: { getToolPaths: () => [{}], getCommitGenerateGcodeInfos: () => [{ headType: head }] }
        };
        const state = {
            machine: {
                series: profile.machineIdentifier,
                toolHead: { [`${head}Toolhead`]: profile.toolHead },
                activeMachine: { identifier: profile.machineIdentifier }
            },
            workspace: {},
            project: { [head]: { hardwareProfile: profile, rotaryFrame: frame } },
            [head]: editor
        };
        const dispatch = action => (typeof action === 'function' ? action(dispatch, () => state) : action);
        const tasks = [];
        const warnings = [];
        const actions = editorActions(state, tasks, warnings);
        dispatch(actions.commitGenerateGcode(head));
        t.deepEqual(tasks[0].data.rotaryFrame, frame);
        t.equal(tasks[0].data.toolPaths[0].rotaryFrame, undefined);
        state.project[head].rotaryLost = true;
        dispatch(actions.commitGenerateGcode(head));
        t.equal(tasks.length, 1);
        t.equal(warnings.length, 1);
        await dispatch(actions.onGenerateGcode(head, { taskId: tasks[0].taskId }));
        t.equal(editor.gcodeFile, null);
        t.equal(editor.isGcodeGenerating, false);
        editor.materials.isRotate = false;
        dispatch(actions.commitGenerateGcode(head));
        t.equal(tasks[1].data.rotaryFrame, undefined, 'flat files have no rotary metadata');
        t.end();
    });
}

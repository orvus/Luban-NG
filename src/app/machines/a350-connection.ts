import { readProfile, HardwareProfile } from './a350-profile';
import { machine } from './snapmaker-a350';

type Source = 'serial' | 'wifi';

export interface Observation {
    id: string;
    source: Source;
    ready?: boolean;
    series?: string;
    firmware?: string;
    headType?: string;
    toolHead?: string;
    moduleHead?: string;
    rotary?: boolean;
    bracing?: boolean;
    quickSwap?: boolean;
}

function reported(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim() && !/^(?:unknown|undefined)$/i.test(value.trim()) ? value.trim() : undefined;
}

// Never use editor defaults or the UI's configured machine as evidence.
// Ignore late responses. A module which does not reply is not necessarily absent.
export function observe(current: Observation, packet, heads: Record<string, string>, ready = false): Observation {
    if (!current || current.id !== packet.connectionId) return current;
    const state = packet.state ?? {};
    const next = { ...current };
    if (ready) next.ready = true;
    const firmware = reported(state.firmwareVersion) || (current.source === 'wifi' && reported(state.version));
    if (firmware) next.firmware = firmware;
    if (reported(state.series) && state.series !== 'SM2') next.series = state.series;
    // The legacy HTTP adapter falls back to printing when the head is unknown.
    if (reported(state.headType) && (current.source !== 'wifi' || reported(state.toolHead))) {
        if (state.headType !== next.headType) delete next.toolHead;
        next.headType = state.headType;
    }
    if (reported(state.toolHead)) next.toolHead = state.toolHead;
    if (state.pos?.isFourAxis === true || state.moduleStatusList?.rotaryModule === true) next.rotary = true;
    if (Array.isArray(packet.moduleList)) {
        for (const item of packet.moduleList) {
            if (!item || (item.status !== true && item.status !== 1)) continue;
            const id = Number(item.moduleId);
            if (id === 519) next.quickSwap = true;
            if (id === 522) next.bracing = true;
            if (id === 6) next.rotary = true;
            if (heads[id]) next.moduleHead = heads[id];
        }
    }
    return JSON.stringify(current) === JSON.stringify(next) ? current : next;
}

type FileSetup = {
    type?: string;
    name?: string;
    renderGcodeFileName?: string;
    // eslint-disable-next-line camelcase
    tool_head?: string;
    // eslint-disable-next-line camelcase
    is_rotate?: boolean;
    setup?: { series: string; profile: HardwareProfile };
};

type Conflict = { field: string; expected: string; actual: string };

export function compareSetup(file: FileSetup, profile: HardwareProfile, observed: Observation): Conflict[] {
    const conflicts: Conflict[] = [];
    const compare = (field: string, expected: string, actual: string) => {
        if (reported(expected) && reported(actual) && expected !== actual) {
            if (!conflicts.some(c => c.field === field && c.expected === expected && c.actual === actual)) {
                conflicts.push({ field, expected, actual });
            }
        }
    };
    const canonical = series => (['A350', 'SM2-L', 'A350T', 'F350'].includes(series) ? machine.identifier : series);
    const original = readProfile(file?.setup?.profile);
    if (file?.setup) {
        const revision = p => (p ? `${p.name} · ${p.id} v${p.revision}` : '—');
        compare('profile', revision(original), revision(profile));
        compare('machine', canonical(file.setup.series), canonical(observed?.series));
    }
    const head = file?.tool_head || profile?.toolHead;
    if (!head || !observed?.toolHead || head === observed?.toolHead) compare('head', file?.type, observed?.headType);
    compare('head', head, observed?.toolHead);
    compare('head', head, observed?.moduleHead);
    compare('head', profile?.toolHead, head);
    let mode = null;
    if (typeof file?.is_rotate === 'boolean') mode = file.is_rotate ? 'rotary' : 'flat';
    compare('mode', profile?.mode, mode);
    if (observed?.rotary) compare('mode', mode || profile?.mode, 'rotary');
    if (profile) {
        compare('machine', profile.machineIdentifier, canonical(observed?.series));
        if (['A350T', 'F350'].includes(observed?.series)) compare('machine', profile.variant, observed.series);
        if (profile.platform !== 'custom') compare('platform', file?.type, profile.platform);
        if (observed?.quickSwap) compare('quickSwap', profile.quickSwap, 'present');
        if (observed?.bracing) compare('bracing', profile.bracing, 'present');
    }
    return conflicts;
}

type Job = {
    observedSetup: Observation;
    gcodeFile: FileSetup;
    profile: HardwareProfile;
    isConnected: boolean;
    toolHead: string;
    headType: string;
    workflowStatus: string;
    isRotate: boolean;
};

// A dialog issues a single-use decision. An intervening connection, file or
// project change invalidates it even if the labels happen to match again.
export function prepareRun(job: Job) {
    const { observedSetup, gcodeFile, profile } = job;
    const conflicts = compareSetup(gcodeFile, profile, observedSetup);
    if (gcodeFile?.type && job.headType && gcodeFile.type !== job.headType && job.headType !== observedSetup?.headType) {
        conflicts.push({ field: 'head', expected: gcodeFile.type, actual: job.headType });
    }
    const available = !!(job.isConnected && observedSetup?.ready && gcodeFile && !conflicts.length);
    let used = false;
    const valid = (current: Job) => available && !used && current.isConnected
        && current.observedSetup === observedSetup && current.gcodeFile === gcodeFile && current.profile === profile
        && job.workflowStatus === current.workflowStatus && job.isRotate === current.isRotate
        && job.toolHead === current.toolHead && job.headType === current.headType;
    const confirm = (current: Job, send: (id: string) => void) => {
        const accepted = valid(current);
        used = true;
        if (!accepted) return false;
        send(observedSetup.id);
        return true;
    };
    return { available, conflicts, valid, confirm };
}

export function selectedJob(state) {
    const { observedSetup, gcodeFile, isConnected, isRotate, headType, toolHead, workflowStatus } = state.workspace;
    const type = gcodeFile?.type || headType;
    const profile = gcodeFile?.setup ? state.project[type]?.hardwareProfile ?? null : null;
    const scoped = [gcodeFile?.setup?.series, observedSetup?.series, state.machine.series]
        .some(value => [machine.identifier, 'A350', 'A350T', 'F350', 'SM2-L'].includes(value));
    const required = scoped && [type, headType].some(value => value === 'cnc' || value === 'laser');
    return { required, observedSetup, profile, gcodeFile, isConnected, isRotate, headType, toolHead, workflowStatus };
}

import { isEqual } from 'lodash';
import { currentMount, matchesMount, readProfile } from './a350-profile';
import type { HardwareProfile, Workshop } from './a350-profile';
import { projectReach } from './a350-reach';

export type RotaryFrame = {
    schema: 1;
    profile: HardwareProfile;
    origin: string;
    diameter: number;
    length: number;
    direction: 1 | -1;
    zeroY: number;
    zeroB: number;
    height: 'axis' | 'surface';
    machineZero: { x: number; y: number; z: number } | null;
};

export type RotaryState = {
    rotaryFrame: RotaryFrame | null;
    rotaryLost: boolean;
};

// Native G-code has two fractional digits. Keep hundredths representable
// and reject numbers that would serialize in exponential notation.
const representable = (n: number) => Number.isFinite(n) && Number.isSafeInteger(Math.round(n * 100));

export function readRotaryFrame(value): RotaryFrame | null {
    if (value?.schema !== 1) return null;
    const profile = readProfile(value.profile);
    const { origin, diameter, length, direction, zeroY, zeroB, height, machineZero } = value;
    if (profile?.mode !== 'rotary' || typeof origin !== 'string' || !origin
        || ![diameter, length, zeroY, zeroB].every(representable) || diameter <= 0 || length <= 0
        || !Number.isFinite(360 / (Math.PI * diameter))
        || ![1, -1].includes(direction) || !['axis', 'surface'].includes(height)
        || (machineZero !== null && ![machineZero?.x, machineZero?.y, machineZero?.z].every(representable))) return null;
    return {
        schema: 1,
        profile,
        origin,
        diameter,
        length,
        direction,
        zeroY,
        zeroB,
        height,
        machineZero: machineZero && { x: machineZero.x, y: machineZero.y, z: machineZero.z }
    };
}

export function recoverRotary(machineInfo): RotaryState {
    const raw = machineInfo?.rotaryFrame;
    // A project stores a declaration, never the current physical zero.
    // Missing data in a legacy project differs from a damaged declaration.
    return { rotaryFrame: readRotaryFrame(raw), rotaryLost: raw !== undefined };
}

export function matchesRotaryFrame(state, headType: Workshop, frame: RotaryFrame): boolean {
    const { machine, project, [headType]: editor } = state;
    const { materials, coordinateMode } = editor;
    const mount = currentMount(machine, headType, materials?.isRotate);
    return !!frame && matchesMount(frame.profile, mount)
        && isEqual(project[headType].hardwareProfile, frame.profile)
        && frame.diameter === materials.diameter && frame.length === materials.length
        && frame.origin === coordinateMode?.value
        && !projectReach(machine, headType, frame.profile, materials)?.conflict;
}

export function rotaryConflict(state, headType: Workshop): boolean {
    if (!state[headType].materials?.isRotate) return false;
    const { rotaryFrame, rotaryLost } = state.project?.[headType] || {};
    return !!rotaryLost || (!!rotaryFrame && !matchesRotaryFrame(state, headType, rotaryFrame));
}

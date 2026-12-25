import { machine } from './snapmaker-a350';
import { bracingKitModule, quickSwapKitModule } from './snapmaker-2-modules';
import { LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2, LEVEL_TWO_POWER_LASER_FOR_SM2 } from './snapmaker-2-toolheads';

export const PROFILE_STORE_KEY = 'a350HardwareProfiles';
export const PROFILE_NAME_LENGTH = 60;
export const VARIANTS = ['unknown', 'A350', 'A350T', 'F350'] as const;
export const PLATFORMS = ['unknown', 'cnc', 'laser', 'custom'] as const;
export const PRESENCE = ['unknown', 'present', 'absent'] as const;

const toolHeads = {
    cnc: LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2,
    laser: LEVEL_TWO_POWER_LASER_FOR_SM2,
} as const;

// Revision of the source data. Review this pin when changing the A350 catalogue.
const CATALOGUE_VERSION = '7e242269c21925f5e12474315a2ef416c8839a1d';

export type Workshop = keyof typeof toolHeads;
export type Mount = {
    toolHead: typeof toolHeads[Workshop];
    mode: 'flat' | 'rotary';
};
type Presence = typeof PRESENCE[number];

export type ProfileSettings = {
    name: string;
    variant: typeof VARIANTS[number];
    platform: typeof PLATFORMS[number];
    quickSwap: Presence;
    bracing: Presence;
};

export type HardwareProfile = Mount & ProfileSettings & {
    schema: 1;
    id: string;
    revision: number;
    machineIdentifier: string;
    catalogueVersion: string;
};

const isFamily = (series: string) => [machine.identifier, 'A350', 'SM2-L', 'A350T', 'F350'].includes(series);

export function currentMount(machineState, headType: Workshop, isRotate: boolean): Mount | null {
    if (!isFamily(machineState?.series) || typeof isRotate !== 'boolean'
        || machineState?.toolHead?.[`${headType}Toolhead`] !== toolHeads[headType]) {
        return null;
    }
    return { toolHead: toolHeads[headType], mode: isRotate ? 'rotary' : 'flat' };
}

export function matchesMount(profile: HardwareProfile, mount: Mount | null): boolean {
    return !!mount && profile.toolHead === mount.toolHead && profile.mode === mount.mode;
}

export function profileSettings(profile?: HardwareProfile): ProfileSettings {
    return {
        name: profile?.name ?? '',
        variant: profile?.variant ?? 'unknown',
        platform: profile?.platform ?? 'unknown',
        quickSwap: profile?.quickSwap ?? 'unknown',
        bracing: profile?.bracing ?? 'unknown'
    };
}

export function isIncomplete(profile: HardwareProfile): boolean {
    return profile.variant === 'unknown' || profile.platform === 'unknown'
        || profile.quickSwap === 'unknown' || profile.bracing === 'unknown'
        || profile.catalogueVersion !== CATALOGUE_VERSION;
}

export function readProfile(value): HardwareProfile | null {
    if (value?.schema !== 1 || value.machineIdentifier !== machine.identifier
        || typeof value.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(value.id)
        || !Number.isSafeInteger(value.revision) || value.revision < 1
        || typeof value.name !== 'string' || !value.name.trim() || value.name.length > PROFILE_NAME_LENGTH
        || typeof value.catalogueVersion !== 'string' || !/^[0-9a-f]{40}$/.test(value.catalogueVersion)
        || !Object.values(toolHeads).includes(value.toolHead) || !['flat', 'rotary'].includes(value.mode)
        || !VARIANTS.includes(value.variant) || !PLATFORMS.includes(value.platform)
        || !PRESENCE.includes(value.quickSwap) || !PRESENCE.includes(value.bracing)) {
        return null;
    }
    // Project files can only declare a setup. Never import capabilities or a connection state.
    const { id, revision, toolHead, mode, catalogueVersion } = value;
    return {
        schema: 1,
        machineIdentifier: machine.identifier,
        id,
        revision,
        catalogueVersion,
        toolHead,
        mode,
        ...profileSettings(value)
    };
}

export function readLibrary(value: unknown): HardwareProfile[] {
    return Array.isArray(value) ? value.map(readProfile).filter(Boolean) : [];
}

export function reviseProfile(mount: Mount, settings: ProfileSettings, id: string, previous?: HardwareProfile): HardwareProfile | null {
    return readProfile({
        schema: 1,
        machineIdentifier: machine.identifier,
        catalogueVersion: CATALOGUE_VERSION,
        id,
        revision: previous ? previous.revision + 1 : 1,
        ...mount,
        ...settings,
        name: settings.name.trim()
    });
}

export type ProfileState = {
    hardwareProfile: HardwareProfile | null;
    profileWarning: 'missing' | 'invalid' | null;
};

export function recoverProfile(machineInfo, currentSeries: string): ProfileState {
    const raw = machineInfo?.hardwareProfile;
    const hardwareProfile = readProfile(raw);
    const family = isFamily(machineInfo?.series ?? currentSeries);
    let profileWarning: ProfileState['profileWarning'] = null;
    if (!hardwareProfile && raw !== undefined) {
        profileWarning = 'invalid';
    } else if (!hardwareProfile && family) {
        profileWarning = 'missing';
    }
    return { hardwareProfile, profileWarning };
}

// Nominal source values only. These are neither usable dimensions nor firmware confirmations.
export function catalogueReferences(profile: HardwareProfile) {
    const metadata = machine.metadata;
    const head = metadata.toolHeads.find(item => item.identifier === profile.toolHead);
    const current = profile.catalogueVersion === CATALOGUE_VERSION;
    const reference = <T>(value: T) => ({
        source: 'src/app/machines/snapmaker-a350.ts',
        version: CATALOGUE_VERSION,
        validation: !current || value == null ? 'unknown' : 'catalogue',
        value: current ? (value ?? null) : null
    });
    const moduleReference = (identifier: string, presence: Presence) => ({
        identifier,
        presence,
        offsetMm: reference(metadata.modules?.find(item => item.identifier === identifier)?.workRangeOffset)
    });
    return {
        declaration: { source: profile.id, version: profile.revision, validation: 'declared' },
        camera: reference(head?.supportCameraCapture),
        travelMm: reference(head?.workRange),
        quickSwap: moduleReference(quickSwapKitModule.identifier, profile.quickSwap),
        bracing: moduleReference(bracingKitModule.identifier, profile.bracing)
    };
}

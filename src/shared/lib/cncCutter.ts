/** Dimensions in mm, included angle in degrees. Snapshots contain no photos or path names. */
export type Cutter = {
    id: string;
    revision: number;
    reference: string;
    manufacturer: string;
    kind: 'flat' | 'ball' | 'vbit';
    diameter: number;
    shank: number;
    tip: number;
    angle: number;
    teeth: number;
    length: number;
    flute: number;
    stickout: number;
    holder: string;
    bore: number;
    outside: number;
    height: number;
    machine: string;
    module: string;
};

const label = (v: unknown) => typeof v === 'string' && v.trim().length > 0 && v.length <= 160 && !/[\r\n]/.test(v);
const positive = (v: number) => Number.isFinite(v) && v > 0;

export function cutterError(c: Cutter): string {
    if (!c || ![c.id, c.reference, c.holder, c.machine, c.module].every(label)
        || (c.manufacturer !== '' && !label(c.manufacturer))
        || !Number.isSafeInteger(c.revision) || c.revision < 1
        || !['flat', 'ball', 'vbit'].includes(c.kind)) return 'Identify the cutter and its holder.';
    if (![c.diameter, c.shank, c.length, c.flute, c.stickout, c.bore, c.outside, c.height].every(positive)) return 'Enter positive dimensions in mm.';
    if (!Number.isSafeInteger(c.teeth) || c.teeth < 1) return 'Enter a positive whole number of teeth.';
    if (c.kind === 'vbit' ? !(positive(c.angle) && c.angle < 180 && Number.isFinite(c.tip) && c.tip >= 0 && c.tip < c.diameter)
        : c.angle !== 180 || c.tip !== (c.kind === 'flat' ? c.diameter : 0)) return 'Check the tip and included angle.';
    if (c.flute > c.stickout || c.stickout >= c.length) return 'Stickout must cover the flutes and leave some shank in the holder.';
    if (c.shank !== c.bore || c.outside <= c.bore) return 'Check shank, collet bore and outside diameter.';
    return '';
}

export function checkedCutter(c: Cutter): Cutter {
    const error = cutterError(c);
    if (error) throw new Error(error);
    return c;
}

export function setupError(c: Cutter, machine: string, module: string, depth?: number): string {
    if (cutterError(c)) return cutterError(c);
    if (c.machine !== machine || c.module !== module) return 'Holder declared for a different machine or module.';
    if (depth !== undefined && (!Number.isFinite(depth) || depth < 0 || depth > c.flute)) return 'Check depth against the cutting length.';
    return '';
}

export function cuttingRadius(c: Cutter, depth: number): number {
    checkedCutter(c);
    if (!Number.isFinite(depth) || depth < 0) throw new Error('Invalid cutting depth');
    const r = c.diameter / 2;
    if (c.kind === 'vbit') return Math.min(r, c.tip / 2 + depth * Math.tan(c.angle * Math.PI / 360));
    if (c.kind === 'ball' && depth < r) return Math.sqrt(depth * (2 * r - depth));
    return r;
}

type Geometry = { toolDiameter?: number; toolShaftDiameter?: number; toolType?: string; toolAngle?: number };
type Params = Geometry & { cutter?: Cutter; presetGeometry?: Geometry };

export function presetOf(params: Params) {
    const rest = { ...params };
    delete rest.cutter;
    delete rest.presetGeometry;
    if (!params.presetGeometry) return rest;
    const { toolDiameter, toolAngle, toolShaftDiameter, toolType } = params.presetGeometry;
    return { ...rest, toolDiameter, toolAngle, toolShaftDiameter, toolType };
}

// Keep the process preset and its feeds separate from the physical assembly.
export function mountCutter(params: Params, cutter?: Cutter) {
    const preset = presetOf(params);
    if (!cutter) return preset;
    checkedCutter(cutter);
    const { toolDiameter, toolAngle, toolShaftDiameter, toolType } = preset;
    return {
        ...preset,
        presetGeometry: { toolDiameter, toolAngle, toolShaftDiameter, toolType },
        cutter: { ...cutter },
        toolType: cutter.kind,
        toolDiameter: cutter.diameter,
        toolAngle: cutter.angle,
        toolShaftDiameter: cutter.shank
    };
}

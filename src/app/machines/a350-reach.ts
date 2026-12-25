import { catalogueReferences, currentMount, matchesMount, readProfile, Workshop } from './a350-profile';

type Axis = { min: number; max: number };
type Size = { x: number; y: number };
type Stock = Partial<Size> & {
    isRotate: boolean;
    diameter?: number;
    length?: number;
    fixtureLength?: number;
};
type Range = { min: number[]; max: number[] };
type Correction = { identifier: string; offset: number[] };

// The catalogue translates both ends. Clip the low end only after summing
// all translations. A missing component invalidates that axis alone.
export function machineTravel(range: Range, corrections: Correction[]) {
    const unique = new Map(corrections.map(item => [item.identifier, item.offset]));
    function axis(index: number): Axis | null {
        const low = range?.min?.[index];
        const high = range?.max?.[index];
        const shift = Array.from(unique.values()).reduce((sum, offset) => (
            sum + (Number.isFinite(offset?.[index]) ? offset[index] : NaN)
        ), 0);
        const min = Math.max(0, low + shift);
        const max = high + shift;
        return Number.isFinite(low) && Number.isFinite(high) && Number.isFinite(max) && max > min ? { min, max } : null;
    }
    return { x: axis(0), y: axis(1), z: axis(2) };
}

// These are published XY work areas, already corrected for the named kit.
// See docs/validation-01b.md. Never subtract travel offsets here.
function flatArea(headType: Workshop, quickSwap: boolean, bracing: boolean): Size | null {
    if (headType === 'cnc') {
        return bracing && !quickSwap ? { x: 320, y: 325 } : null;
    }
    if (bracing) {
        return quickSwap ? null : { x: 315, y: 338 };
    }
    return { x: 320, y: quickSwap ? 335 : 350 };
}

function developedArea({ diameter, length, fixtureLength }: Stock): Size | null {
    if (![diameter, length, fixtureLength].every(Number.isFinite)
        || diameter <= 0 || fixtureLength < 0 || length <= fixtureLength) {
        return null;
    }
    return { x: Math.PI * diameter, y: length - fixtureLength };
}

export function projectReach(machine, headType: Workshop, rawProfile: unknown, stock: Stock) {
    const mount = currentMount(machine, headType, stock.isRotate);
    if (!mount) {
        return null;
    }
    const profile = readProfile(rawProfile);
    const matched = profile && matchesMount(profile, mount);
    const refs = matched ? catalogueReferences(profile) : null;
    const kits = refs ? [refs.quickSwap, refs.bracing] : [];
    const conflict = kits.some(kit => kit.presence === 'absent' && machine.modules?.includes(kit.identifier));
    const known = refs && !conflict && kits.every(kit => kit.presence !== 'unknown' && kit.offsetMm.validation === 'catalogue');
    const corrections = kits.filter(kit => kit.presence === 'present').map(kit => ({
        identifier: kit.identifier,
        offset: kit.offsetMm.value
    }));
    const travel = machineTravel(known ? refs.travelMm.value : null, corrections);
    const plate = known && profile.platform === headType && profile.variant !== 'unknown'
        ? flatArea(headType, profile.quickSwap === 'present', profile.bracing === 'present') : null;
    const rotary = stock.isRotate ? developedArea(stock) : null;
    const area = stock.isRotate ? rotary : plate;
    const oversized = !stock.isRotate && !!area && (stock.x > area.x || stock.y > area.y);
    return {
        refs,
        travel,
        corrections,
        conflict,
        plate,
        rotary,
        area,
        oversized,
        rotating: stock.isRotate,
        // A rotary blank's developed dimensions say nothing about chuck or head clearance.
        incomplete: !known || !area || !travel.x || !travel.y || !travel.z || stock.isRotate || corrections.length > 0
    };
}

type Box = { min: Size; max: Size };
export type Reach = ReturnType<typeof projectReach>;

// Span only for imported G-code. Its origin in machine coordinates is unknown.
export function exceedsSpan(area: Size, box: Box): boolean {
    return !!area && !!box && (box.max.x - box.min.x > area.x || box.max.y - box.min.y > area.y);
}

type DrawingModel = {
    modelID: string;
    visible: boolean;
    boundingBox?: Box;
    transformation?: {
        positionX: number;
        positionY: number;
        width: number;
        height: number;
        rotationZ: number;
    };
};

// SvgModel.onTransform already stores scaled dimensions. Compute the current
// envelope without relying on selection-dependent caches or mutating the model.
function drawingBounds(model: DrawingModel): Box {
    const t = model.transformation;
    if (!t || ![t.positionX, t.positionY, t.width, t.height, t.rotationZ].every(Number.isFinite)) {
        return model.boundingBox;
    }
    const cos = Math.abs(Math.cos(t.rotationZ));
    const sin = Math.abs(Math.sin(t.rotationZ));
    const dx = (t.width * cos + t.height * sin) / 2;
    const dy = (t.height * cos + t.width * sin) / 2;
    return {
        min: { x: t.positionX - dx, y: t.positionY - dy },
        max: { x: t.positionX + dx, y: t.positionY + dy }
    };
}

// Keep the selected origin. For a rotary blank the fixture occupies the
// upper Y end of the full drawing (Workpiece2d), independent of X.
export function affectedOperations(reach: Reach, stock: Stock, origin: Size, models: DrawingModel[],
    paths: { name: string; visible: boolean; visibleModelIDs: string[] }[]) {
    if (!reach) {
        return [];
    }
    if (!reach.area || !origin) {
        return paths.filter(path => path.visible).map(path => path.name);
    }
    const width = stock.isRotate ? reach.area.x : Math.min(stock.x, reach.area.x);
    const height = stock.isRotate ? stock.length : Math.min(stock.y, reach.area.y);
    const left = width * (origin.x - 1) / 2;
    const bottom = height * (origin.y - 1) / 2;
    const right = left + width;
    const top = bottom + Math.min(height, reach.area.y);
    const outside = new Set(models.filter((model) => {
        const box = drawingBounds(model);
        return model.visible && box && (box.min.x < left || box.min.y < bottom || box.max.x > right || box.max.y > top);
    }).map(item => item.modelID));
    return paths.filter(path => path.visible && path.visibleModelIDs.some(id => outside.has(id))).map(path => path.name);
}

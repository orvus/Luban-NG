import { isEqual } from 'lodash';
import type { Workshop } from '../machines/a350-profile';

export const LOT_KEY = 'Luban-NG-materialLotsV1';
export const OPERATIONS = {
    laser: ['laser.cut', 'laser.engrave'],
    cnc: ['cnc.contour', 'cnc.pocket', 'cnc.relief']
} as const;
export type Compatibility = 'unknown' | 'declared' | 'excluded';
export type Scope = { machine: string; module: string; rotary: boolean; operation: string };
export type Restriction = Scope & { status: Compatibility; source: string };
export type Lot = {
    id: string;
    revision: number;
    family: string;
    name: string;
    supplier: string;
    reference: string;
    nominal: number | null;
    measured: number | null;
    grain: string;
    notes: string;
    photo: string;
    source: string;
    favorite: boolean;
    archived: boolean;
    rules: Restriction[];
};
export type ProjectLot = { lot: Lot; scope: Scope };

export function emptyLot(id: string): Lot {
    return {
        id,
        revision: 1,
        family: '',
        name: '',
        supplier: '',
        reference: '',
        nominal: null,
        measured: null,
        grain: '',
        notes: '',
        photo: '',
        source: 'local',
        favorite: false,
        archived: false,
        rules: []
    };
}

export function parseThickness(value: string) {
    const trimmed = value.trim().replace(',', '.');
    if (!trimmed) return null;
    const n = Number(trimmed);
    return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed) && Number.isFinite(n) && n > 0 ? n : NaN;
}

export function stockThickness(lot: Lot) {
    return lot.measured ?? lot.nominal;
}

const valid = (s: unknown, limit = 160): s is string => typeof s === 'string' && s.length <= limit;
const required = (s: unknown) => valid(s, 512) && !!s.trim();
const dimension = n => n === null || (Number.isFinite(n) && n > 0);

function validScope(scope: Scope) {
    return scope && required(scope.machine) && required(scope.module) && typeof scope.rotary === 'boolean'
        && [...OPERATIONS.laser, ...OPERATIONS.cnc].some(op => op === scope.operation);
}

function sameScope(a: Scope, b: Scope) {
    return a.machine === b.machine && a.module === b.module && a.rotary === b.rotary && a.operation === b.operation;
}

export function compatibility(lot: Lot, scope: Scope): Compatibility {
    return lot.rules.find(rule => sameScope(rule, scope))?.status ?? 'unknown';
}

export function setRestriction(lot: Lot, scope: Scope, status: Compatibility, source: string): Lot {
    const rules = lot.rules.filter(rule => !sameScope(rule, scope));
    return { ...lot, rules: [...rules, { ...scope, status, source }] };
}

// Rebuild from known fields only. An invalid rule must never turn into an implicit permission.
export function readLot(lot: Lot): Lot | null {
    if (!lot || !required(lot.id) || !required(lot.name) || !required(lot.family)
        || !Number.isSafeInteger(lot.revision) || lot.revision < 1
        || ![lot.supplier, lot.reference, lot.grain].every(s => valid(s))
        || !valid(lot.notes, 2000) || !required(lot.source)
        || !valid(lot.photo, 120000) || (lot.photo && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(lot.photo))
        || !dimension(lot.nominal) || !dimension(lot.measured)
        || typeof lot.favorite !== 'boolean' || typeof lot.archived !== 'boolean'
        || !Array.isArray(lot.rules)) return null;
    const rules: Restriction[] = [];
    for (const rule of lot.rules) {
        if (!validScope(rule) || !required(rule.source) || !['declared', 'excluded', 'unknown'].includes(rule.status)
            || rules.some(r => sameScope(r, rule))) return null;
        const { machine, module, rotary, operation, status, source } = rule;
        rules.push({ machine, module, rotary, operation, status, source });
    }
    const { id, revision, family, name, supplier, reference, nominal, measured, grain, notes, photo, source, favorite, archived } = lot;
    return { id,
        revision,
        family: family.trim(),
        name: name.trim(),
        supplier,
        reference,
        nominal,
        measured,
        grain,
        notes,
        photo,
        source,
        favorite,
        archived,
        rules };
}

export function restoreLot(value: ProjectLot, headType: Workshop): ProjectLot | null {
    if (!value || !validScope(value.scope) || !OPERATIONS[headType]?.some(op => op === value.scope.operation)) return null;
    const { machine, module, rotary, operation } = value.scope;
    const lot = readLot(value.lot);
    if (!lot) return null;
    return { lot: { ...lot, photo: '' }, scope: { machine, module, rotary, operation } };
}

export function snapshot(value: ProjectLot, headType: Workshop): ProjectLot | null {
    const restored = restoreLot(value, headType);
    if (!restored || restored.lot.archived || !stockThickness(restored.lot)
        || compatibility(restored.lot, restored.scope) === 'excluded') return null;
    return restored;
}

// A project is portable. A changed local revision must not silently replace it,
// nor may copying the embedded revision make a local exclusion disappear.
export function lotDraft(active: ProjectLot | null, library: Lot[], id: string) {
    if (!active) return { lot: emptyLot(id), conflict: false };
    const local = library.find(item => item.id === active.lot.id);
    if (local && isEqual({ ...local, photo: '' }, active.lot)) return { lot: local, conflict: false };
    let lot: Lot = { ...active.lot, id, revision: 1, archived: active.lot.archived || !!local?.archived };
    for (const rule of local?.rules ?? []) {
        if (rule.status === 'excluded') lot = setRestriction(lot, rule, 'excluded', rule.source);
    }
    return { lot, conflict: true };
}

type StorageApi = Pick<Storage, 'getItem' | 'setItem'>;

export function loadLots(storage: StorageApi) {
    try {
        const version = storage.getItem(LOT_KEY);
        const items = version === null ? [] : JSON.parse(version);
        if (Array.isArray(items) && items.every(item => readLot(item))
            && new Set(items.map(item => item.id)).size === items.length) {
            return { version, items, blocked: false };
        }
    } catch {
        // Keep unreadable data untouched, including any restrictions.
    }
    return { version: null, items: [], blocked: true };
}

// Use one atomic setItem. A failed quota check leaves the previous value intact.
export function persistLots(storage: StorageApi, previous: ReturnType<typeof loadLots>, items: Lot[]) {
    if (previous.blocked || storage.getItem(LOT_KEY) !== previous.version) throw new Error('Unreadable or stale material library');
    const version = JSON.stringify(items);
    storage.setItem(LOT_KEY, version);
    return { version, items, blocked: false };
}

export function duplicateLot(item: Lot, id: string) {
    return { ...item, id, revision: 1, favorite: false, archived: false, reference: '', measured: null, photo: '' };
}

export function filterLots(lots: Lot[], search: string, filter: string, scope: Scope) {
    const q = search.trim().toLocaleLowerCase();
    return lots.filter(lot => lot.archived === (filter === 'archived')
        && (filter !== 'favorites' || lot.favorite)
        && (filter !== 'usable' || (compatibility(lot, scope) !== 'excluded' && !!stockThickness(lot)))
        && [lot.name, lot.family, lot.supplier, lot.reference, lot.grain, lot.notes, lot.source].join(' ').toLocaleLowerCase().includes(q));
}

type Definition = {
    definitionId: string;
    category?: string;
    name?: string;
    material?: string;
    thickness?: number | string;
    settings?: Partial<Record<'material_thickness', Partial<Record<'default_value', number>>>>;
};

// Definition categories describe materials for lasers but cutter families for CNC.
// Keep source IDs and explicit dimensions. Never infer compatibility from a preset.
export function migrateLots(saved: unknown, definitions: Definition[], head: Workshop, machine: string, tool: string): Lot[] {
    const lots: Lot[] = Array.isArray(saved) ? saved.map(readLot).filter(Boolean) : [];
    const known = new Set(Array.isArray(saved) ? saved.map(lot => lot?.id) : []);
    if (!machine || !tool || !Array.isArray(definitions)) return lots;
    for (const def of definitions) {
        const name = def?.material || (head === 'laser' && def?.category);
        if (!required(name) || !required(def?.definitionId)) continue;
        const id = `preset:${JSON.stringify([machine, tool, head, def.definitionId])}`;
        if (known.has(id)) continue;
        const explicit = def.thickness ?? def.settings?.material_thickness?.default_value;
        const unit = typeof def.name === 'string' && def.name.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*mm$/i);
        const nominal = parseThickness(String(explicit ?? unit?.[1] ?? ''));
        const lot = readLot({ ...emptyLot(id),
            name,
            family: name,
            reference: def.name || '',
            source: def.definitionId,
            nominal });
        if (lot) {
            known.add(id);
            lots.push(lot);
        }
    }
    return lots;
}

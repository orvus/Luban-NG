import { isEqual } from 'lodash';
import type { Cutter } from '../../shared/lib/cncCutter';
import { cutterError, setupError } from '../../shared/lib/cncCutter';

export type Entry = { cutter: Cutter; favorite: boolean; archived: boolean; photo: string };
export const CUTTER_KEY = 'Luban-NG-cutters-v1';
export type Library = { entries: Entry[]; raw: string | null; damaged?: boolean };

function isEntry(e: Entry) {
    return e && !cutterError(e.cutter) && typeof e.favorite === 'boolean' && typeof e.archived === 'boolean'
        && typeof e.photo === 'string' && (!e.photo || (e.photo.length < 150000 && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(e.photo)));
}

export function loadCutters(store: Storage): Library {
    try {
        const raw = store.getItem(CUTTER_KEY);
        const entries: Entry[] = raw === null ? [] : JSON.parse(raw);
        if (Array.isArray(entries) && entries.every(isEntry)
            && new Set(entries.map(e => e.cutter.id)).size === entries.length) return { entries, raw };
    } catch { /* Do not overwrite an unreadable library. */ }
    return { entries: [], raw: null, damaged: true };
}

export function saveCutter(store: Storage, library: Library, entry: Entry): Library {
    if (library.damaged || library.raw !== store.getItem(CUTTER_KEY) || !isEntry(entry)) throw new Error('Invalid or changed library');
    const entries = library.entries.slice();
    const index = entries.findIndex(e => e.cutter.id === entry.cutter.id);
    if (index >= 0) {
        const before = entries[index].cutter;
        if (entry.cutter.revision !== before.revision) throw new Error('Stale cutter');
        const revision = isEqual(before, entry.cutter) ? before.revision : before.revision + 1;
        entries[index] = { ...entry, cutter: { ...entry.cutter, revision } };
    } else {
        entries.push(entry);
    }
    const raw = JSON.stringify(entries);
    store.setItem(CUTTER_KEY, raw);
    return { entries, raw };
}

export function filterCutters(entries: Entry[], query: string, archived: boolean) {
    const term = query.trim().toLowerCase();
    return entries.filter(({ cutter: c, archived: a }) => a === archived
        && [c.reference, c.manufacturer, c.holder, c.kind, c.diameter, c.flute].join(' ').toLowerCase().includes(term))
        .sort((a, b) => Number(b.favorite) - Number(a.favorite));
}

export function dimension(value: string) {
    return /^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value.trim()) ? Number(value.replace(',', '.')) : NaN;
}

export const dimensionKeys = ['diameter', 'shank', 'tip', 'angle', 'teeth', 'length', 'flute', 'stickout', 'bore', 'outside', 'height'] as const;
type Dimension = typeof dimensionKeys[number];
type Form = Omit<Cutter, Dimension> & Record<Dimension, string>;
export type Draft = Omit<Entry, 'cutter'> & { cutter: Form };

export function draftCutter(entry: Entry): Draft {
    const cutter = { ...entry.cutter } as unknown as Form;
    dimensionKeys.forEach(k => { cutter[k] = String(entry.cutter[k]); });
    return { ...entry, cutter };
}

export function newCutter(id: string, machine: string, module: string, preset?: {
    name: string; settings: Record<string, Record<'default_value', string | number>>;
}): Draft {
    const settings = preset?.settings;
    const value = (key: string) => String(settings?.[key]?.default_value ?? '');
    const angle = value('angle');
    let kind: Cutter['kind'] = 'flat';
    if (value('tool_type') === 'ball') kind = 'ball';
    else if (value('tool_type') === 'vbit' || (Number(angle) > 0 && Number(angle) < 180)) kind = 'vbit';
    return {
        photo: '',
        favorite: false,
        archived: false,
        cutter: {
            id,
            revision: 1,
            machine,
            module,
            kind,
            reference: preset?.name || '',
            manufacturer: '',
            holder: '',
            diameter: kind === 'vbit' ? '' : value('diameter'),
            shank: value('shaft_diameter'),
            angle: kind === 'vbit' ? angle : '',
            tip: '',
            length: '',
            flute: '',
            teeth: '',
            stickout: '',
            bore: '',
            outside: '',
            height: ''
        }
    };
}

export function readCutter(draft: Draft): Entry {
    const cutter = { ...draft.cutter } as unknown as Cutter;
    dimensionKeys.forEach(k => { cutter[k] = dimension(draft.cutter[k]); });
    if (cutter.kind !== 'vbit') {
        cutter.angle = 180;
        cutter.tip = cutter.kind === 'flat' ? cutter.diameter : 0;
    }
    return { ...draft, cutter };
}

export function operationError(path, machine: string, module: string): string {
    const c = path?.toolParams?.cutter;
    if (c === undefined) return '';
    const depth = Number(path.gcodeConfig?.targetDepth);
    if (!(depth > 0)) return 'Check depth against the cutting length.';
    const error = setupError(c, machine, module, depth);
    if (error) return error;
    if ((path.type === 'sculpt' || path.mode === 'mesh' || path.modelMode === 'mesh') && c.kind === 'vbit' && c.tip === 0) return 'Relief requires a measured non-zero V-bit tip.';
    return '';
}

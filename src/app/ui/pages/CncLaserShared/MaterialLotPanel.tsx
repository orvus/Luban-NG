import { Modal } from 'antd';
import i18next from 'i18next';
import { isEqual } from 'lodash';
import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuid } from 'uuid';

import type { RootState } from '../../../flux/index.def';
import { actions as projectActions } from '../../../flux/project';
import i18n from '../../../lib/i18n';
import {
    compatibility, duplicateLot, emptyLot, filterLots, loadLots, lotDraft, migrateLots, persistLots, OPERATIONS,
    parseThickness, readLot, setRestriction, stockThickness
} from '../../../lib/material-lots';
import type { Compatibility, Lot, ProjectLot, Scope } from '../../../lib/material-lots';
import type { Workshop } from '../../../machines/a350-profile';
import { LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2, LEVEL_TWO_POWER_LASER_FOR_SM2 } from '../../../machines/snapmaker-2-toolheads';
import styles from './material-lots.styl';

const mm = (value: number | null) => (value ? `${value.toLocaleString(i18next.language, { maximumSignificantDigits: 15 })} mm` : '—');
const label = (item: Lot) => [item.name, item.reference || item.id.slice(-6), mm(stockThickness(item))].join(' · ');
const moduleLabel = (id: string) => ({
    [LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2]: 'CNC 200 W',
    [LEVEL_TWO_POWER_LASER_FOR_SM2]: 'Laser 10 W'
}[id] || id);
const operations = () => ({
    'laser.cut': i18n._('Laser cutting'),
    'laser.engrave': i18n._('Laser engraving'),
    'cnc.pocket': i18n._('CNC pocket'),
    'cnc.contour': i18n._('CNC contour'),
    'cnc.relief': i18n._('CNC relief')
});

async function thumbnail(file: File) {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5000000) throw new Error();
    const url = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const scale = Math.min(1, 200 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.8);
    } finally {
        URL.revokeObjectURL(url);
    }
}

type Props = {
    headType: Workshop;
    active: ProjectLot | null;
    mount: Omit<Scope, 'operation'>;
    disabled: boolean;
    close: () => void;
};

const LotDialog: React.FC<Props> = ({ headType, active, mount, disabled, close }) => {
    const dispatch = useDispatch();
    const upload = useRef<HTMLInputElement>(null);
    const definitions = useSelector((s: RootState) => s[headType].toolDefinitions);
    const [stored, setStored] = useState(() => loadLots(window.localStorage));
    const [saveError, setSaveError] = useState(stored.blocked);
    const [library, setLibrary] = useState(() => migrateLots(stored.items, definitions, headType, mount.machine, mount.module));
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('all');
    const [operation, setOperation] = useState<string>(active?.scope.operation || OPERATIONS[headType][0]);
    const scope = { ...mount, operation };
    const [initial] = useState(() => lotDraft(active, library, uuid()));
    const [draft, setDraft] = useState(initial.lot);
    const [nominal, setNominal] = useState(String(draft.nominal ?? ''));
    const [measured, setMeasured] = useState(String(draft.measured ?? ''));
    const [error, setError] = useState(false);
    const [uploading, setUploading] = useState(false);
    const original = library.find(item => item.id === draft.id);
    const status = compatibility(draft, scope);
    const entry = readLot({ ...draft, nominal: parseThickness(nominal), measured: parseThickness(measured) });
    const thickness = entry && stockThickness(entry);
    const select = (item: Lot) => {
        setDraft(item);
        setError(false);
        setNominal(String(item.nominal ?? ''));
        setMeasured(String(item.measured ?? ''));
    };
    const save = (apply: boolean) => {
        if (!entry || disabled || uploading) return;
        const lot = { ...entry, revision: original && !isEqual(original, entry) ? original.revision + 1 : entry.revision };
        const next = [lot, ...library.filter(item => item.id !== lot.id)];
        try {
            setStored(persistLots(window.localStorage, stored, next));
            setSaveError(false);
        } catch {
            setSaveError(true);
            return;
        }
        if (apply && !dispatch(projectActions.applyMaterialLot(headType, { lot, scope }))) return;
        if (apply) close();
        else {
            setLibrary(next);
            select(lot);
            setQuery('');
            setFilter(lot.archived ? 'archived' : 'all');
        }
    };
    const field = (key: 'name' | 'reference' | 'family' | 'supplier' | 'grain' | 'notes', title: string) => (
        <label>{title}
            <input
                maxLength={key === 'notes' ? 2000 : 160}
                value={draft[key]}
                onChange={e => setDraft({ ...draft, [key]: e.target.value })}
            />
        </label>
    );
    const options = filterLots(library, query, filter, scope);
    const operationLabels = operations();
    return (
        <Modal open centered width={770} title={i18n._('Material lots')} footer={null} maskClosable={false} onCancel={close}>
            <div className={styles.grid}>
                <div className={styles.catalog}>
                    <input
                        type="search"
                        aria-label={i18n._('Find a lot')}
                        placeholder={i18n._('Find a lot')}
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                    />
                    <select aria-label={i18n._('Filter lots')} value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="all">{i18n._('Active lots')}</option>
                        <option value="usable">{i18n._('Available for this operation')}</option>
                        <option value="favorites">{i18n._('Favorites')}</option>
                        <option value="archived">{i18n._('Archived lots')}</option>
                    </select>
                    <button type="button" disabled={uploading} onClick={() => select(emptyLot(uuid()))}>{i18n._('New lot')}</button>
                    <div className={styles.items}>
                        {options.map(item => (
                            <button
                                type="button"
                                key={item.id}
                                aria-pressed={draft.id === item.id}
                                disabled={uploading}
                                onClick={() => select(item)}
                            >
                                {item.favorite && '★ '}{label(item)}
                                {compatibility(item, scope) === 'excluded' && <strong> · {i18n._('Excluded')}</strong>}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    {initial.conflict && initial.lot.id === draft.id && !original && <div role="alert">{i18n._('Project revision differs or is missing locally. Saving creates a copy.')}</div>}
                    {saveError && <div role="alert">{i18n._('Cannot save the library. Check available storage and reopen the dialog.')}</div>}
                    <div className={styles.fields}>
                        {field('family', i18n._('Family *'))}
                        {field('name', i18n._('Material name *'))}
                        {field('supplier', i18n._('Supplier'))}
                        {field('reference', i18n._('Batch reference'))}
                        <label>{i18n._('Nominal (mm)')}
                            <input inputMode="decimal" value={nominal} onChange={e => setNominal(e.target.value)} />
                        </label>
                        <label>{i18n._('Measured (mm)')}
                            <input inputMode="decimal" value={measured} onChange={e => setMeasured(e.target.value)} />
                        </label>
                        {field('grain', i18n._('Grain direction'))}
                        {field('notes', i18n._('Notes'))}
                        <label>{i18n._('Operation')}
                            <select value={operation} onChange={e => setOperation(e.target.value)}>
                                {Array.from<string>(OPERATIONS[headType]).map(op => (
                                    <option key={op} value={op}>
                                        {operationLabels[op]}{compatibility(draft, { ...scope, operation: op }) === 'excluded' ? ` · ${i18n._('Excluded')}` : ''}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label>{i18n._('Compatibility')}
                            <select value={status} onChange={e => setDraft(setRestriction(draft, scope, e.target.value as Compatibility, 'local'))}>
                                <option value="unknown">{i18n._('To confirm')}</option>
                                <option value="declared">{i18n._('Declared locally')}</option>
                                <option value="excluded">{i18n._('Excluded')}</option>
                            </select>
                        </label>
                    </div>
                    <small>{mount.machine} · {moduleLabel(mount.module)} · {mount.rotary ? i18n._('Rotary') : i18n._('Flat stock')}</small>
                    <div className={styles.row}>
                        <label><input type="checkbox" checked={draft.favorite} onChange={e => setDraft({ ...draft, favorite: e.target.checked })} /> {i18n._('Favorite')}</label>
                        <label><input type="checkbox" checked={draft.archived} onChange={e => setDraft({ ...draft, archived: e.target.checked })} /> {i18n._('Archived')}</label>
                        <button type="button" disabled={!entry || uploading} onClick={() => select(duplicateLot(entry, uuid()))}>{i18n._('Duplicate')}</button>
                    </div>
                    <div className={styles.row}>
                        <button type="button" disabled={uploading} onClick={() => upload.current?.click()}>{i18n._('Local photo')}</button>
                        <input
                            ref={upload}
                            style={{ display: 'none' }}
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            disabled={uploading}
                            onChange={async (e) => {
                                const file = e.target.files[0];
                                e.target.value = '';
                                if (!file) return;
                                setUploading(true);
                                try {
                                    const photo = await thumbnail(file);
                                    setDraft(previous => ({ ...previous, photo }));
                                    setError(false);
                                } catch {
                                    setError(true);
                                } finally {
                                    setUploading(false);
                                }
                            }}
                        />
                        {draft.photo && <img alt={draft.name} width="50" src={draft.photo} />}
                        {draft.photo && <button type="button" onClick={() => setDraft({ ...draft, photo: '' })}>{i18n._('Remove photo')}</button>}
                    </div>
                    {error && <div role="alert">{i18n._('Use PNG, JPEG or WebP up to 5 MB.')}</div>}
                    <small>{i18n._('Source')} · {draft.source} · r{draft.revision}</small>
                    <div role="status" className={styles.summary}>
                        {Number.isNaN(parseThickness(measured)) || Number.isNaN(parseThickness(nominal))
                            ? i18n._('Enter a positive thickness.')
                            : <strong>{mount.rotary ? i18n._('Cylinder unchanged') : i18n._('Stock thickness')} · {mm(thickness)}</strong>}
                        {status === 'unknown' && <div>{i18n._('Compatibility unknown. Check before use.')}</div>}
                        {status === 'excluded' && <div>{i18n._('Excluded')}</div>}
                    </div>
                    <div className={styles.row}>
                        {active && (
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                    if (dispatch(projectActions.applyMaterialLot(headType, null))) close();
                                }}
                            >{i18n._('Detach lot')}
                            </button>
                        )}
                        <button type="button" disabled={!entry || disabled || uploading} onClick={() => save(false)}>{i18n._('Save lot')}</button>
                        <button type="button" className={styles.apply} disabled={!thickness || draft.archived || status === 'excluded' || disabled || uploading} onClick={() => save(true)}>
                            {i18n._('Apply to project')}
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

const MaterialLotPanel: React.FC<{ headType: Workshop }> = ({ headType }) => {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const machine = useSelector((s: RootState) => s.machine.series);
    const tool = useSelector((s: RootState) => s.machine.toolHead?.[`${headType}Toolhead`]);
    const materials = useSelector((s: RootState) => s[headType].materials);
    const disabled = useSelector((s: RootState) => s[headType].isGcodeGenerating || s.project.general.opening);
    const active: ProjectLot = useSelector((s: RootState) => s.project[headType].materialLot);
    const warning = useSelector((s: RootState) => s.project[headType].lotWarning);
    if (!machine || !tool || !materials) return null;
    const mount = { machine, module: tool, rotary: materials.isRotate };
    const status = active && compatibility(active.lot, { ...mount, operation: active.scope.operation });
    const mismatch = active && (active.scope.machine !== machine || active.scope.module !== tool
        || active.scope.rotary !== mount.rotary || (!mount.rotary && materials.z !== stockThickness(active.lot)));
    return (
        <div className={styles.panel}>
            <button type="button" ref={trigger} title={active ? label(active.lot) : undefined} disabled={disabled} onClick={() => setOpen(true)}>
                <strong>{i18n._('Material lots')}</strong>
                <span>{active ? label(active.lot) : i18n._('Choose a lot')}</span>
            </button>
            {active && <div>{operations()[active.scope.operation]} · {mount.rotary ? i18n._('Cylinder unchanged') : `${i18n._('Stock thickness')} ${mm(materials.z)}`}</div>}
            {mismatch && <div role="alert">{i18n._('Check the lot against the current setup.')}</div>}
            {warning && <div role="alert">{i18n._('Invalid or unavailable project lot. Check the stock.')}</div>}
            {status === 'excluded' && <div role="alert">{i18n._('This operation is excluded for the material lot.')}</div>}
            {status === 'unknown' && <div role="alert">{i18n._('Compatibility unknown. Check before use.')}</div>}
            {open && (
                <LotDialog
                    key={JSON.stringify(mount)}
                    headType={headType}
                    active={active}
                    mount={mount}
                    disabled={disabled}
                    close={() => {
                        setOpen(false);
                        trigger.current?.focus();
                    }}
                />
            )}
        </div>
    );
};

export default MaterialLotPanel;

import { Modal } from 'antd';
import React, { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { v4 as uuid } from 'uuid';
import type { RootState } from '../../../flux/index.def';
import { cutterError, cuttingRadius, mountCutter } from '../../../../shared/lib/cncCutter';
import type { Cutter } from '../../../../shared/lib/cncCutter';
import { draftCutter, filterCutters, loadCutters, newCutter, operationError, readCutter, saveCutter } from '../../../lib/cutter-library';
import type { Draft, Entry } from '../../../lib/cutter-library';
import thumbnail from '../../../lib/thumbnail';
import i18n from '../../../lib/i18n';
import { LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2 } from '../../../machines/snapmaker-2-toolheads';
import styles from './material-lots.styl';
import controls from './cutters.styl';

const kinds = { flat: 'Flat end', ball: 'Ball end', vbit: 'V cutter' };
const fields = {
    reference: 'Cutter reference',
    manufacturer: 'Manufacturer',
    diameter: 'Cutting Ø (mm)',
    shank: 'Shank Ø (mm)',
    tip: 'Tip Ø (mm)',
    angle: 'Included angle (°)',
    teeth: 'Teeth',
    length: 'Overall length (mm)',
    flute: 'Cutting length (mm)',
    stickout: 'Stickout (mm)',
    holder: 'Holder reference',
    bore: 'Collet bore (mm)',
    outside: 'Holder outside Ø (mm)',
    height: 'Holder height (mm)'
};
const label = (c: Cutter) => [
    c.reference, `Ø ${c.diameter} mm`, `${i18n._('Flute length')} ${c.flute} mm`, `${i18n._('Stickout')} ${c.stickout} mm`
].join(' · ');
type Props = {
    toolPath?: { toolParams: Parameters<typeof mountCutter>[0]; gcodeConfig: { targetDepth?: number; toolType?: string } };
    onChange?: (params: Partial<Props['toolPath']>) => void;
};

const CutterSelector: React.FC<Props> = ({ toolPath, onChange }) => {
    const machine = useSelector((s: RootState) => s.machine.series);
    const module = useSelector((s: RootState) => s.machine.toolHead?.cncToolhead);
    const definitions = useSelector((s: RootState) => s.cnc.toolDefinitions);
    const frozen = useSelector((s: RootState) => s.cnc.isGcodeGenerating || s.project.general.opening);
    const trigger = useRef<HTMLButtonElement>(null);
    const [library, setLibrary] = useState<ReturnType<typeof loadCutters>>(null);
    const [draft, setDraft] = useState<Draft>(null);
    const [query, setQuery] = useState('');
    const [archived, setArchived] = useState(false);
    const [problem, setProblem] = useState('');
    const [loading, setLoading] = useState(false);
    const active = toolPath?.toolParams?.cutter;
    const valid = active && !cutterError(active);
    const operationIssue = operationError(toolPath, machine, module);
    const fresh = () => newCutter(uuid(), machine, module);
    const choose = (d: Draft) => {
        setDraft(d);
        setProblem('');
    };
    const close = () => {
        setLibrary(null);
        setDraft(null);
        trigger.current?.focus();
    };
    const open = () => {
        const data = loadCutters(window.localStorage);
        const current = data.entries.find(e => e.cutter.id === active?.id);
        setLibrary(data);
        setQuery('');
        setArchived(!!current?.archived);
        if (current) choose(draftCutter(current));
        else if (valid) choose(draftCutter({ ...fresh(), cutter: { ...active, id: uuid(), revision: 1 } }));
        else choose(fresh());
    };
    const apply = (cutter?: Cutter) => {
        const toolParams = mountCutter(toolPath.toolParams, cutter);
        onChange({ toolParams, gcodeConfig: { ...toolPath.gcodeConfig, toolType: toolParams.toolType } });
        close();
    };
    const renderLibrary = () => {
        const c = draft.cutter;
        const update = (patch: Partial<Draft['cutter']>) => choose({ ...draft, cutter: { ...c, ...patch } });
        const entry = readCutter(draft);
        const issue = cutterError(entry.cutter);
        const blocked = toolPath && operationError({ ...toolPath, toolParams: { cutter: entry.cutter } }, machine, module);
        const visible = filterCutters(library.entries, query, archived);
        const holders = library.entries.filter(e => !e.archived && e.cutter.machine === machine && e.cutter.module === module);
        const depth = toolPath ? Number(toolPath.gcodeConfig.targetDepth) : 1;
        const save = (use: boolean) => {
            let saved: Entry;
            try {
                const next = saveCutter(window.localStorage, library, entry);
                saved = next.entries.find(e => e.cutter.id === c.id);
                setLibrary(next);
                setArchived(saved.archived);
                choose(draftCutter(saved));
                setProblem('Cutter saved locally.');
            } catch {
                setProblem('Cannot save. Reopen the library and check local storage.');
                return;
            }
            if (use) apply(saved.cutter);
        };
        return (
            <Modal open centered width={940} title={i18n._('Cutters and holders')} footer={null} maskClosable={false} onCancel={close}>
                <div className={styles.grid}>
                    <div className={styles.catalog}>
                        <input aria-label={i18n._('Search cutters')} placeholder={i18n._('Search cutters')} value={query} onChange={e => setQuery(e.target.value)} />
                        <label><input type="checkbox" checked={archived} onChange={e => setArchived(e.target.checked)} /> {i18n._('Show archived cutters')}</label>
                        <button type="button" disabled={loading} onClick={() => choose(fresh())}>{i18n._('New cutter')}</button>
                        <div className={styles.items}>
                            {visible.map((e: Entry) => (
                                <button type="button" key={e.cutter.id} disabled={loading} aria-pressed={e.cutter.id === c.id} onClick={() => choose(draftCutter(e))}>
                                    {e.favorite && '★ '}{label(e.cutter)}
                                    <small>{e.cutter.holder} · v{e.cutter.revision}</small>
                                </button>
                            ))}
                        </div>
                        <label>
                            {i18n._('Copy a legacy profile')}
                            <select disabled={loading} value="" onChange={e => choose(newCutter(uuid(), machine, module, definitions[Number(e.target.value)]))}>
                                <option value="" disabled>—</option>
                                {definitions?.map((d, i) => <option key={d.definitionId} value={i}>{d.name}</option>)}
                            </select>
                        </label>
                        <small>{i18n._('Missing dimensions must be measured. Original profiles stay unchanged.')}</small>
                        {holders.length > 0 && (
                            <label>
                                {i18n._('Reuse holder')}
                                <select
                                    value=""
                                    onChange={event => {
                                        const { holder, bore, outside, height } = draftCutter(holders[Number(event.target.value)]).cutter;
                                        update({ holder, bore, outside, height, machine, module });
                                    }}
                                >
                                    <option value="" disabled>—</option>
                                    {holders.map(({ cutter }, i) => (
                                        <option key={cutter.id} value={i}>{cutter.holder} · Ø {cutter.bore} · {cutter.reference}</option>
                                    ))}
                                </select>
                            </label>
                        )}
                        {valid && <div className={styles.summary}>{i18n._('On this operation')} · {label(active)} · v{active.revision}</div>}
                        {active !== undefined && onChange && <button type="button" disabled={frozen || loading} onClick={() => apply()}>{i18n._('Use preset geometry')}</button>}
                    </div>
                    <div>
                        <div className={controls.dimensions}>
                            <label>
                                {i18n._('Cutter shape')}
                                <select value={c.kind} onChange={e => update({ kind: e.target.value as Cutter['kind'], angle: '', tip: '' })}>
                                    {Object.keys(kinds).map(k => <option key={k} value={k}>{i18n._(kinds[k])}</option>)}
                                </select>
                            </label>
                            {Object.keys(fields).filter(k => c.kind === 'vbit' || !['angle', 'tip'].includes(k)).map(k => (
                                <label key={k}>
                                    {i18n._(fields[k])}
                                    <input name={k} maxLength={160} value={c[k]} onChange={e => update({ [k]: e.target.value })} />
                                </label>
                            ))}
                            <label className={controls.image}>
                                {i18n._('Cutter photo')}
                                <input
                                    type="file"
                                    key={c.id}
                                    accept="image/png,image/jpeg,image/webp"
                                    disabled={loading}
                                    onChange={async (e) => {
                                        const file = e.target.files[0];
                                        if (!file) return;
                                        setLoading(true);
                                        try {
                                            const photo = await thumbnail(file);
                                            setDraft(d => (d?.cutter.id === c.id ? { ...d, photo } : d));
                                            setProblem('');
                                        } catch {
                                            setProblem('Check the image format and size.');
                                        } finally {
                                            setLoading(false);
                                        }
                                    }}
                                />
                            </label>
                        </div>
                        <div className={styles.row}>
                            {draft.photo && <button type="button" onClick={() => choose({ ...draft, photo: '' })}><img src={draft.photo} width={44} alt={i18n._('Remove photo')} /> ×</button>}
                            <label><input type="checkbox" checked={draft.favorite} onChange={e => choose({ ...draft, favorite: e.target.checked })} /> {i18n._('Favorite')}</label>
                            <label><input type="checkbox" checked={draft.archived} onChange={e => choose({ ...draft, archived: e.target.checked })} /> {i18n._('Archive')}</label>
                            <button type="button" disabled={loading} onClick={() => choose({ ...draft, archived: false, cutter: { ...c, id: uuid(), revision: 1 } })}>{i18n._('Duplicate cutter')}</button>
                        </div>
                        <div className={styles.summary} role="status">
                            {c.machine} · {c.module === LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2 ? 'CNC 200 W' : c.module}
                            {(c.machine !== machine || c.module !== module) && (
                                <button type="button" onClick={() => update({ machine, module, bore: '', holder: '', outside: '', height: '' })}>{i18n._('Declare a holder for this module')}</button>
                            )}
                            <div>{issue || blocked ? i18n._(issue || blocked) : (
                                depth > 0 && depth <= entry.cutter.flute && [i18n._('Cut width at depth'), depth, 'mm →', Number((2 * cuttingRadius(entry.cutter, depth)).toFixed(4)), 'mm'].join(' ')
                            )}
                            </div>
                            <small>{i18n._('Check gripping length, clearance and feeds before use.')}</small>
                            {library.damaged && <div role="alert">{i18n._('Unreadable library. No data overwritten.')}</div>}
                            {problem && <div>{i18n._(problem)}</div>}
                        </div>
                        <div className={styles.row}>
                            <button type="button" onClick={close}>{i18n._('Close library')}</button>
                            <button type="button" disabled={!!issue || loading || frozen || library.damaged} onClick={() => save(false)}>{i18n._('Save cutter')}</button>
                            {onChange && <button type="button" className={styles.apply} disabled={!!blocked || loading || frozen || draft.archived || library.damaged} onClick={() => save(true)}>{i18n._('Save and select')}</button>}
                        </div>
                    </div>
                </div>
            </Modal>
        );
    };
    if (!machine || !module) return null;
    return (
        <div className={styles.panel}>
            <button type="button" ref={trigger} disabled={frozen} onClick={open}>
                <strong>{i18n._('Cutters and holders')}</strong>
                <span>{valid ? i18n._('Change cutter') : i18n._('Open library')}</span>
            </button>
            {valid && <div>{label(active)} · v{active.revision}</div>}
            {toolPath && active === undefined && <small>{i18n._('Preset only. Cutting length and stickout unknown.')}</small>}
            {operationIssue && <div role="alert">{i18n._(operationIssue)}</div>}
            {library && renderLibrary()}
        </div>
    );
};

export default CutterSelector;

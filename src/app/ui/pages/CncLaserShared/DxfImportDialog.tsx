import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { drawingUnits, DxfSelection, DxfSummary, previewDrawing } from '../../../../shared/lib/DXFParser/physical';
import i18n from '../../../lib/i18n';
import Modal from '../../components/Modal';
import { Button } from '../../components/Buttons';

type Args = { summary: DxfSummary; name: string; onDone: (choice: DxfSelection | null) => void };
const digits = (n: number) => +n.toFixed(4);
const counts = (entries: [string, number][]) => entries.map(([type, count]) => `${type} × ${count}`).join(', ');

export function DxfImportDialog({ summary, name, onDone }: Args) {
    const declared = drawingUnits.find(u => u.code === summary.unit);
    const [unit, setUnit] = useState(declared?.code || 4);
    const [ids, setIds] = useState(summary.groups.filter(g => !g.hidden).map(g => g.id));
    const [exclude3D, setExclude] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const selection = { unit, ids, exclude3D };
    const plan = previewDrawing(summary, selection);
    const cancel = () => onDone(null);
    const selected = new Set(ids);
    const allowed = plan && (plan.width || plan.height) && (!summary.offPlane.length || exclude3D) && (declared || confirm);
    return (
        <Modal open width="540px" onClose={cancel}>
            <Modal.Header>{i18n._('key-CncLaser/Dxf-Import')}</Modal.Header>
            <Modal.Body>
                <div style={{ overflowWrap: 'anywhere', maxHeight: '60vh', overflowY: 'auto', lineHeight: 1.8 }}>
                    <strong>{name}</strong>
                    <div>
                        <label>
                            {i18n._('key-CncLaser/Dxf-Unit')}{' '}
                            <select
                                style={{ width: 88, padding: 3, border: '1px solid #bbc3ce', borderRadius: 4 }}
                                value={unit}
                                onChange={e => { setUnit(+e.target.value); setConfirm(false); }}
                            >
                                {drawingUnits.map(u => <option key={u.code} value={u.code}>{u.name}</option>)}
                            </select>
                        </label>
                        {declared && <span> · $INSUNITS = {declared.name}</span>}
                    </div>
                    {!declared && (
                        <label style={{ color: '#874611' }}>
                            <input type="checkbox" checked={confirm} onChange={e => setConfirm(e.target.checked)} />
                            {' '}{i18n._('key-CncLaser/Dxf-Confirm')}
                        </label>
                    )}
                    <div style={{ background: '#edf5ff', padding: '6px 10px', margin: '10px 0', borderRadius: 6 }}>
                        {plan ? (
                            <>
                                <strong>{digits(plan.width)} × {digits(plan.height)} mm</strong>
                                <div>
                                    {i18n._('key-CncLaser/Dxf-Reference')} · {plan.ref.layer} {plan.ref.color}
                                    {' · '}{digits(plan.witness)} → {digits(plan.witness * plan.mm)} mm
                                </div>
                            </>
                        ) : i18n._('key-CncLaser/Dxf-Empty')}
                    </div>
                    <strong>{i18n._('key-CncLaser/Dxf-Groups')}</strong>
                    <div style={{ maxHeight: 162, overflowY: 'auto' }}>
                        {summary.groups.map(g => (
                            <label key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '2px 0' }}>
                                <input
                                    type="checkbox"
                                    checked={selected.has(g.id)}
                                    onChange={e => setIds(e.target.checked ? [...ids, g.id] : ids.filter(id => id !== g.id))}
                                />
                                <span style={{ flex: 1 }}>{g.layer}{g.hidden ? ` · ${i18n._('key-CncLaser/Svg-Hidden')}` : ''}</span>
                                <span style={{ width: 14, height: 14, border: '1px solid #8993a0', background: g.color }} />
                                <span style={{ width: 82 }}>{g.color}</span>
                                <span>× {g.count}</span>
                            </label>
                        ))}
                    </div>
                    {!!summary.skipped.length && <div>{i18n._('key-CncLaser/Svg-Ignored')} · {counts(summary.skipped)}</div>}
                    {!!summary.offPlane.length && (
                        <label style={{ color: '#874611' }}>
                            <input type="checkbox" checked={exclude3D} onChange={e => setExclude(e.target.checked)} />
                            {' '}{i18n._('key-CncLaser/Dxf-Exclude')} · {counts(summary.offPlane)}
                        </label>
                    )}
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button priority="level-two" width="112px" type="default" onClick={cancel}>{i18n._('key-Modal/Common-Cancel')}</Button>
                <Button
                    priority="level-two"
                    width="112px"
                    type="primary"
                    className="margin-left-8"
                    disabled={!allowed}
                    onClick={() => onDone(selection)}
                >
                    {i18n._('key-CncLaser/Svg-Import')}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

export default async function askDxfImport(summary: DxfSummary, name: string) {
    return new Promise<DxfSelection | null>(resolve => {
        const container = document.createElement('div');
        document.body.appendChild(container);
        const root = createRoot(container);
        const finish = choice => {
            root.unmount();
            container.remove();
            resolve(choice);
        };
        root.render(<DxfImportDialog summary={summary} name={name} onDone={finish} />);
    });
}

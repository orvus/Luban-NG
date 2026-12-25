import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import i18n from '../../../lib/i18n';
import { ImportArea, ImportSummary, planSvgImport } from '../../../lib/svgPlacement';
import Modal from '../../components/Modal';
import { Button } from '../../components/Buttons';

type Placement = ReturnType<typeof planSvgImport>['transformation'];
type Props = {
    summary: ImportSummary;
    area: ImportArea;
    name: string;
    onDone: (value: Placement | null) => void;
};

const dimensions = ({ width, height }) => `${+width.toFixed(3)} × ${+height.toFixed(3)} mm`;

export function SvgImportDialog({ summary, area, name, onDone }: Props): React.ReactElement {
    const [anchor, setAnchor] = useState(area.rotary ? 'bottom' : 'center');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [accepted, setAccepted] = useState(false);
    const plan = planSvgImport(summary, area, anchor, from, to);
    const cancel = () => onDone(null);
    const list = (items: string[]) => (items.length ? items.join(', ') : '—');
    const inputStyle = { width: 106, margin: '0 6px', border: '1px solid #bbc3ce', borderRadius: 4, padding: 4 };
    return (
        <Modal open width="550px" onClose={cancel}>
            <Modal.Header>{i18n._('key-CncLaser/Svg-Preview')}</Modal.Header>
            <Modal.Body>
                <div style={{ lineHeight: 1.8, overflowWrap: 'anywhere' }}>
                    <strong>{name}</strong>
                    <div>{dimensions(summary)} · {i18n._('key-CncLaser/Svg-Origin')} ({summary.origin.join(', ')})</div>
                    <div style={{ maxHeight: 95, overflow: 'auto', margin: '8px 0' }}>
                        <div>{i18n._('key-CncLaser/Svg-Layers')} · {list(summary.layers)}</div>
                        <div>{i18n._('key-CncLaser/Svg-Hidden')} · {list(summary.hidden)}</div>
                        <div>{i18n._('key-CncLaser/Svg-Ignored')} · {list(summary.ignored)}</div>
                    </div>
                    <label>
                        {i18n._('key-CncLaser/Svg-Anchor')}
                        <select style={{ ...inputStyle, width: 200 }} value={anchor} onChange={e => setAnchor(e.target.value)}>
                            <option value="center">{i18n._('key-CncLaser/JobSetup-Center')}</option>
                            <option value="top-left">{i18n._('key-CncLaser/JobSetup-Top Left')}</option>
                            <option value="bottom-left">{i18n._('key-CncLaser/JobSetup-Bottom Left')}</option>
                            <option value="bottom">{i18n._('key-CncLaser/Svg-Bottom')}</option>
                        </select>
                    </label>
                    <div>{i18n._('key-CncLaser/Svg-Calibration')}</div>
                    <label>
                        {i18n._('key-CncLaser/Svg-Read')}
                        <input
                            type="number"
                            step="any"
                            min="0"
                            style={inputStyle}
                            value={from}
                            placeholder={String(+summary.width.toFixed(3))}
                            onChange={e => { setFrom(e.target.value); setAccepted(false); }}
                        />
                    </label>
                    <label>
                        {i18n._('key-CncLaser/Svg-Target')}
                        <input
                            type="number"
                            step="any"
                            min="0"
                            style={inputStyle}
                            value={to}
                            onChange={e => { setTo(e.target.value); setAccepted(false); }}
                        />
                    </label>
                    <div><strong>{plan.valid ? dimensions(plan.transformation) : i18n._('key-CncLaser/Svg-Invalid')}</strong></div>
                    {plan.valid && plan.confirm && (
                        <div style={{ background: '#fff3d8', color: '#713d00', padding: 8, marginTop: 6 }}>
                            {summary.ambiguous && <div>{i18n._('key-CncLaser/Svg-Ambiguous')}</div>}
                            {summary.overflow && <div>{i18n._('key-CncLaser/Svg-Overflow')}</div>}
                            {plan.outside && <div>{i18n._('key-CncLaser/Svg-Outside')} ({area.size.x} × {area.size.y} mm)</div>}
                            <label>
                                <input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} />
                                {' '}{i18n._('key-CncLaser/Svg-Accept')}
                            </label>
                        </div>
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
                    disabled={!plan.valid || (plan.confirm && !accepted)}
                    onClick={() => onDone(plan.transformation)}
                >
                    {i18n._('key-CncLaser/Svg-Import')}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

export default async function askSvgImport(summary: ImportSummary, area: ImportArea, name: string) {
    return new Promise<Placement | null>(resolve => {
        const container = document.createElement('div');
        document.body.appendChild(container);
        const root = createRoot(container);
        const finish = value => {
            root.unmount();
            container.remove();
            resolve(value);
        };
        root.render(<SvgImportDialog summary={summary} area={area} name={name} onDone={finish} />);
    });
}

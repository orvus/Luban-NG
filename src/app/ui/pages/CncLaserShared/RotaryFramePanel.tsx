import { Modal } from 'antd';
import i18next from 'i18next';
import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { projectRotaryPoint } from '../../../../shared/lib/rotaryFrame';
import type { RootState } from '../../../flux/index.def';
import { actions } from '../../../flux/project';
import i18n from '../../../lib/i18n';
import type { Workshop } from '../../../machines/a350-profile';
import { readRotaryFrame, rotaryConflict } from '../../../machines/a350-rotary';
import type { RotaryFrame } from '../../../machines/a350-rotary';
import { useReach } from './ReachPanel';
import styles from './hardware-profile.styl';
import rotary from './rotary-frame.styl';

const axes = ['x', 'y', 'z'] as const;
const valueOf = (text: string) => (/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text.trim()) ? Number(text.replace(',', '.')) : NaN);
const format = (n: number) => n.toLocaleString(i18next.language, { maximumFractionDigits: 2, useGrouping: false });

type Props = { headType: Workshop };

function RotaryDialog({ headType, close }: Props & { close: () => void }) {
    const dispatch = useDispatch();
    const reach = useReach(headType);
    const { rotaryFrame: saved, hardwareProfile: profile, rotaryLost } = useSelector((s: RootState) => s.project[headType]);
    const { diameter, length } = useSelector((s: RootState) => s[headType].materials);
    const origin = useSelector((s: RootState) => s[headType].coordinateMode?.value);
    const busy = useSelector((s: RootState) => s[headType].isGcodeGenerating || s.project.general.opening);
    const [draft, setDraft] = useState({
        direction: saved?.direction ?? 1,
        height: saved?.height ?? (headType === 'cnc' ? 'axis' : 'surface'),
        zeroY: String(saved?.zeroY ?? 0),
        zeroB: String(saved?.zeroB ?? 0),
        x: String(saved?.machineZero?.x ?? ''),
        y: String(saved?.machineZero?.y ?? ''),
        z: String(saved?.machineZero?.z ?? '')
    });
    const input = (key: 'zeroY' | 'zeroB' | typeof axes[number], label: string) => (
        <label>
            {label}
            <input
                inputMode="decimal"
                value={draft[key]}
                onChange={event => setDraft({ ...draft, [key]: event.target.value })}
            />
        </label>
    );
    const measured = axes.some(axis => draft[axis].trim());
    const frame = readRotaryFrame({
        schema: 1,
        profile,
        origin,
        diameter,
        length,
        direction: draft.direction,
        height: draft.height,
        zeroB: valueOf(draft.zeroB),
        zeroY: valueOf(draft.zeroY),
        machineZero: measured ? { x: valueOf(draft.x), y: valueOf(draft.y), z: valueOf(draft.z) } : null
    });
    const point = frame && projectRotaryPoint(frame, 0, 0);
    const outside = point?.machine && axes.some((axis) => {
        const range = reach?.travel[axis];
        return range && (point.machine[axis] < range.min || point.machine[axis] > range.max);
    });
    const apply = (next: RotaryFrame | null) => {
        if (dispatch(actions.applyRotaryFrame(headType, next))) close();
    };
    return (
        <Modal
            open
            centered
            maskClosable={false}
            width={610}
            bodyStyle={{ maxHeight: '65vh', overflowY: 'auto' }}
            title={i18n._('Rotary frame')}
            onCancel={close}
            onOk={() => frame && apply(frame)}
            okText={i18n._('Confirm B zero and apply')}
            cancelText={i18n._('key-Modal/Common-Cancel')}
            okButtonProps={{ disabled: busy || !frame || !reach?.refs || reach.conflict }}
        >
            <div className={styles.form}>
                <div>
                    <strong>{profile?.name} · Ø {diameter} mm · L {length} mm · R {diameter / 2} mm</strong>
                    <div>{i18n._('Set measured diameter and length in Job Setup. Depth does not change the radius used for B.')}</div>
                </div>
                <div className={rotary.fields}>
                    {input('zeroY', i18n._('Axial offset Y (mm)'))}
                    {input('zeroB', i18n._('Angular zero B (°)'))}
                    <label>
                        {i18n._('Increasing X')}
                        <select value={draft.direction} onChange={e => setDraft({ ...draft, direction: Number(e.target.value) })}>
                            <option value={1}>+ B · {i18n._('Luban convention')}</option>
                            <option value={-1}>− B · {i18n._('Reverse')}</option>
                        </select>
                    </label>
                    <label>
                        {i18n._('Z reference')}
                        <select value={draft.height} onChange={e => setDraft({ ...draft, height: e.target.value })}>
                            <option value="axis">{i18n._('Chuck axis')}</option>
                            <option value="surface">{i18n._('Stock surface')}</option>
                        </select>
                    </label>
                </div>
                {headType === 'laser' && <div>{i18n._('No automatic focus. Relative laser passes keep their Z increments.')}</div>}
                {point && (
                    <div className={rotary.grid}>
                        <strong>{i18n._('Drawing X (mm)')}</strong>
                        {[0, 1, 2, 3, 4].map(i => <span key={i}>{format(i * Math.PI * diameter / 4)}</span>)}
                        <strong>{i18n._('Cumulative B (°)')}</strong>
                        {[0, 1, 2, 3, 4].map(i => <span key={i}>{format(projectRotaryPoint(frame, i * Math.PI * diameter / 4, 0).work.b)}</span>)}
                    </div>
                )}
                {point && (
                    <div>
                        {i18n._('Surface at drawing origin')}
                        {' · Y '}{format(point.work.y)} mm · Z {format(point.work.z)} mm
                    </div>
                )}
                <details open={!!saved?.machineZero}>
                    <summary>{i18n._('Machine XYZ of work zero (mm, optional)')}</summary>
                    <div className={styles.options}>{axes.map(axis => <div key={axis}>{input(axis, axis.toUpperCase())}</div>)}</div>
                    {point?.machine && (
                        <div>
                            {i18n._('Surface at drawing origin, machine XYZ (mm)')}
                            {' · '}{axes.map(axis => format(point.machine[axis])).join(' / ')}
                        </div>
                    )}
                </details>
                {!reach?.refs || reach.conflict ? (
                    <div role="alert">{i18n._('Select a matching rotary hardware profile first.')}</div>
                ) : !frame && <div role="alert">{i18n._('Check stock dimensions and offsets. Enter all three machine coordinates or leave them empty.')}</div>}
                {outside && <div role="alert">{i18n._('Surface point outside estimated machine travel.')}</div>}
                <div className={rotary.note}>
                    <div>{i18n._('Check the mark on the chuck. Clearance around jaws, tailstock and toolhead is unknown.')}</div>
                    <div>{i18n._('Local paths assume mixed feed in mm and degrees per minute. Firmware support and actual speed are unverified.')}</div>
                </div>
                {(saved || rotaryLost) && (
                    <button className={rotary.link} type="button" disabled={busy} onClick={() => apply(null)}>
                        {i18n._('Restore the original Luban convention')}
                    </button>
                )}
            </div>
        </Modal>
    );
}

export default function RotaryFramePanel({ headType }: Props) {
    const dispatch = useDispatch();
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const { rotaryFrame: frame, rotaryLost } = useSelector((s: RootState) => s.project[headType]);
    const rotating = useSelector((s: RootState) => s[headType].materials?.isRotate);
    const busy = useSelector((s: RootState) => s[headType].isGcodeGenerating || s.project.general.opening);
    const conflict = useSelector((s: RootState) => rotaryConflict(s, headType));
    const reach = useReach(headType);
    useEffect(() => {
        if (frame && !rotaryLost && (!rotating || conflict)) dispatch(actions.loseRotaryFrame(headType));
    }, [dispatch, headType, frame, conflict, rotating, rotaryLost]);
    if (!rotating || (!reach && !frame && !rotaryLost)) return null;
    return (
        <div className={styles.panel}>
            <button type="button" ref={trigger} disabled={busy} onClick={() => setOpen(true)}>
                <strong>{i18n._('Rotary frame')}</strong>
                <span>{frame ? `${frame.direction === 1 ? '+' : '−'}B · ${format(frame.zeroB)}° · Y ${format(frame.zeroY)} mm` : i18n._('Luban convention')}</span>
            </button>
            {conflict && <div role="alert">{i18n._('Check the rotary frame and confirm B zero before generating.')}</div>}
            {frame && !conflict && (
                <button type="button" className={rotary.link} onClick={() => dispatch(actions.loseRotaryFrame(headType))}>
                    {i18n._('Mark B zero as lost')}
                </button>
            )}
            {open && (
                <RotaryDialog
                    headType={headType}
                    close={() => {
                        setOpen(false);
                        trigger.current?.focus();
                    }}
                />
            )}
        </div>
    );
}

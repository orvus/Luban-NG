import { Modal } from 'antd';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import type { Axis } from '../../../../shared/lib/gcodeArc';
import type { Inspection } from '../../../../shared/lib/gcodeLimits';
import { DATA_PREFIX } from '../../../constants';
import type { RootState } from '../../../flux/index.def';
import i18n from '../../../lib/i18n';
import manager from '../../../lib/manager/workerManager';
import type { Workshop } from '../../../machines/a350-profile';
import type inspectGcode from '../../../workers/inspectGcode';
import type { OperationLine } from '../../../workers/inspectGcode';
import { useReach } from './ReachPanel';
import styles from './hardware-profile.styl';

type Report = ReturnType<typeof inspectGcode> extends Promise<infer Value> ? Value : never;

function Results({ report }: { report: Report }) {
    const labels = {
        work: i18n._('Workpiece'),
        machine: i18n._('Machine'),
        program: 'G-code',
        'unknown-motion': i18n._('Unresolved motion'),
        'unknown-position': i18n._('Unknown position'),
        'unknown-limit': i18n._('Unknown limit'),
        'unknown-depth': i18n._('Unknown depth'),
        'rapid-below-surface': i18n._('Rapid below stock surface'),
        'stock-through': i18n._('Unexpected through cut'),
        'overcut': i18n._('Overcut exceeded'),
        min: 'min',
        max: 'max'
    };
    return (
        <div aria-live="polite">
            <strong>{i18n._('Motions')} · {report.motions} · {i18n._('Deviations')} · {report.count}</strong>
            {Object.entries(report.bounds).map(([name, axes]) => (
                <div key={name}>
                    {labels[name]}
                    {Object.entries(axes).map(([axis, range]) => (
                        <span key={axis}> · {axis} {range.min}…{range.max} {axis === 'B' ? '°' : 'mm'}</span>
                    ))}
                </div>
            ))}
            {(!report.motions || report.unknown.length > 0) && <div role="alert">{i18n._('Incomplete inspection. Check missing values.')}</div>}
            {report.count > report.errors.length && <div>{i18n._('First 20 deviations shown.')}</div>}
            {[...report.errors, ...report.unknown].map(item => (
                <div key={JSON.stringify(item)}>
                    L{item.line} · {item.frame !== 'work' && `${item.frame || '?'} · `}{labels[item.space]} · {i18n._('Operation')} {item.operation || '?'}
                    {' · '}{labels[item.issue]} {item.axis} {item.value ?? '?'} / {item.limit ?? '?'} {item.unit}
                </div>
            ))}
        </div>
    );
}

function InspectionDialog({ headType, close }: { headType: Workshop; close: () => void }) {
    const editor = useSelector((state: RootState) => state[headType]);
    const file = editor.gcodeFile;
    const reach = useReach(headType);
    const [report, setReport] = useState<Report>(null);
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState(false);
    const form = useRef<HTMLFormElement>(null);
    const active = useRef(true);
    useEffect(() => {
        active.current = true;
        return () => { active.current = false; };
    }, []);
    const cnc = headType === 'cnc' && !reach.rotating;
    const axes: Axis[] = reach.rotating ? ['X', 'Y', 'Z', 'B'] : ['X', 'Y', 'Z'];
    const operations: OperationLine[] = file.operations || [];
    const submit = async () => {
        if (busy || !form.current.reportValidity()) return;
        const values = new FormData(form.current);
        const number = (key: string) => (values.get(key) ? Number(values.get(key)) : null);
        const setup: Inspection = { origin: {}, machine: {}, work: {} };
        const position = {};
        for (const axis of axes) {
            position[axis] = number(`start${axis}`);
            setup.origin[axis] = number(`zero${axis}`);
            setup.machine[axis] = { min: number(`min${axis}`), max: number(`max${axis}`) };
        }
        const z = setup.machine.Z;
        if ([z.min, z.max, setup.origin.Z].every(Number.isFinite)) {
            setup.work.Z = { min: z.min - setup.origin.Z, max: z.max - setup.origin.Z };
        }
        const origin = editor.coordinateMode?.setting?.sizeMultiplyFactor;
        if (!reach.rotating && origin) {
            for (const axis of ['X', 'Y']) {
                const k = axis.toLowerCase();
                const size = editor.materials[k];
                if (size > 0 && Number.isFinite(origin[k])) {
                    const min = size * (origin[k] - 1) / 2;
                    setup.work[axis] = { min, max: min + size };
                }
            }
        }
        if (cnc) {
            setup.stock = { surface: number('surface'), thickness: number('thickness'), operations: {} };
            for (const { id } of operations) {
                const overcut = number(`cut${id}`);
                if (overcut !== null) setup.stock.operations[id] = { through: true, overcut };
            }
        }
        setReport(null);
        setFailure(false);
        setBusy(true);
        const input = {
            url: `${DATA_PREFIX}/${encodeURIComponent(file.uploadName)}`,
            trace: { position, units: 'mm' },
            operations,
            setup
        };
        try {
            const result = await manager.getPool().queue(async worker => worker.inspectGcode(input));
            if (active.current) setReport(result);
        } catch {
            if (active.current) setFailure(true);
        } finally {
            if (active.current) setBusy(false);
        }
    };
    return (
        <Modal
            open
            centered
            maskClosable={false}
            width={610}
            title={i18n._('Check final G-code')}
            onCancel={close}
            onOk={submit}
            okText={i18n._('Inspect file')}
            confirmLoading={busy}
            cancelText={i18n._('key-Modal/Common-Cancel')}
        >
            <form
                ref={form}
                className={styles.form}
                onChange={() => setReport(null)}
                onSubmit={event => { event.preventDefault(); submit(); }}
            >
                <div>{file.renderGcodeFileName || file.uploadName} · {i18n._('Tool point only. Holder, fixtures and collisions are not checked.')}</div>
                <fieldset disabled={busy}>
                    <legend>{i18n._('Enter verified values only. Blank means unknown.')}</legend>
                    <table className={styles.limits}>
                        <thead>
                            <tr><th /><th>{i18n._('Start in work frame')}</th><th>{i18n._('Work zero on machine')}</th><th>Min</th><th>Max</th></tr>
                        </thead>
                        <tbody>
                            {axes.map(axis => (
                                <tr key={axis}>
                                    <th>{axis} {axis === 'B' ? '°' : 'mm'}</th>
                                    {['start', 'zero', 'min', 'max'].map(key => (
                                        <td key={key}><input name={key + axis} type="number" step="any" /></td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div>{i18n._('Min and max are machine limits including the installed kits.')}</div>
                    {cnc && (
                        <div className={styles.options}>
                            <label>{i18n._('Stock top Z (mm)')}<input name="surface" type="number" step="any" /></label>
                            <label>{i18n._('Stock thickness (mm)')}<input name="thickness" type="number" step="any" min="0" /></label>
                            {operations.map(({ id }) => (
                                <label key={id}>
                                    {i18n._('Operation')} {id} · {i18n._('Permitted through cut, overcut (mm). Leave blank to forbid.')}
                                    <input name={`cut${id}`} type="number" step="any" min="0" />
                                </label>
                            ))}
                        </div>
                    )}
                </fieldset>
                {failure && <div role="alert">{i18n._('Unable to inspect this file. Regenerate it and retry.')}</div>}
                {report && <Results report={report} />}
            </form>
        </Modal>
    );
}

export default function InspectFile({ headType }: { headType: Workshop }) {
    const [open, setOpen] = useState(false);
    const file = useSelector((state: RootState) => state[headType].gcodeFile);
    const disabled = useSelector((state: RootState) => state[headType].isGcodeGenerating || state[headType].isChangedAfterGcodeGenerating);
    const reach = useReach(headType);
    if (!reach || !file || disabled) return null;
    return (
        <div className={styles.panel}>
            <button type="button" onClick={() => setOpen(true)}><strong>{i18n._('Check final G-code')}</strong></button>
            {open && <InspectionDialog key={file.uploadName} headType={headType} close={() => setOpen(false)} />}
        </div>
    );
}

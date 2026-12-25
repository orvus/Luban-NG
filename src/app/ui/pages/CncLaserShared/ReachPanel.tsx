import React from 'react';
import { useSelector } from 'react-redux';

import type { Workpiece } from '../../../constants/coordinate';
import type { RootState } from '../../../flux/index.def';
import i18n from '../../../lib/i18n';
import type { Workshop } from '../../../machines/a350-profile';
import { affectedOperations, exceedsSpan, projectReach, Reach } from '../../../machines/a350-reach';
import styles from './hardware-profile.styl';

export function useReach(headType: Workshop, draft?: Workpiece['size']) {
    const series = useSelector((state: RootState) => state.machine.series);
    const toolHead = useSelector((state: RootState) => state.machine.toolHead);
    const modules = useSelector((state: RootState) => state.machine.modules);
    const profile = useSelector((state: RootState) => state.project[headType]?.hardwareProfile);
    const stock = useSelector((state: RootState) => state[headType].materials);
    return projectReach({ series, toolHead, modules }, headType, profile, { ...stock, ...draft });
}

type Props = {
    reach: Reach;
    operations?: string[];
    fileOutside?: boolean;
    boundary?: boolean;
};

export function ReachDetails({ reach, operations = [], fileOutside, boundary }: Props) {
    if (!reach) {
        return null;
    }
    const { area, conflict, travel, corrections, incomplete, oversized, refs, rotating } = reach;
    const unknown = i18n._('To confirm');
    const span = (range: typeof travel.x) => (range ? `${range.min}…${range.max}` : '?');
    const size = area ? `${+area.x.toFixed(2)} × ${+area.y.toFixed(2)} mm` : unknown;
    return (
        <div className={styles.panel}>
            <details>
                <summary>
                    {rotating ? i18n._('Unwrapped stock outside fixture') : i18n._('Flat work area')}
                    {' · '}<strong>{size}</strong>
                    {incomplete && area && <span className="display-inline"> · {unknown}</span>}
                </summary>
                <div>{i18n._('Machine travel estimate (mm)')}</div>
                <div>X {span(travel.x)} · Y {span(travel.y)} · Z {span(travel.z)}</div>
                {refs && (
                    <div>
                        {i18n._('Catalogue')} {refs.travelMm.version.slice(0, 7)}
                        {corrections.map(kit => (
                            <div key={kit.identifier}>
                                {kit.identifier === refs.quickSwap.identifier ? 'Quick Swap' : i18n._('Bracing kit')}
                                {' · Δ XYZ '}{kit.offset?.join(' / ') ?? '?'}
                            </div>
                        ))}
                    </div>
                )}
                <div>{i18n._('Check the setup and origin on the machine. Clearance is unverified.')}</div>
            </details>
            {boundary && <div>{i18n._('Project reference only. Check the loaded file separately.')}</div>}
            {conflict && <div role="alert">{i18n._('Kits differ between the profile and machine settings.')}</div>}
            {oversized && <div role="alert">{i18n._('Stock exceeds the work area.')}</div>}
            {operations.length > 0 && <div role="alert">{i18n._('Operations to check')} · {operations.join(', ')}</div>}
            {fileOutside && <div role="alert">{i18n._('G-code exceeds the work area.')}</div>}
        </div>
    );
}

type PanelProps = {
    headType: Workshop;
    boundary?: boolean;
    box?: Parameters<typeof exceedsSpan>[1];
};

export default function ReachPanel({ headType, boundary, box }: PanelProps): React.ReactElement | null {
    const reach = useReach(headType);
    const editor = useSelector((state: RootState) => state[headType]);
    if (!reach) {
        return null;
    }
    const operations = boundary ? [] : affectedOperations(
        reach, editor.materials, editor.coordinateMode?.setting?.sizeMultiplyFactor,
        editor.modelGroup?.models || [], editor.toolPathGroup?.toolPaths || []
    );
    const file = boundary ? box : editor.gcodeFile?.boundingBox;
    return (
        <ReachDetails
            reach={reach}
            operations={operations}
            fileOutside={!reach.rotating && exceedsSpan(reach.area, file)}
            boundary={boundary}
        />
    );
}

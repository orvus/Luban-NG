import { Modal } from 'antd';
import React from 'react';

import i18n from '../../../lib/i18n';
import { compareSetup, Observation, prepareRun, selectedJob } from '../../../machines/a350-connection';
import type { HardwareProfile } from '../../../machines/a350-profile';
import { LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2, LEVEL_TWO_POWER_LASER_FOR_SM2 } from '../../../machines/snapmaker-2-toolheads';
import styles from './hardware-profile.styl';

type Report = {
    observed: Observation;
    profile: HardwareProfile;
    expanded?: boolean;
    conflicts: ReturnType<typeof compareSetup>;
};

export function MountReview({ observed, conflicts, profile, expanded }: Report) {
    const unknown = i18n._('To confirm');
    const present = i18n._('Reported');
    const labels = {
        [LEVEL_TWO_CNC_TOOLHEAD_FOR_SM2]: 'CNC 200 W',
        [LEVEL_TWO_POWER_LASER_FOR_SM2]: 'Laser 10 W',
        profile: i18n._('Hardware profile'),
        machine: i18n._('Machine variant'),
        platform: i18n._('Work platform'),
        quickSwap: 'Quick Swap',
        bracing: i18n._('Bracing kit'),
        mode: i18n._('Stock mode'),
        head: i18n._('Toolhead'),
        flat: i18n._('Flat stock'),
        rotary: i18n._('Rotary stock'),
        present: i18n._('Installed'),
        absent: i18n._('Declared absent'),
        unknown,
        cnc: 'CNC',
        laser: 'Laser',
        custom: i18n._('Custom platform')
    };
    const label = value => (Object.prototype.hasOwnProperty.call(labels, value) ? labels[value] : value || unknown);
    const head = observed?.toolHead || observed?.moduleHead || observed?.headType;
    return (
        <div className={styles.panel}>
            <details open={expanded || conflicts.length > 0}>
                <summary>
                    {observed?.source === 'serial' ? i18n._('Serial port') : 'Wi-Fi'}
                    {' · '}<strong>{label(head)}</strong>
                </summary>
                {profile && (
                    <div>
                        <strong>{i18n._('Hardware profile')}</strong>
                        {' · '}{label(profile.variant)} · {label(profile.toolHead)} · {label(profile.platform)} · {label(profile.mode)}
                        <div>Quick Swap · {label(profile.quickSwap)} · {labels.bracing} · {label(profile.bracing)}</div>
                    </div>
                )}
                <strong>{present}</strong>
                <div>{observed?.series || unknown} · Firmware {observed?.firmware || unknown}</div>
                <div>Quick Swap · {observed?.quickSwap ? present : unknown}</div>
                <div>{labels.bracing} · {observed?.bracing ? present : unknown}</div>
                <div>{labels.rotary} · {observed?.rotary ? present : unknown}</div>
            </details>
            {conflicts.length > 0 && (
                <div role="alert">
                    <strong>{i18n._('Job blocked. Expected → current')}</strong>
                    {conflicts.map(({ field, expected, actual }) => (
                        <div key={`${field}/${expected}/${actual}`}>{label(field)} · {label(expected)} → {label(actual)}</div>
                    ))}
                    {i18n._('Check the mounting or edit the hardware profile and regenerate the G-code.')}
                </div>
            )}
        </div>
    );
}

export async function reviewRun(state): Promise<ReturnType<typeof prepareRun> | null | false> {
    const job = selectedJob(state);
    if (!job.required) return null;
    const review = prepareRun(job);
    const title = i18n._('Check the setup before start or resume');
    const summary = <MountReview observed={job.observedSetup} profile={job.profile} expanded conflicts={review.conflicts} />;
    if (!review.available) {
        Modal.error({ title, content: job.observedSetup?.ready ? summary : i18n._('Reconnect and select the file again.') });
        return false;
    }
    return new Promise(resolve => {
        Modal.confirm({
            title,
            width: 460,
            content: (
                <>
                    <strong>{job.gcodeFile.renderGcodeFileName || job.gcodeFile.name}</strong>
                    <div>{job.profile?.name || i18n._('No saved setup for this file.')}</div>
                    {summary}
                    {i18n._('Check the machine, toolhead, platform, kits and rotary module in person. Missing readings do not mean absent.')}
                </>
            ),
            cancelText: i18n._('key-Modal/Common-Cancel'),
            okText: i18n._('I checked this setup'),
            onOk: () => { resolve(review); },
            onCancel: () => { resolve(false); }
        });
    });
}

import { Modal } from 'antd';
import { isEqual } from 'lodash';
import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuid } from 'uuid';

import type { RootState } from '../../../flux/index.def';
import { actions as projectActions } from '../../../flux/project';
import i18n from '../../../lib/i18n';
import {
    currentMount, isIncomplete, matchesMount, PLATFORMS, PRESENCE, PROFILE_NAME_LENGTH,
    PROFILE_STORE_KEY, profileSettings, readLibrary, reviseProfile, VARIANTS
} from '../../../machines/a350-profile';
import type { HardwareProfile, Mount, ProfileState, Workshop } from '../../../machines/a350-profile';
import { machineStore } from '../../../store/local-storage';
import styles from './hardware-profile.styl';

type DialogProps = {
    headType: Workshop;
    mount: Mount;
    active: HardwareProfile | null;
    disabled: boolean;
    onClose: () => void;
};

const label = (profile: HardwareProfile) => `${profile.name} · r${profile.revision}`;

const ProfileDialog: React.FC<DialogProps> = ({ headType, mount, active, disabled, onClose }) => {
    const dispatch = useDispatch();
    const [library] = useState(() => readLibrary(machineStore.get(PROFILE_STORE_KEY)));
    const compatible = library.filter(item => matchesMount(item, mount));
    const local = compatible.find(item => isEqual(item, active));
    // Editing a snapshot from another computer (or an older revision) creates a copy.
    const snapshot = active && !local && matchesMount(active, mount) ? active : null;
    const [selected, setSelected] = useState(local || (snapshot ? null : compatible[0]));
    const [draft, setDraft] = useState(() => profileSettings(selected || snapshot));
    const duplicate = compatible.some(item => item.id !== selected?.id && item.name === draft.name.trim());
    const changed = !selected || !isEqual(profileSettings(selected), draft);
    const save = () => {
        const profile = changed ? reviseProfile(mount, draft, selected?.id ?? uuid(), selected) : selected;
        if (profile && dispatch(projectActions.applyHardwareProfile(headType, profile))) {
            if (changed) {
                machineStore.replace(PROFILE_STORE_KEY, [profile, ...library.filter(item => item.id !== profile.id)]);
            }
            onClose();
        }
    };
    const captions = {
        unknown: i18n._('To confirm'),
        cnc: i18n._('CNC platform'),
        laser: i18n._('Laser platform'),
        custom: i18n._('Custom platform'),
        present: i18n._('Installed'),
        absent: i18n._('Not installed')
    };
    const field = (key: 'variant' | 'platform' | 'quickSwap' | 'bracing', title: string, values: readonly string[]) => (
        <label>
            {title}
            <select value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })}>
                {values.map(value => <option key={value} value={value}>{captions[value] || value}</option>)}
            </select>
        </label>
    );
    return (
        <Modal
            open
            centered
            maskClosable={false}
            width={500}
            title={i18n._('Hardware profile')}
            onCancel={onClose}
            onOk={save}
            okText={changed ? i18n._('Save and apply') : i18n._('Apply to project')}
            cancelText={i18n._('key-Modal/Common-Cancel')}
            okButtonProps={{ disabled: disabled || !draft.name.trim() || duplicate || (!changed && selected === local) }}
        >
            <div className={styles.form}>
                <strong>
                    {headType === 'cnc' ? 'CNC 200 W' : 'Laser 10 W'}
                    {' · '}
                    {mount.mode === 'flat' ? i18n._('Flat stock') : i18n._('Rotary stock')}
                </strong>
                <label>
                    {i18n._('Saved on this computer')}
                    <select
                        value={selected?.id ?? ''}
                        onChange={(event) => {
                            const choice = compatible.find(item => item.id === event.target.value);
                            setSelected(choice);
                            setDraft(profileSettings(choice));
                        }}
                    >
                        <option value="">{i18n._('New profile')}</option>
                        {compatible.map(item => <option key={item.id} value={item.id}>{label(item)}</option>)}
                    </select>
                </label>
                <label>
                    {i18n._('Profile name')}
                    <input
                        value={draft.name}
                        maxLength={PROFILE_NAME_LENGTH}
                        onChange={event => setDraft({ ...draft, name: event.target.value })}
                        aria-invalid={duplicate}
                    />
                    {duplicate && <span role="alert">{i18n._('Choose a different name to save a copy.')}</span>}
                </label>
                <div className={styles.options}>
                    {field('variant', i18n._('Machine variant'), VARIANTS)}
                    {field('platform', i18n._('Work platform'), PLATFORMS)}
                    {field('quickSwap', 'Quick Swap', PRESENCE)}
                    {field('bracing', i18n._('Bracing kit'), PRESENCE)}
                </div>
                <span>{i18n._('This describes the setup only. Check the machine settings and travel limits before use.')}</span>
            </div>
        </Modal>
    );
};

const HardwareProfilePanel: React.FC<{ headType: Workshop }> = ({ headType }) => {
    const [open, setOpen] = useState(false);
    const trigger = useRef<HTMLButtonElement>(null);
    const series = useSelector((state: RootState) => state.machine.series);
    const toolHead = useSelector((state: RootState) => state.machine.toolHead);
    const isRotate = useSelector((state: RootState) => state[headType].materials?.isRotate);
    const busy = useSelector((state: RootState) => state[headType].isGcodeGenerating || state.project.general.opening);
    const { hardwareProfile: active, profileWarning }: ProfileState = useSelector((state: RootState) => state.project[headType]);
    const mount = currentMount({ series, toolHead }, headType, isRotate);
    if (!mount && !profileWarning && !active) {
        return null;
    }
    let warning = '';
    if (profileWarning === 'invalid') {
        warning = i18n._('Unreadable profile. Check the setup before use.');
    } else if (profileWarning === 'missing') {
        warning = i18n._('No profile in this project. Check the variant, platform and kits before use.');
    } else if (active && !matchesMount(active, mount)) {
        warning = i18n._('The profile does not match the current machine, head or mode. Check before use.');
    } else if (active && isIncomplete(active)) {
        warning = i18n._('Confirm the setup before use.');
    }
    return (
        <div className={styles.panel}>
            {mount && (
                <button type="button" ref={trigger} disabled={busy} onClick={() => setOpen(true)}>
                    <strong>{i18n._('Hardware profile')}</strong>
                    <span>{active ? label(active) : i18n._('Choose a profile')}</span>
                </button>
            )}
            {warning && <div role="alert">{warning}</div>}
            {mount && open && (
                <ProfileDialog
                    key={`${mount.toolHead}-${mount.mode}`}
                    headType={headType}
                    mount={mount}
                    active={active}
                    disabled={busy}
                    onClose={() => {
                        setOpen(false);
                        trigger.current?.focus();
                    }}
                />
            )}
        </div>
    );
};

export default HardwareProfilePanel;

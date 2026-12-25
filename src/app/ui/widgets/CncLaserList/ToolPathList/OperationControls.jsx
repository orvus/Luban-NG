import React from 'react';
import PropTypes from 'prop-types';

import i18n from '../../../../lib/i18n';
import { operationIssues } from '../../../../toolpaths/operationPlan';
import styles from '../styles.styl';

function OperationControls({ paths, selected, objects, disabled, onDuplicate, onEdit }) {
    const ids = new Set(objects.map(item => item.modelID));
    const issues = operationIssues(paths, ids);
    const label = id => {
        const index = paths.findIndex(item => item.id === id);
        return index < 0 ? i18n._('key-CncLaser/Operations-Removed') : `${index + 1}. ${paths[index].name}`;
    };
    const messages = {
        empty: i18n._('key-CncLaser/Operations-Empty'),
        hidden: i18n._('key-CncLaser/Operations-Hidden'),
        deleted: i18n._('key-CncLaser/Operations-Deleted'),
        missing: i18n._('key-CncLaser/Operations-Missing'),
        disabled: i18n._('key-CncLaser/Operations-Disabled'),
        order: i18n._('key-CncLaser/Operations-Order')
    };
    const required = selected?.dependsOn || [];
    const candidates = selected ? [...new Set([...paths.map(item => item.id).filter(id => id !== selected.id), ...required])] : [];
    return (
        <div className={styles.operations}>
            {issues.length > 0 && (
                <div role="status" className={styles.issues}>
                    {issues.map(({ id, reason, reference, blocking }) => (
                        <div key={JSON.stringify([id, reason, reference])} className={blocking ? styles.blocking : ''}>
                            <strong>{label(id)}</strong>
                            {' · '}
                            {messages[reason]}
                            {['disabled', 'order'].includes(reason) && ` « ${label(reference)} »`}
                        </div>
                    ))}
                </div>
            )}
            {selected && (
                <div>
                    <div className={styles['operation-actions']}>
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onDuplicate(`${selected.name} (${i18n._('key-CncLaser/Operations-Copy')})`)}
                        >
                            {i18n._('key-CncLaser/Operations-Duplicate')}
                        </button>
                        <label>
                            <input
                                type="checkbox"
                                disabled={disabled}
                                checked={selected.visible}
                                onChange={() => onEdit({ visible: !selected.visible, check: !selected.visible })}
                            />
                            {i18n._('key-CncLaser/Operations-Active')}
                        </label>
                    </div>
                    {candidates.length > 0 && (
                        <details key={selected.id}>
                            <summary>
                                {i18n._('key-CncLaser/Operations-Requires')}
                                {` (${required.length})`}
                            </summary>
                            {candidates.map(id => (
                                <label key={id}>
                                    <input
                                        type="checkbox"
                                        disabled={disabled}
                                        checked={required.includes(id)}
                                        onChange={() => onEdit({
                                            dependsOn: required.includes(id) ? required.filter(ref => ref !== id) : [...required, id]
                                        })}
                                    />
                                    {label(id)}
                                </label>
                            ))}
                        </details>
                    )}
                    {selected.modelIDs.some(id => !ids.has(id)) && (
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onEdit({ modelIDs: selected.modelIDs.filter(id => ids.has(id)) })}
                        >
                            {i18n._('key-CncLaser/Operations-Forget')}
                        </button>
                    )}
                    <div>{i18n._('key-CncLaser/Operations-Selection')}{` · ${selected.modelIDs.length}`}</div>
                </div>
            )}
            <div>{i18n._('key-CncLaser/Operations-Keyboard')}</div>
        </div>
    );
}

OperationControls.propTypes = {
    paths: PropTypes.array.isRequired,
    selected: PropTypes.object,
    objects: PropTypes.array.isRequired,
    disabled: PropTypes.bool.isRequired,
    onDuplicate: PropTypes.func.isRequired,
    onEdit: PropTypes.func.isRequired
};

export default OperationControls;

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type OperationHistory from '../../../core/OperationHistory';
import { actions as editorActions } from '../../../flux/editor';
import type { RootState } from '../../../flux/index.def';
import i18n from '../../../lib/i18n';

export default function HistoryPanel({ headType }: { headType: string }) {
    const dispatch = useDispatch();
    const history: OperationHistory = useSelector((s: RootState) => s[headType].history);
    // The history instance is intentionally stable for the document lifetime.
    useSelector((s: RootState) => s[headType].history?.revision);
    useSelector((s: RootState) => s[headType].history?.savedPosition);
    const opening = useSelector((s: RootState) => s.project.general.opening);
    const modified = useSelector((s: RootState) => s.project[headType].unSaved);
    if (!history) return null;
    const saved = history.savedPosition;
    const current = history.position;
    const button = { background: 'white', borderRadius: 4, padding: '2px 8px', border: '1px solid #bbc3ce' };
    return (
        <details style={{ margin: '6px 12px', borderTop: '1px solid #e8ebef', paddingTop: 6 }}>
            <summary style={{ cursor: 'pointer' }}>
                <strong>{i18n._('key-CncLaser/History-Title')}</strong>
                {' · '}{current}/{history.size()}
                {modified && <span style={{ color: '#874611' }}> · {i18n._('key-CncLaser/History-Modified')}</span>}
            </summary>
            <div style={{ display: 'flex', gap: 8, padding: '8px 0' }}>
                <button type="button" style={button} disabled={opening || !history.canUndo} onClick={() => dispatch(editorActions.undo(headType))}>
                    {i18n._('key-CncLaser/MainToolBar-Undo')}
                </button>
                <button type="button" style={button} disabled={opening || !history.canRedo} onClick={() => dispatch(editorActions.redo(headType))}>
                    {i18n._('key-CncLaser/MainToolBar-Redo')}
                </button>
            </div>
            {saved < 0 && <div>{i18n._('key-CncLaser/History-Unreachable')}</div>}
            <ol style={{ maxHeight: 154, overflow: 'auto', padding: 0, margin: 0 }}>
                {Array.from({ length: history.size() + 1 }, (_, step) => history.size() - step).map(position => (
                    <li
                        key={position}
                        aria-current={position === current ? 'step' : undefined}
                        style={{
                            padding: '3px 6px',
                            listStyle: 'none',
                            background: position === current ? '#e5f1ff' : 'white',
                            color: position > current ? '#6d717a' : '#1f385a'
                        }}
                    >
                        {position} · {i18n._(`key-CncLaser/History-${history.get(position - 1)?.label || 'Initial'}`)}
                        {position === saved && <strong> · {i18n._('key-CncLaser/History-Saved')}</strong>}
                    </li>
                ))}
            </ol>
        </details>
    );
}

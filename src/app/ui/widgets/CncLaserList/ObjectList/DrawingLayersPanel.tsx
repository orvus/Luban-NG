import React, { useState } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { HideNormal, LockNormal, ShowNormal, UnlockNormal } from 'snapmaker-react-icon';
import { v4 as uuid } from 'uuid';

import { actions as editorActions } from '../../../../flux/editor';
import {
    BASE_LAYER, DrawingLayers, drawingLayerOf, LayerChange, LAYER_NAME_LIMIT, layerOnScreen, machiningObjects
} from '../../../../lib/drawing-layers';
import i18n from '../../../../lib/i18n';
import type SvgModel from '../../../../models/SvgModel';
import styles from '../styles.styl';

type Props = {
    headType: 'laser' | 'cnc';
    state: DrawingLayers;
    models: SvgModel[];
    selection: SvgModel[];
    disabled: boolean;
};

const DrawingLayersPanel: React.FC<Props> = ({ headType, state, models, selection, disabled }) => {
    const dispatch = useDispatch();
    const [panel, setPanel] = useState<'layers' | 'work' | null>(null);
    const change = (action: LayerChange) => dispatch(editorActions.changeDrawingLayers(headType, action));
    const active = useSelector(store => machiningObjects<SvgModel>(store[headType].modelGroup.models,
        store[headType].toolPathGroup?.toolPaths || []), shallowEqual);
    const hidden = active.filter(model => !layerOnScreen(state, drawingLayerOf(state, model)));
    const selected = new Set(selection);
    const grouped = new Map(state.layers.map(layer => [layer.id, [] as SvgModel[]]));
    models.forEach(model => grouped.get(drawingLayerOf(state, model).id).push(model));

    const add = () => {
        let n = 1;
        const prefix = i18n._('key-CncLaser/Layers-Layer');
        while (state.layers.some(layer => layer.name === `${prefix} ${n}`)) {
            n++;
        }
        change({ type: 'add', id: uuid(), name: `${prefix} ${n}` });
    };

    return (
        <div className={styles['drawing-layers']}>
            <div className={styles['layer-tabs']}>
                <button type="button" aria-expanded={panel === 'layers'} onClick={() => setPanel(panel === 'layers' ? null : 'layers')}>
                    {i18n._('key-CncLaser/Layers-Layers')} ({state.layers.length})
                </button>
                <button type="button" aria-expanded={panel === 'work'} onClick={() => setPanel(panel === 'work' ? null : 'work')}>
                    {i18n._('key-CncLaser/Layers-Machining')} ({active.length})
                </button>
            </div>
            {hidden.length > 0 && (
                <div role="alert" className={styles['hidden-work']}>
                    <strong>{i18n._('key-CncLaser/Layers-Hidden work')}</strong>
                    <div>{hidden.map(model => model.modelName).join(', ')}</div>
                </div>
            )}
            {panel === 'work' && (
                <div className={styles['layer-info']}>
                    {i18n._('key-CncLaser/Layers-Active paths')}
                    <ul>
                        {active.map(model => (
                            <li key={model.modelID}>
                                {model.modelName} · {drawingLayerOf(state, model).name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {panel === 'layers' && (
                <>
                    <div className={styles['layer-info']}>{i18n._('key-CncLaser/Layers-Explanation')}</div>
                    <button className={styles['add-layer']} type="button" disabled={disabled} onClick={add}>
                        + {i18n._('key-CncLaser/Layers-Add')}
                    </button>
                    {state.layers.map(({ id, color, name, locked }, index) => {
                        const items = grouped.get(id);
                        const selectable = items.some(item => item.visible && !item.locked);
                        const shown = layerOnScreen(state, state.layers[index]);
                        const solo = state.isolated === id;
                        const hasSelection = items.some(item => selected.has(item));
                        const canMove = selection.some(item => drawingLayerOf(state, item).id !== id);
                        const eye = shown ? i18n._('key-CncLaser/Layers-Hide') : i18n._('key-CncLaser/Layers-Show');
                        const lock = locked ? i18n._('key-CncLaser/Layers-Unlock') : i18n._('key-CncLaser/Layers-Lock');
                        return (
                            <fieldset key={id} disabled={disabled} aria-label={name} data-selected={hasSelection}>
                                <div className={styles['layer-row']}>
                                    <input
                                        type="color"
                                        aria-label={i18n._('key-CncLaser/Layers-Color')}
                                        title={i18n._('key-CncLaser/Layers-Color')}
                                        key={`color-${color}`}
                                        defaultValue={color}
                                        ref={input => {
                                            // Native change commits once, after the color dialog closes.
                                            if (input) {
                                                input.onchange = () => change({ type: 'color', id, color: input.value });
                                            }
                                        }}
                                    />
                                    <input
                                        type="text"
                                        aria-label={i18n._('key-CncLaser/Layers-Name')}
                                        title={name}
                                        defaultValue={name}
                                        key={`name-${name}`}
                                        maxLength={LAYER_NAME_LIMIT}
                                        onBlur={event => {
                                            const next = event.target.value.trim() || name;
                                            event.target.value = next;
                                            change({ type: 'rename', id, name: next });
                                        }}
                                        onKeyDown={event => {
                                            event.stopPropagation();
                                            if (event.key === 'Escape') {
                                                event.currentTarget.value = name;
                                            }
                                            if (event.key === 'Enter' || event.key === 'Escape') {
                                                event.currentTarget.blur();
                                            }
                                        }}
                                    />
                                    <span>{items.length}</span>
                                    <button
                                        type="button"
                                        aria-label={eye}
                                        title={eye}
                                        disabled={!!state.isolated}
                                        onClick={() => change({ type: 'visibility', id })}
                                    >
                                        {shown ? <ShowNormal size={18} /> : <HideNormal size={18} />}
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={lock}
                                        title={lock}
                                        aria-pressed={locked}
                                        onClick={() => change({ type: 'lock', id })}
                                    >
                                        {locked ? <LockNormal size={18} /> : <UnlockNormal size={18} />}
                                    </button>
                                    <button
                                        type="button"
                                        title={i18n._('key-CncLaser/Layers-Up')}
                                        aria-label={i18n._('key-CncLaser/Layers-Up')}
                                        disabled={!index}
                                        onClick={() => change({ type: 'order', id, direction: -1 })}
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        title={i18n._('key-CncLaser/Layers-Down')}
                                        aria-label={i18n._('key-CncLaser/Layers-Down')}
                                        disabled={index === state.layers.length - 1}
                                        onClick={() => change({ type: 'order', id, direction: 1 })}
                                    >
                                        ↓
                                    </button>
                                </div>
                                <div className={styles['layer-row']}>
                                    <button type="button" aria-pressed={solo} onClick={() => change({ type: 'isolate', id })}>
                                        {solo ? i18n._('key-CncLaser/Layers-Restore') : i18n._('key-CncLaser/Layers-Isolate')}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={!shown || locked || !selectable}
                                        onClick={() => dispatch(editorActions.selectDrawingLayer(headType, id))}
                                    >
                                        {i18n._('key-CncLaser/Layers-Select')}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={locked || !canMove}
                                        title={i18n._('key-CncLaser/Layers-Move selection')}
                                        onClick={() => change({ type: 'assign', id })}
                                    >
                                        {i18n._('key-CncLaser/Layers-Move')}
                                    </button>
                                    {id !== BASE_LAYER && !items.length && (
                                        <button
                                            type="button"
                                            disabled={locked}
                                            title={i18n._('key-CncLaser/Layers-Remove')}
                                            aria-label={i18n._('key-CncLaser/Layers-Remove')}
                                            onClick={() => change({ type: 'remove', id })}
                                        >
                                            ×
                                        </button>
                                    )}
                                </div>
                            </fieldset>
                        );
                    })}
                </>
            )}
        </div>
    );
};

export default DrawingLayersPanel;

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuid } from 'uuid';
import type { RootState } from '../../flux/index.def';
import { actions as editorActions } from '../../flux/editor';
import { drawingLayerOf, drawingToolsDisabled, layerOnScreen } from '../../lib/drawing-layers';
import i18n from '../../lib/i18n';
import { Anchor, Annotations, measure, Point, sceneFor, snap } from '../../lib/measurements';
import styles from './styles.styl';

type Props = { headType: 'cnc' | 'laser'; size: { x: number; y: number } };
type Result = ReturnType<typeof measure>;
const mm = (value: number) => `${+value.toFixed(3)} mm`;

function label(result: Result) {
    if (!result) return i18n._('key-CncLaser/Measure-Missing');
    const { points, dx, dy, length, angle, radius, ellipse, approximate, centerDistance } = result;
    const prefix = approximate ? '≈ ' : '';
    if (points.length === 3) {
        return angle === undefined ? i18n._('key-CncLaser/Measure-Zero') : `${prefix}${+angle.toFixed(2)}°`;
    }
    if (points.length === 2) {
        const name = centerDistance ? i18n._('key-CncLaser/Measure-Pitch') : 'L';
        return `${prefix}${name} ${mm(length)} · ΔX ${mm(dx)} · ΔY ${mm(dy)}`;
    }
    if (radius) {
        const type = approximate ? i18n._('key-CncLaser/Measure-Approx') : i18n._('key-CncLaser/Measure-Exact');
        return `${type} · Ø ${mm(2 * radius)} · R ${mm(radius)}`;
    }
    if (ellipse) return i18n._('key-CncLaser/Measure-Ellipse');
    return `${prefix}X ${mm(points[0][0])} · Y ${mm(points[0][1])}`;
}

function kind(anchor: Anchor) {
    return {
        free: i18n._('key-CncLaser/Measure-Free'),
        center: i18n._('key-CncLaser/Measure-Center'),
        endpoint: i18n._('key-CncLaser/Measure-Endpoint'),
        intersection: i18n._('key-CncLaser/Measure-Intersection'),
        projection: i18n._('key-CncLaser/Measure-Projection')
    }[anchor.kind];
}

export default function MeasurementOverlay({ headType, size }: Props): React.ReactElement | null {
    const dispatch = useDispatch();
    const group = useSelector(state => state[headType].modelGroup);
    const canvas = useSelector(state => state[headType].contentGroup);
    const layers = useSelector(state => state[headType].modelGroup.drawingLayers);
    const annotations: Annotations = useSelector(state => state[headType].modelGroup.annotations);
    const stamp = useSelector(state => state[headType].renderingTimestamp);
    const disabled = useSelector((state: RootState) => drawingToolsDisabled(state.project.general.opening, state[headType]));
    const [active, setActive] = useState(false);
    const [anchors, setAnchors] = useState<Anchor[]>([]);
    const [hover, setHover] = useState<Anchor>(null);
    const [matrix, setMatrix] = useState<DOMMatrix>(null);
    const overlay = useRef<SVGSVGElement>(null);
    const visible = annotations.visible && annotations.dimensions.length > 0;
    const needed = visible || active;
    const scene = useMemo(() => sceneFor(needed ? group.models : [], model => (
        !layerOnScreen(layers, drawingLayerOf(layers, model)) || model.elem?.style.display === 'none' || model.visible === false
    // Models are mutated in place. The editor publishes its render stamp after each transformation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    )), [group.models, layers, stamp, needed]);
    const reset = useCallback(() => { setAnchors([]); setHover(null); }, []);
    const close = useCallback(() => { reset(); setActive(false); }, [reset]);
    const change = (next: Annotations) => dispatch(editorActions.changeAnnotations(headType, next));

    useEffect(() => {
        if (disabled) close();
    }, [disabled, close]);

    // Only the projection onto the screen changes on pan or zoom. No pixel
    // coordinates or zoom levels are stored in the project's dimensions.
    useEffect(() => {
        if (!needed || !canvas) return undefined;
        let frame: number;
        let previous = '';
        const update = () => {
            const ctm = canvas.getScreenCTM();
            if (ctm && overlay.current) {
                const { left, top } = overlay.current.getBoundingClientRect();
                const values = [ctm.a, ctm.b, ctm.c, ctm.d, ctm.e - left, ctm.f - top];
                const key = values.join(',');
                if (previous !== key) {
                    setMatrix(new DOMMatrix(values));
                    previous = key;
                }
            }
            frame = requestAnimationFrame(update);
        };
        update();
        return () => cancelAnimationFrame(frame);
    }, [canvas, needed]);

    useEffect(() => {
        if (!active || !canvas) return undefined;
        const surface = overlay.current.parentElement;
        const handle = (event: MouseEvent) => {
            if ((event.target as Element).closest('button, input, [data-measure-panel]') || event.button > 0) return;
            const ctm = canvas.getScreenCTM();
            if (!ctm) return;
            event.stopPropagation();
            const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
            const ref = snap(scene, [p.x - size.x, size.y - p.y], 8 / Math.hypot(ctm.a, ctm.b), event.shiftKey);
            setHover(ref);
            if (event.type === 'mousedown') {
                event.preventDefault();
                setAnchors(previous => (previous.length === 3 ? [ref] : [...previous, ref]));
            }
        };
        const key = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                close();
            }
        };
        surface.addEventListener('mousemove', handle, true);
        surface.addEventListener('mousedown', handle, true);
        window.addEventListener('keydown', key, true);
        return () => {
            surface.removeEventListener('mousemove', handle, true);
            surface.removeEventListener('mousedown', handle, true);
            window.removeEventListener('keydown', key, true);
        };
    }, [active, canvas, scene, size.x, size.y, close]);

    const current = anchors.length ? measure(scene, anchors) : null;
    const hovered = hover && measure(scene, [hover]);
    const saved = annotations.dimensions.map(d => ({ id: d.id, result: measure(scene, d.anchors) }));
    const missing = needed ? saved.filter(d => !d.result).length : 0;
    const save = () => {
        change({ visible: true, dimensions: [...annotations.dimensions, { id: uuid(), anchors }] });
        reset();
    };
    const project = ([x, y]: Point) => new DOMPoint(size.x + x, size.y - y).matrixTransform(matrix);
    const render = (id: string, result: Result, color: string) => {
        if (!matrix || !result || result.hidden) return null;
        const points = result.points.map(project);
        const first = points[0];
        return (
            <g key={id} fill={color}>
                <polyline stroke={color} fill="none" strokeWidth="1.5" points={points.map(p => `${p.x},${p.y}`).join(' ')} />
                {points.map(p => <circle key={`${p.x}/${p.y}`} cx={p.x} cy={p.y} r="4" stroke="white" />)}
                {id !== 'hover' && (
                    <text x={first.x + 8} y={first.y - 30} paintOrder="stroke" stroke="white" strokeWidth="3" fontSize="13">
                        {label(result)}
                    </text>
                )}
            </g>
        );
    };
    return (
        <>
            <svg ref={overlay} className={styles['measure-overlay']} aria-hidden="true">
                {visible && saved.map(d => render(d.id, d.result, '#00656c'))}
                {active && render('current', current, '#1648bc')}
                {active && render('hover', hovered, '#d85109')}
            </svg>
            <div className={styles['measure-panel']} data-measure-panel="">
                <button type="button" disabled={disabled} aria-pressed={active} onClick={() => (active ? close() : setActive(true))}>
                    {i18n._('key-CncLaser/Measure-Tool')}
                    {missing > 0 && ` ⚠ ${missing}`}
                </button>
                {active && (
                    <div className={styles['measure-details']}>
                        <div>{i18n._('key-CncLaser/Measure-Help')}</div>
                        {group.models.some(model => model.snapGeometry?.truncated) && <div>{i18n._('key-CncLaser/Measure-Truncated')}</div>}
                        <div>{hover && hovered && `${kind(hover)} · ${label(hovered)}`}</div>
                        <strong>{anchors.length > 0 && label(current)}</strong>
                        <div>
                            <button type="button" onClick={reset}>{i18n._('key-CncLaser/Measure-Reset')}</button>
                            <button
                                type="button"
                                onClick={save}
                                disabled={!current || (anchors.length === 3 && current.angle === undefined)
                                || (anchors.length === 1 && !current.radius)}
                            >
                                {i18n._('key-CncLaser/Measure-Save')}
                            </button>
                        </div>
                        <label>
                            <input
                                type="checkbox"
                                checked={annotations.visible}
                                onChange={event => change({ ...annotations, visible: event.target.checked })}
                            />
                            {' '}{i18n._('key-CncLaser/Measure-Annotations')} ({saved.length})
                        </label>
                        <div style={{ maxHeight: 125, overflowY: 'auto' }}>
                            {saved.map(({ id, result }) => (
                                <div key={id}>
                                    <button
                                        type="button"
                                        aria-label={i18n._('key-CncLaser/Measure-Remove')}
                                        onClick={() => change({ ...annotations, dimensions: annotations.dimensions.filter(d => d.id !== id) })}
                                    >×
                                    </button>
                                    {label(result)}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

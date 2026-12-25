import palette from './AutoCadColorIndex';
import { arc, DXF_TOLERANCE_MM, Point, segment, spline } from './curves';

export const drawingUnits = [
    { code: 4, name: 'mm', mm: 1 }, { code: 1, name: 'in', mm: 25.4 },
    { code: 5, name: 'cm', mm: 10 }, { code: 6, name: 'm', mm: 1000 },
    { code: 2, name: 'ft', mm: 304.8 }, { code: 10, name: 'yd', mm: 914.4 },
    { code: 9, name: 'mil', mm: 0.0254 }, { code: 13, name: 'μm', mm: 0.001 },
    { code: 14, name: 'dm', mm: 100 }
];

type Field = [number, string];
type Entity = { type: string; fields: Field[]; vertices?: Entity[] };
type Bounds = [number, number, number, number];
type Group = { id: string; layer: string; color: string; bounds: Bounds; count: number; hidden: boolean };
type Geometry = Group & { contours: { points: Point[]; closed: boolean }[] };
export type DxfSummary = { unit: number; groups: Group[]; skipped: [string, number][]; offPlane: [string, number][] };
export type DxfSelection = { unit: number; ids: string[]; exclude3D: boolean };

const field = (e: Entity, code: number) => e.fields.find(([k]) => k === code)?.[1];
const num = (e: Entity, code: number, fallback = 0) => Number(field(e, code) ?? fallback);
const all = (e: Entity, code: number) => e.fields.filter(([k]) => k === code).map(([, v]) => Number(v));
const xy = (e: Entity, offset = 0): Point => [num(e, 10 + offset), num(e, 20 + offset)];
const radians = (n: number) => n * Math.PI / 180;
const unitScale = (code: number) => drawingUnits.find(u => u.code === code)?.mm;
const limit = () => { throw new RangeError('DXF complexity limit'); };

function readDrawing(text: string) {
    if (text.length > 24000000 || text.includes('\0')) throw new Error('DXF ASCII');
    const lines = text.trimEnd().split(/\r\n?|\n/);
    if (lines.length > 1600000) limit();
    const records: Entity[] = [];
    let unit = 0;
    for (let i = 0; i + 1 < lines.length; i += 2) {
        const code = Number(lines[i].trim());
        const value = lines[i + 1].trim();
        if (code === 0) {
            records.push({ type: value, fields: [] });
        } else if (records.length && code !== 999) {
            records[records.length - 1].fields.push([code, value]);
        }
    }

    const layers = new Map<string, Entity>();
    const blocks = new Map<string, { origin: Point; entities: Entity[] }>();
    const entities: Entity[] = [];
    let section = '';
    let target: Entity[] = null;
    let polyline: Entity = null;
    for (const e of records) {
        if (e.type === 'SECTION') {
            section = field(e, 2);
            target = section === 'ENTITIES' ? entities : null;
            if (section === 'HEADER') {
                const index = e.fields.findIndex(([k, v]) => k === 9 && v === '$INSUNITS');
                if (index >= 0 && e.fields[index + 1]?.[0] === 70) unit = Number(e.fields[index + 1][1]) || 0;
            }
        } else if (e.type === 'ENDSEC' || e.type === 'ENDBLK') {
            target = null;
            polyline = null;
        } else if (section === 'TABLES' && e.type === 'LAYER') {
            layers.set(field(e, 2)?.toUpperCase(), e);
        } else if (section === 'BLOCKS' && e.type === 'BLOCK') {
            target = [];
            blocks.set(field(e, 2)?.toUpperCase(), { origin: xy(e), entities: target });
        } else if (target) {
            if (e.type === 'VERTEX' && polyline) {
                polyline.vertices.push(e);
            } else if (e.type === 'SEQEND') {
                polyline = null;
            } else {
                if (e.type === 'POLYLINE') {
                    e.vertices = [];
                    polyline = e;
                }
                target.push(e);
            }
        }
    }
    return { blocks, layers, entities, unit };
}

function outsidePlane(e: Entity): boolean {
    return e.fields.some(([k, v]) => ((k >= 30 && k <= 39) || k === 210 || k === 220) && Number(v) !== 0)
        || num(e, 230, 1) !== 1 || (e.type === 'POLYLINE' && Boolean(num(e, 70) & 88))
        || Boolean(e.vertices?.some(outsidePlane));
}

function colorOf(e: Entity, inherited: number, byLayer: number) {
    const index = Math.abs(num(e, 62, 256));
    return num(e, 420, index === 0 ? inherited : palette[index] ?? byLayer);
}

function vertices(e: Entity) {
    if (e.vertices) return e.vertices.map(v => ({ at: xy(v), bulge: num(v, 42) }));
    const points: { at: Point; bulge: number }[] = [];
    for (const [k, v] of e.fields) {
        if (k === 10) points.push({ at: [Number(v), NaN], bulge: 0 });
        const point = points[points.length - 1];
        if (point && k === 20) point.at[1] = Number(v);
        if (point && k === 42) point.bulge = Number(v);
    }
    return points;
}

function trace(e: Entity, tolerance: number, append: (p: Point) => void) {
    if (e.type === 'LINE') {
        append(xy(e));
        append(xy(e, 1));
        return false;
    }
    if (e.type === 'CIRCLE' || e.type === 'ARC') {
        const [x, y] = xy(e);
        const radius = num(e, 40);
        const start = radians(num(e, 50));
        const full = e.type === 'CIRCLE';
        const sweep = full ? 360 : ((num(e, 51) - num(e, 50)) % 360 + 360) % 360;
        append([x + radius * Math.cos(start), y + radius * Math.sin(start)]);
        arc([x, y], radius, start, radians(sweep), tolerance, append);
        return full;
    }
    const closed = Boolean(num(e, 70) & 1);
    const points = vertices(e);
    if (points.length < 2) throw new Error('vertices');
    if (e.type === 'SPLINE') {
        spline(points.map(p => p.at), num(e, 71), all(e, 40), all(e, 41), tolerance, append);
    } else {
        append(points[0].at);
        for (let i = 1; i < points.length + Number(closed); i++) {
            const previous = points[i - 1];
            segment(previous.at, points[i % points.length].at, previous.bulge, tolerance, append);
        }
    }
    return closed;
}

type Frame = {
    map: (p: Point) => Point;
    stretch: number;
    layer: string;
    color: number;
    hidden: boolean;
    stack: string[];
};

export function parseDrawing(text: string, selectedUnit?: number) {
    const { blocks, layers, entities, unit } = readDrawing(text);
    const mm = unitScale(selectedUnit ?? unit) || 1;
    const groups = new Map<string, Geometry>();
    const skipped = new Map<string, number>();
    const offPlane = new Map<string, number>();
    const skip = (key: string, list = skipped) => list.set(key, (list.get(key) || 0) + 1);
    let remaining = 100000;
    let pointsLeft = 300000;
    function visit(e: Entity, frame: Frame) {
        if (--remaining < 0) limit();
        if (outsidePlane(e)) {
            skip(e.type, offPlane);
            return;
        }
        if (num(e, 67) || !['LINE', 'ARC', 'CIRCLE', 'LWPOLYLINE', 'POLYLINE', 'SPLINE', 'INSERT'].includes(e.type)) {
            skip(e.type);
            return;
        }
        const ownLayer = field(e, 8) || '0';
        const layer = ownLayer === '0' ? frame.layer : ownLayer;
        const table = layers.get(layer.toUpperCase());
        const hidden = frame.hidden || num(e, 60) !== 0 || num(e, 62) < 0
            || Boolean(table && (num(table, 62) < 0 || (num(table, 70) & 1)));
        const color = colorOf(e, frame.color, table ? colorOf(table, 0, 0) : 0);
        if (e.type === 'INSERT') {
            const name = field(e, 2)?.toUpperCase();
            const block = blocks.get(name);
            if (!block || frame.stack.length >= 24 || frame.stack.includes(name)) {
                skip(`INSERT · ${name || '?'}`);
                return;
            }
            const [x, y] = xy(e);
            const [ox, oy] = block.origin;
            const sx = num(e, 41, 1);
            const sy = num(e, 42, 1);
            const angle = radians(num(e, 50));
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const cols = num(e, 70, 1);
            const rows = num(e, 71, 1);
            if (!sx || !sy || !Number.isSafeInteger(rows * cols) || cols < 1 || rows < 1 || rows * cols > remaining) limit();
            const stretch = frame.stretch * Math.max(Math.abs(sx), Math.abs(sy));
            for (let row = 0; row < rows; row++) {
                for (let col = 0; col < cols; col++) {
                    if (--remaining < 0) limit();
                    const dx = col * num(e, 44);
                    const dy = row * num(e, 45);
                    const map = ([a, b]: Point): Point => {
                        const u = (a - ox) * sx + dx;
                        const v = (b - oy) * sy + dy;
                        return frame.map([x + u * cos - v * sin, y + u * sin + v * cos]);
                    };
                    const child = { map, stretch, layer, hidden, color, stack: [...frame.stack, name] };
                    block.entities.forEach(item => visit(item, child));
                }
            }
            return;
        }
        const points: Point[] = [];
        try {
            const closed = trace(e, DXF_TOLERANCE_MM / (mm * frame.stretch), p => {
                if (--pointsLeft < 0) limit();
                const mapped = frame.map(p);
                if (!mapped.every(v => Number.isFinite(v) && Math.abs(v * mm) <= 1e8)) throw new Error('coordinate');
                points.push(mapped);
            });
            if (points.length < 2) throw new Error('empty');
            const hex = `#${(color & 0xffffff).toString(16).padStart(6, '0')}`;
            const id = JSON.stringify([layer, hex, hidden]);
            const group: Geometry = groups.get(id) || {
                id, layer, color: hex, bounds: [Infinity, Infinity, -Infinity, -Infinity], count: 0, hidden, contours: []
            };
            for (const [x, y] of points) {
                const b = group.bounds;
                b[0] = Math.min(b[0], x);
                b[1] = Math.min(b[1], y);
                b[2] = Math.max(b[2], x);
                b[3] = Math.max(b[3], y);
            }
            group.count++;
            group.contours.push({ points, closed });
            groups.set(id, group);
        } catch (error) {
            if (error instanceof RangeError) throw error;
            skip(e.type);
        }
    }
    entities.forEach(e => visit(e, { map: p => p, stretch: 1, layer: '0', color: 0, hidden: false, stack: [] }));
    const geometry = [...groups.values()];
    const summary: DxfSummary = {
        unit,
        groups: geometry.map(({ id, layer, color, bounds, count, hidden }) => ({ id, layer, color, bounds, count, hidden })),
        skipped: [...skipped],
        offPlane: [...offPlane]
    };
    return { summary, geometry };
}

export function previewDrawing(summary: DxfSummary, selection: DxfSelection) {
    const mm = unitScale(selection.unit);
    const ids = new Set(selection.ids);
    const groups = summary.groups.filter(g => ids.has(g.id));
    if (!mm || !groups.length) return null;
    const [left, bottom, right, top] = groups.reduce(([x1, y1, x2, y2], { bounds: [a, b, c, d] }) => [
        Math.min(a, x1), Math.min(b, y1), Math.max(c, x2), Math.max(d, y2)
    ], groups[0].bounds);
    const ref = groups[0];
    const witness = Math.max(ref.bounds[2] - ref.bounds[0], ref.bounds[3] - ref.bounds[1]);
    return { width: (right - left) * mm, height: (top - bottom) * mm, left, top, mm, witness, ref };
}

export function renderDrawing(text: string, selection: DxfSelection) {
    const { summary, geometry } = parseDrawing(text, selection.unit);
    const plan = previewDrawing(summary, selection);
    if (!plan || (summary.offPlane.length && selection.exclude3D !== true)) throw new Error('DXF selection');
    const { left, top, mm } = plan;
    // A single horizontal or vertical line still needs a non-empty viewport.
    const width = Math.max(plan.width, 0.001);
    const height = Math.max(plan.height, 0.001);
    const ids = new Set(selection.ids);
    const body = geometry.filter(g => ids.has(g.id)).map((group, i) => {
        const label = group.layer.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        const paths = group.contours.map(({ points, closed }) => {
            const coords = points.map(([x, y]) => `${((x - left) * mm).toFixed(6)},${((top - y) * mm).toFixed(6)}`);
            return `<path fill="none" stroke="${group.color}" d="M${coords.join(' L')}${closed ? ' Z' : ''}"/>`;
        });
        return `<g id="dxf-${i}" inkscape:label="${label}">${paths.join('')}</g>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}">${body.join('')}</svg>`;
}

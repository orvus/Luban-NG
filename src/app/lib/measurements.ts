import svgPath from 'svgpath';

export type Point = [number, number];
type Ellipse = { center: Point; u: Point; v: Point };
type SnapPath = { points: Point[]; closed?: boolean; id?: string; ellipse?: Ellipse; approximate?: boolean };
export type SnapGeometry = { paths: SnapPath[]; truncated?: boolean };
type Model = {
    modelID: string;
    visible?: boolean;
    sourceWidth: number;
    sourceHeight: number;
    type?: string;
    elem?: SVGGraphicsElement;
    transformation: {
        width: number; height: number; positionX: number; positionY: number;
        rotationZ?: number; scaleX?: number; scaleY?: number;
    };
    snapGeometry?: SnapGeometry;
};
type Target = { center?: boolean; point: Point; approximate?: boolean; radius?: number; ellipse?: boolean; hidden?: boolean };
type Segment = { a: Point; b: Point; key: string; approximate?: boolean; hidden?: boolean };
export type Scene = { points: Map<string, Target>; segments: Map<string, Segment> };
export type Anchor = {
    kind: 'free' | 'endpoint' | 'center' | 'projection' | 'intersection';
    key?: string; other?: string; t?: number; point?: Point;
};
export type Dimension = { id: string; anchors: Anchor[] };
export type Annotations = { visible: boolean; dimensions: Dimension[] };

function validPoint(point: Point) {
    return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);
}

function validAnchor(anchor: Anchor) {
    if (anchor?.kind === 'free') return validPoint(anchor.point);
    if (typeof anchor?.key !== 'string') return false;
    if (anchor.kind === 'intersection') return typeof anchor.other === 'string';
    if (anchor.kind === 'projection') return Number.isFinite(anchor.t) && anchor.t >= 0 && anchor.t <= 1;
    return anchor.kind === 'endpoint' || anchor.kind === 'center';
}

export function readAnnotations(input?: Annotations): Annotations {
    const dimensions = Array.isArray(input?.dimensions) ? input.dimensions.filter(d => (
        typeof d?.id === 'string' && Array.isArray(d.anchors) && d.anchors.length >= 1 && d.anchors.length <= 3
        && d.anchors.every(validAnchor)
    )) : [];
    return { visible: input?.visible !== false, dimensions };
}

const difference = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const distance = (a: Point, b: Point) => Math.hypot(...difference(a, b));
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const cross = (a: Point, b: Point) => a[0] * b[1] - a[1] * b[0];
const interpolate = ({ a, b }: Segment, t: number): Point => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];

function nativePath(model: Model): SnapPath[] {
    const d = model.elem?.getAttribute('d');
    if (!d) return [];
    const box = model.elem.getBBox();
    const paths: SnapPath[] = [];
    let points: Point[];
    svgPath(d).abs().unshort().iterate(([cmd, ...args]) => {
        if (cmd === 'M') {
            points = [];
            paths.push({ points });
        }
        if (!points) return;
        const previous = points[points.length - 1];
        if (cmd === 'Z') {
            points.push(points[0]);
            paths[paths.length - 1].closed = true;
        } else {
            const x = cmd === 'V' ? previous[0] : (args[0] - box.x) / (box.width || 1);
            const y = cmd === 'H' ? previous[1] : (args[args.length - 1] - box.y) / (box.height || 1);
            points.push([box.width ? x : 0.5, box.height ? y : 0.5]);
        }
    });
    return paths;
}

function localPaths(model: Model): SnapPath[] {
    if (model.snapGeometry) return Array.isArray(model.snapGeometry.paths) ? model.snapGeometry.paths.filter(Boolean) : [];
    if (model.type === 'path') {
        const d = model.elem?.getAttribute('d');
        if (!d) return [];
        if (!/[acqst]/i.test(d)) return nativePath(model);
        const path = model.elem as SVGPathElement;
        const box = path.getBBox();
        const length = path.getTotalLength();
        if (!length || !box.width || !box.height || (d.match(/m/gi) || []).length > 1) return [];
        const points: Point[] = [];
        for (let i = 0; i <= 128; i++) {
            const point = path.getPointAtLength(length * i / 128);
            points.push([(point.x - box.x) / box.width, (point.y - box.y) / box.height]);
        }
        return [{ points, closed: /z/i.test(d), approximate: true }];
    }
    if (model.type === 'circle' || model.type === 'ellipse') {
        return [{ points: [], ellipse: { center: [0.5, 0.5], u: [0.5, 0], v: [0, 0.5] } }];
    }
    if (model.type !== 'rect' && model.type !== 'image') return [];
    return [{ points: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], closed: true }];
}

function circleRadius(u: Point, v: Point) {
    const ru = Math.hypot(...u);
    const rv = Math.hypot(...v);
    if (ru > 0 && Math.abs(ru - rv) <= ru * 1e-7 && Math.abs(dot(u, v)) <= ru * rv * 1e-7) return ru;
    return undefined;
}

// All values are in physical work coordinates. Scale magnitude is already in width and height.
export function sceneFor(models: Model[], hidden: (model: Model) => boolean = () => false): Scene {
    const scene: Scene = { points: new Map(), segments: new Map() };
    for (const model of models) {
        const { positionX, positionY, width, height, rotationZ = 0, scaleX = 1, scaleY = 1 } = model.transformation;
        const w = model.snapGeometry ? model.sourceWidth : 1;
        const h = model.snapGeometry ? model.sourceHeight : 1;
        if (!(w > 0 && h > 0)) continue;
        const sin = Math.sin(rotationZ);
        const cos = Math.cos(rotationZ);
        const vector = ([x, y]: Point): Point => {
            const dx = x * width * Math.sign(scaleX) / w;
            const dy = -y * height * Math.sign(scaleY) / h;
            return [dx * cos - dy * sin, dy * cos + dx * sin];
        };
        const transform = ([x, y]: Point): Point => {
            const [dx, dy] = vector([x - w / 2, y - h / 2]);
            return [positionX + dx, positionY + dy];
        };
        const invisible = hidden(model);
        localPaths(model).forEach(({ points, ellipse, approximate, closed, id }, index) => {
            if (!Array.isArray(points) || !points.every(validPoint)) return;
            // Topology changes must not silently retarget a saved vertex to its neighbour.
            const key = JSON.stringify([model.modelID, id, index, points.length]);
            const world = points.map(transform);
            if (ellipse && [ellipse.center, ellipse.u, ellipse.v].every(validPoint)) {
                const radius = circleRadius(vector(ellipse.u), vector(ellipse.v));
                scene.points.set(key, { center: true, point: transform(ellipse.center), radius, ellipse: true, hidden: invisible });
            } else if (closed && points.length > 2) {
                const center: Point = [0, 0];
                const vertices = world.slice(0, -1);
                for (const p of vertices) {
                    center[0] += p[0] / vertices.length;
                    center[1] += p[1] / vertices.length;
                }
                // A flattened curve can only give an approximate circle.
                const r = distance(vertices[0], center);
                const circular = approximate && r > 0 && vertices.length >= 8
                    && vertices.every(p => Math.abs(distance(center, p) - r) < 0.001 * r);
                scene.points.set(key, { center: true, point: center, radius: circular ? r : undefined, approximate, hidden: invisible });
            }
            world.forEach((point, i) => {
                const ref = `${key}/${i}`;
                if (!ellipse) scene.points.set(ref, { point, approximate, hidden: invisible });
                if (i > 0 && distance(point, world[i - 1]) > 1e-10) {
                    scene.segments.set(ref, { a: world[i - 1], b: point, key: ref, approximate, hidden: invisible });
                }
            });
        });
    }
    return scene;
}

function intersection(first: Segment, second: Segment): Point | null {
    if (!first || !second) return null;
    const u = difference(first.b, first.a);
    const v = difference(second.b, second.a);
    const delta = difference(second.a, first.a);
    const divisor = cross(u, v);
    if (Math.abs(divisor) < 1e-12) return null;
    const t = cross(delta, v) / divisor;
    const s = cross(delta, u) / divisor;
    if (t <= 0 || t >= 1 || s <= 0 || s >= 1) return null;
    return interpolate(first, t);
}

export function resolveAnchor(scene: Scene, ref: Anchor): Target | null {
    if (ref.kind === 'free') return { point: ref.point };
    if (ref.kind === 'center' || ref.kind === 'endpoint') return scene.points.get(ref.key) || null;
    const first = scene.segments.get(ref.key);
    if (!first) return null;
    if (ref.kind === 'projection') {
        return { point: interpolate(first, ref.t), approximate: first.approximate, hidden: first.hidden };
    }
    const second = scene.segments.get(ref.other);
    const point = intersection(first, second);
    return point && { point, approximate: first.approximate || second.approximate, hidden: first.hidden || second.hidden };
}

export function snap(scene: Scene, point: Point, tolerance: number, free = false): Anchor {
    const raw: Anchor = { kind: 'free', point };
    if (free) return raw;
    let best = tolerance;
    let picked = raw;
    scene.points.forEach((target, key) => {
        const d = distance(point, target.point);
        if (!target.hidden && d < best) {
            picked = { kind: target.center ? 'center' : 'endpoint', key };
            best = d;
        }
    });
    const nearby: Segment[] = [];
    let projected = raw;
    let nearest = tolerance;
    for (const segment of scene.segments.values()) {
        if (segment.hidden) continue;
        const u = difference(segment.b, segment.a);
        const t = dot(difference(point, segment.a), u) / dot(u, u);
        if (t < 0 || t > 1) continue;
        const d = distance(point, interpolate(segment, t));
        if (d > tolerance) continue;
        if (d < nearest) {
            nearest = d;
            projected = { kind: 'projection', key: segment.key, t };
        }
        // Bound pair checks for very dense hatching.
        if (nearby.length >= 64) continue;
        for (const other of nearby) {
            const hit = intersection(segment, other);
            if (hit && distance(point, hit) < best) {
                best = distance(point, hit);
                picked = { kind: 'intersection', key: segment.key, other: other.key };
            }
        }
        nearby.push(segment);
    }
    return picked === raw ? projected : picked;
}

export function measure(scene: Scene, anchors: Anchor[]) {
    const targets = anchors.map(ref => resolveAnchor(scene, ref));
    if (targets.some(t => !t)) return null;
    const points = targets.map(t => t.point);
    const [a, b, c] = points;
    const [dx, dy] = b ? difference(b, a) : [0, 0];
    const length = Math.hypot(dx, dy);
    let angle: number;
    if (c && length > 0 && distance(b, c) > 0) {
        const u = difference(a, b);
        const v = difference(c, b);
        angle = Math.atan2(Math.abs(cross(u, v)), dot(u, v)) * 180 / Math.PI;
    }
    return {
        points,
        dx,
        dy,
        length,
        angle,
        centerDistance: anchors.length === 2 && anchors.every(ref => ref.kind === 'center'),
        radius: targets[0]?.radius,
        ellipse: targets[0]?.ellipse,
        approximate: targets.some(t => t.approximate),
        hidden: targets.some(t => t.hidden)
    };
}

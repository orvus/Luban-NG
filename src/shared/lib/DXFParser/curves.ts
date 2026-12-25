export type Point = [number, number];
type Weighted = [number, number, number];
type Append = (point: Point) => void;

export const DXF_TOLERANCE_MM = 0.005;

// Sagitta bound in drawing units. The caller accounts for the complete
// INSERT chain, including anisotropic scale, before computing the tolerance.
export function arc(center: Point, radius: number, start: number, sweep: number, tolerance: number, append: Append) {
    if (!(radius > 0) || !sweep || !Number.isFinite(sweep + radius)) throw new Error('arc');
    const step = 4 * Math.asin(Math.sqrt(Math.min(1, tolerance / (2 * radius))));
    const count = 4 * Math.ceil(Math.abs(sweep) / Math.min(step, Math.PI / 4) / 4);
    if (!Number.isFinite(count)) throw new Error('radius');
    for (let i = 1; i <= count; i++) {
        const angle = start + sweep * i / count;
        append([center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)]);
    }
}

export function segment(a: Point, b: Point, bulge: number, tolerance: number, append: Append) {
    if (!bulge) {
        append(b);
        return;
    }
    const offset = (1 / bulge - bulge) / 4;
    const center: Point = [
        (a[0] + b[0]) / 2 - (b[1] - a[1]) * offset,
        (a[1] + b[1]) / 2 + (b[0] - a[0]) * offset
    ];
    const dx = a[0] - center[0];
    const dy = a[1] - center[1];
    arc(center, Math.hypot(dx, dy), Math.atan2(dy, dx), 4 * Math.atan(bulge), tolerance, append);
}

function mix(a: Weighted, b: Weighted, t: number): Weighted {
    return [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t];
}

function project([x, y, w]: Weighted): Point {
    return [x / w, y / w];
}

// Positive weights keep the rational curve inside its projected control hull.
function flatten(net: Weighted[], tolerance: number, append: Append, depth = 0) {
    const [x, y] = project(net[0]);
    const end = project(net[net.length - 1]);
    const dx = end[0] - x;
    const dy = end[1] - y;
    if (net.every(p => {
        const [u, v] = project(p);
        const t = Math.max(0, Math.min(1, ((u - x) * dx + (v - y) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(u - x - t * dx, v - y - t * dy) <= tolerance;
    })) {
        append(end);
        return;
    }
    if (depth >= 24) throw new Error('spline depth');
    const left = [];
    const right = [];
    let row = net;
    while (row.length) {
        left.push(row[0]);
        right.unshift(row[row.length - 1]);
        const next: Weighted[] = [];
        for (let i = 1; i < row.length; i++) next.push(mix(row[i - 1], row[i], 0.5));
        row = next;
    }
    flatten(left, tolerance, append, depth + 1);
    flatten(right, tolerance, append, depth + 1);
}

// Convert each nonempty knot span to a rational Bézier by evaluating the
// de Boor recursion with repeated left/right endpoints (polar form).
export function spline(points: Point[], degree: number, knots: number[], weights: number[], tolerance: number, append: Append) {
    if (!Number.isInteger(degree) || degree < 1 || degree > 12 || degree >= points.length
        || knots.length !== points.length + degree + 1 || knots.some((v, i) => !Number.isFinite(v) || v < knots[i - 1])
        || (weights.length && weights.length !== points.length) || weights.some(v => !(v > 0))) {
        throw new Error('spline');
    }
    const net = points.map(([x, y], i): Weighted => {
        const w = weights[i] ?? 1;
        return [x * w, y * w, w];
    });
    let started = false;
    for (let span = degree; span < points.length; span++) {
        const a = knots[span];
        const b = knots[span + 1];
        if (b === a) continue;
        if (started && knots[span - degree] === a) throw new Error('disconnected spline');
        const curve: Weighted[] = [];
        for (let k = 0; k <= degree; k++) {
            const row = net.slice(span - degree, span + 1);
            for (let r = 1; r <= degree; r++) {
                const t = r <= k ? b : a;
                for (let j = degree; j >= r; j--) {
                    const i = span - degree + j;
                    row[j] = mix(row[j - 1], row[j], (t - knots[i]) / (knots[i + degree - r + 1] - knots[i]));
                }
            }
            curve.push(row[degree]);
        }
        if (!started) append(project(curve[0]));
        started = true;
        flatten(curve, tolerance, append);
    }
}

// The order of the two axes defines positive rotation about the plane normal.
const planes = {
    G17: ['X', 'Y', 'I', 'J'],
    G18: ['Z', 'X', 'K', 'I'],
    G19: ['Y', 'Z', 'J', 'K']
} as const;
export type Plane = keyof typeof planes;
export type Axis = 'X' | 'Y' | 'Z' | 'B';
export type Coordinates = Record<Axis, number | null>;
const tau = Math.PI * 2;

function positive(angle: number) {
    return (angle % tau + tau) % tau;
}

// Arguments and results are in work coordinates (mm), angles in radians.
// A negative R requests the long arc. I/J/K describe a centre in the current plane.
export function resolveArc(plane: Plane, cw: boolean, start: Coordinates, end: Coordinates,
    args: Record<string, number>, scale: number, absoluteCentre: boolean) {
    const [u, v, i, j] = planes[plane];
    const x = start[u];
    const y = start[v];
    const ex = end[u];
    const ey = end[v];
    if ([x, y, ex, ey].includes(null) || ['I', 'J', 'K'].some(k => k !== i && k !== j && k in args)) {
        return null;
    }
    const sign = cw ? -1 : 1;
    let cx: number;
    let cy: number;
    if ('R' in args) {
        const r = args.R * scale;
        const chord = Math.hypot(ex - x, ey - y);
        if (!chord || !r || chord > 2 * Math.abs(r) || i in args || j in args) return null;
        const k = sign * Math.sign(r) * Math.sqrt(r * r - (chord / 2) ** 2) / chord;
        cx = (x + ex) / 2 - (ey - y) * k;
        cy = (y + ey) / 2 + (ex - x) * k;
    } else {
        if (!(i in args || j in args) || (absoluteCentre && !(i in args && j in args))) return null;
        cx = (absoluteCentre ? 0 : x) + (args[i] ?? 0) * scale;
        cy = (absoluteCentre ? 0 : y) + (args[j] ?? 0) * scale;
    }
    const radius = Math.hypot(x - cx, y - cy);
    // Allow one hundredth of a mm for rounded endpoints, not an arbitrary ellipse.
    if (!radius || !Number.isFinite(radius) || Math.abs(Math.hypot(ex - cx, ey - cy) - radius) > 0.01) return null;
    const angle = Math.atan2(y - cy, x - cx);
    const sweep = (x === ex && y === ey) ? tau : positive(sign * (Math.atan2(ey - cy, ex - cx) - angle));
    if (!sweep) return null;
    const xs = [x, ex];
    const ys = [y, ey];
    for (let n = 0; n < 4; n++) {
        const a = n * Math.PI / 2;
        if (positive(sign * (a - angle)) <= sweep) {
            xs.push(cx + radius * [1, 0, -1, 0][n]);
            ys.push(cy + radius * [0, 1, 0, -1][n]);
        }
    }
    return {
        plane,
        centre: { [u]: cx, [v]: cy },
        radius,
        sweepRadians: sign * sweep,
        bounds: { [u]: [Math.min(...xs), Math.max(...xs)], [v]: [Math.min(...ys), Math.max(...ys)] }
    };
}

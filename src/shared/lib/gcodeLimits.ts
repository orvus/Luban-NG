import type { Axis, Coordinates } from './gcodeArc';
import type { TraceEvent } from './gcodeTrace';

type Range = { min: number; max: number };
type Limits = Partial<Record<Axis, Range>>;
type DepthRule = { through: boolean; overcut?: number };

export interface Inspection {
    // All limits apply to the tool point. XYZ are mm, B is continuous degrees.
    machine: Limits;
    work: Limits;
    origin: Partial<Coordinates>; // starting work zero expressed in machine coordinates
    stock?: { surface: number; thickness: number; operations?: Record<string, DepthRule> };
}

export interface Discrepancy {
    line: number;
    operation: string | null;
    frame: string | null;
    space: 'work' | 'machine' | 'program';
    axis: Axis | null;
    unit: 'mm' | '°' | null;
    value: number | null;
    limit: number | null;
    issue: 'min' | 'max' | 'unknown-limit' | 'unknown-position' | 'unknown-motion'
        | 'rapid-below-surface' | 'stock-through' | 'overcut' | 'unknown-depth';
}

// Only compensate for arithmetic noise. Do not round measured geometry to display precision.
const epsilon = 1e-9;
const axes: Axis[] = ['X', 'Y', 'Z', 'B'];

// One pass, no file headers, no accumulation of diagnostics in the checker.
// Callers can stream all discrepancies or retain a bounded sample for display.
export class GcodeLimits {
    public readonly bounds: { machine: Limits; work: Limits } = { machine: {}, work: {} };

    public motions = 0;

    private readonly setup: Inspection;

    public constructor(setup: Inspection) {
        this.setup = setup;
    }

    private depth(event: TraceEvent, z: number, report: (issue: Discrepancy['issue'], value: number, limit: number) => void) {
        const { stock } = this.setup;
        if (!stock) return;
        const { surface, thickness, operations } = stock;
        if (!Number.isFinite(surface)) {
            report('unknown-depth', z, null);
            return;
        }
        if (event.after.motion === 'G0' && z < surface - epsilon) report('rapid-below-surface', z, surface);
        if (!Number.isFinite(thickness) || thickness <= 0) {
            report('unknown-depth', z, null);
            return;
        }
        const bottom = surface - thickness;
        const rule = event.operation && operations && Object.prototype.hasOwnProperty.call(operations, event.operation)
            ? operations[event.operation] : null;
        if (rule?.through !== true || event.after.motion === 'G0') {
            if (z <= bottom + epsilon) report('stock-through', z, bottom);
        } else if (!Number.isFinite(rule.overcut) || rule.overcut < 0) {
            report('unknown-depth', z, null);
        } else if (z < bottom - rule.overcut - epsilon) {
            report('overcut', z, bottom - rule.overcut);
        }
    }

    public check(event: TraceEvent): Discrepancy[] {
        const issues: Discrepancy[] = [];
        const { line, operation, before, after } = event;
        const add = (issue: Discrepancy['issue'], space: Discrepancy['space'], axis: Axis, value: number, limit: number) => {
            const unit = axis === 'B' ? '°' : 'mm';
            issues.push({ line, operation, frame: after.frame, space, axis, issue, value, limit, unit: axis ? unit : null });
        };
        if (!event.determinate) add('unknown-motion', 'program', null, null, null);
        if (event.kind !== 'motion') return issues;
        this.motions++;
        for (const axis of axes) {
            const start = before.position[axis];
            const end = after.position[axis];
            if (axis === 'B' && start === null && end === null && !event.diagnostics.includes('unknown-start-B')) continue;
            const points = event.arc?.bounds[axis] ?? [start, end];
            const known = points.filter(Number.isFinite);
            const offset = after.offset[axis];
            for (const space of ['work', 'machine'] as const) {
                const origin = space === 'machine' ? this.setup.origin?.[axis] : 0;
                const shift = Number.isFinite(offset) && Number.isFinite(origin) ? offset + origin : null;
                const range = this.setup[space]?.[axis];
                const valid = Number.isFinite(range?.min) && Number.isFinite(range?.max) && range.min <= range.max;
                if (!valid) add('unknown-limit', space, axis, null, null);
                if (!Number.isFinite(shift) || known.length !== points.length) add('unknown-position', space, axis, null, null);
                if (!Number.isFinite(shift) || !known.length) continue;
                const min = Math.min(...known) + shift;
                const max = Math.max(...known) + shift;
                if (![min, max].every(Number.isFinite)) {
                    add('unknown-position', space, axis, null, null);
                    continue;
                }
                const prev = this.bounds[space][axis];
                this.bounds[space][axis] = prev ? { min: Math.min(min, prev.min), max: Math.max(max, prev.max) } : { min, max };
                if (valid && min < range.min - epsilon) add('min', space, axis, min, range.min);
                if (valid && max > range.max + epsilon) add('max', space, axis, max, range.max);
                if (space === 'work' && axis === 'Z') this.depth(event, min, (issue, z, limit) => add(issue, space, axis, z, limit));
            }
        }
        return issues;
    }
}

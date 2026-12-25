import { parseTraceLine } from './gcodeTraceLine';
import { resolveArc, Axis, Coordinates, Plane } from './gcodeArc';

const axes: Axis[] = ['X', 'Y', 'Z', 'B'];
const unknown = (): Coordinates => ({ X: null, Y: null, Z: null, B: null });
type Units = 'mm' | 'inch';
type Distance = 'absolute' | 'relative';
type Chunk = string | Uint8Array;

export interface TraceOptions {
    units?: Units;
    distance?: Distance;
    // In mm and degrees, relative to the starting work frame, not machine coordinates.
    position?: Partial<Coordinates>;
    // Translations of G54…G59 origins from the starting work frame, in mm and degrees.
    frames?: Record<string, Partial<Coordinates>>;
    // No implicit assumption that an understood command works on this machine.
    capability?: (command: string) => 'allowed' | 'excluded' | 'unknown';
}

export interface TraceState {
    position: Coordinates;
    offset: Coordinates;
    frame: string | null;
    units: Units | null;
    distance: Distance | null;
    plane: Plane | null;
    absoluteCentre: boolean | null;
    motion: string | null;
    feed: number | null;
    tool: 'M3' | 'M4' | 'M5' | null;
    speed: number | null;
    powerP: number | null;
    operation: string | null;
    ended: boolean;
}

export type TraceEvent = {
    line: number;
    source: string;
    number: number | null;
    operation: string | null;
    commands: string[];
    capability: Record<string, 'allowed' | 'excluded' | 'unknown'>;
    before: TraceState;
    after: TraceState;
    diagnostics: string[];
    kind: 'motion' | 'state' | 'pause' | 'unknown' | 'comment' | 'end';
    arc?: ReturnType<typeof resolveArc>;
    dwellSeconds?: number;
    pause?: string;
    determinate: boolean;
};

function initial(options: TraceOptions = {}): TraceState {
    const position = unknown();
    for (const axis of axes) {
        const value = options.position?.[axis];
        if (Number.isFinite(value)) position[axis] = value;
    }
    return {
        position,
        frame: 'work',
        offset: { X: 0, Y: 0, Z: 0, B: 0 },
        units: options.units ?? null,
        distance: options.distance ?? null,
        motion: null,
        absoluteCentre: false,
        plane: 'G17',
        operation: null,
        tool: null,
        feed: null,
        speed: null,
        powerP: null,
        ended: false
    };
}

function copy(s: TraceState): TraceState {
    return { ...s, position: { ...s.position }, offset: { ...s.offset } };
}

const modes = {
    units: ['G20', 'G21'],
    distance: ['G90', 'G91'],
    centre: ['G90.1', 'G91.1'],
    plane: ['G17', 'G18', 'G19'],
    frame: ['G54', 'G55', 'G56', 'G57', 'G58', 'G59'],
    motion: ['G0', 'G1', 'G2', 'G3', 'G80', 'G92', 'G92.1', 'G4'],
    tool: ['M3', 'M4', 'M5'],
    pause: ['M0', 'M1', 'M600', 'M2', 'M30'],
    feed: ['G94']
};

function invalidate(event: TraceEvent, reason: string) {
    event.determinate = false;
    event.diagnostics.push(reason);
    event.kind = 'unknown';
    // An unsupported block may have changed both position and modal settings.
    event.after = {
        ...initial(),
        operation: event.after.operation,
        ended: event.before.ended,
        frame: null,
        offset: unknown(),
        plane: null,
        absoluteCentre: null
    };
    return event;
}

function interpret(line: number, source: string, previous: TraceState, frames: TraceOptions['frames']): TraceEvent {
    const parsed = parseTraceLine(source);
    const state = copy(previous);
    const operation = parsed.comment?.match(/^(?:operation|toolpath)\s*:\s*(.*)$/i);
    if (operation) state.operation = operation[1].trim() || null;
    const event: TraceEvent = {
        source,
        line,
        number: parsed.number ?? null,
        before: copy(previous),
        after: state,
        operation: state.operation,
        commands: [],
        capability: {},
        diagnostics: [],
        kind: 'comment',
        determinate: true
    };
    if (parsed.error) return invalidate(event, parsed.error);
    if (!parsed.tokens.length) return event;
    if (previous.ended) return invalidate(event, 'after-end');
    event.kind = 'state';
    const args: Record<string, number> = {};
    const groups: Record<string, string> = {};
    for (const [letter, value] of parsed.tokens) {
        if (letter === 'G' || letter === 'M') {
            const cmd = letter + value;
            event.commands.push(cmd);
            const group = Object.keys(modes).find(name => modes[name].includes(cmd));
            if (!group) return invalidate(event, 'unsupported-command');
            if (groups[group]) return invalidate(event, 'conflicting-modes');
            groups[group] = cmd;
        } else {
            if (!'XYZBIJKRFSP'.includes(letter)) return invalidate(event, 'unsupported-word');
            if (letter in args) return invalidate(event, 'duplicate-word');
            args[letter] = value;
        }
    }

    if (groups.units) state.units = groups.units === 'G20' ? 'inch' : 'mm';
    if (groups.distance) state.distance = groups.distance === 'G90' ? 'absolute' : 'relative';
    if (groups.centre) state.absoluteCentre = groups.centre === 'G90.1';
    if (groups.plane) state.plane = groups.plane as Plane;
    const factor = state.units === 'inch' ? 25.4 : 1;
    const moved = axes.filter(k => k in args);
    const hasCentre = ['I', 'J', 'K', 'R'].some(k => k in args);
    if (groups.motion === 'G92.1' && state.frame !== 'work' && !frames?.[state.frame]) return invalidate(event, 'unknown-origin');
    if (!state.units && (hasCentre || 'F' in args || moved.some(k => k !== 'B'))) {
        return invalidate(event, 'unknown-units');
    }
    if (Object.values(args).some(v => !Number.isFinite(v * factor))) return invalidate(event, 'overflow');
    if (groups.frame && state.frame !== groups.frame) {
        state.frame = groups.frame;
        // Preserve the physical point and any G92 shift. Never infer a missing translation.
        const old = previous.frame === 'work' ? initial().offset : frames?.[previous.frame];
        const next = frames?.[groups.frame];
        for (const axis of axes) {
            const change = Number.isFinite(next?.[axis]) && Number.isFinite(old?.[axis]) ? next[axis] - old[axis] : null;
            state.offset[axis] = change !== null && previous.offset[axis] !== null ? previous.offset[axis] + change : null;
            state.position[axis] = change !== null && previous.position[axis] !== null ? previous.position[axis] - change : null;
        }
        if (!next || ['X', 'Y', 'Z'].some(axis => state.offset[axis] === null)) {
            event.diagnostics.push('unlocated-work-frame');
            event.determinate = false;
        }
        if (moved.length || hasCentre) return invalidate(event, 'motion-on-frame-change');
    }

    if ('F' in args) {
        if (args.F <= 0) return invalidate(event, 'invalid-feed');
        state.feed = args.F * factor;
    }
    if (groups.motion === 'G4') {
        if (groups.pause) return invalidate(event, 'ambiguous-pause');
        if (groups.tool || moved.length || hasCentre || ('P' in args) === ('S' in args)) return invalidate(event, 'invalid-dwell');
        event.dwellSeconds = 'S' in args ? args.S : args.P / 1000;
        if (event.dwellSeconds < 0) return invalidate(event, 'invalid-dwell');
        event.kind = 'pause';
        event.pause = 'G4';
        return event;
    }
    if (groups.tool) {
        state.tool = groups.tool as TraceState['tool'];
        state.powerP = args.P ?? null;
    }
    if ('S' in args) state.speed = args.S;
    if ('P' in args && !['M3', 'M4'].includes(groups.tool)) return invalidate(event, 'ambiguous-parameter');
    if (groups.pause) {
        if (moved.length || hasCentre || groups.motion) return invalidate(event, 'ambiguous-pause');
        state.ended = ['M2', 'M30'].includes(groups.pause);
        event.kind = state.ended ? 'end' : 'pause';
        event.pause = groups.pause;
        if (groups.pause === 'M600') {
            event.diagnostics.push('unverified-tool-change');
            event.determinate = false;
            state.position = unknown();
            state.tool = null;
        }
        return event;
    }

    if (groups.motion === 'G92' || groups.motion === 'G92.1') {
        const clear = groups.motion === 'G92.1';
        if (hasCentre || clear === Boolean(moved.length)) return invalidate(event, 'invalid-origin');
        for (const k of clear ? axes : moved) {
            const current = state.position[k];
            const offset = state.offset[k];
            const known = current !== null && offset !== null;
            if (clear) {
                const base = state.frame === 'work' ? 0 : frames[state.frame]?.[k];
                state.position[k] = known && Number.isFinite(base) ? current + offset - base : null;
                state.offset[k] = Number.isFinite(base) ? base : null;
            } else {
                const value = args[k] * (k === 'B' ? 1 : factor);
                state.position[k] = value;
                state.offset[k] = known ? current + offset - value : null;
                if (!known) {
                    event.determinate = false;
                    event.diagnostics.push(`unknown-origin-${k}`);
                }
            }
        }
        return event;
    }
    if (groups.motion) state.motion = groups.motion === 'G80' ? null : groups.motion;
    if (!moved.length && !hasCentre) return event;
    if (!state.motion || !state.distance || !state.frame) return invalidate(event, 'unknown-motion-mode');
    if (!groups.motion) event.commands.push(state.motion);
    event.kind = 'motion';
    for (const k of moved) {
        const from = state.position[k];
        const amount = args[k] * (k === 'B' ? 1 : factor);
        if (from === null) {
            event.determinate = false;
            event.diagnostics.push(`unknown-start-${k}`);
        }
        const relative = from === null ? null : from + amount;
        state.position[k] = state.distance === 'absolute' ? amount : relative;
        if (state.position[k] !== null && !Number.isFinite(state.position[k])) return invalidate(event, 'overflow');
    }
    if (state.motion === 'G2' || state.motion === 'G3') {
        if (!state.plane || state.absoluteCentre === null) return invalidate(event, 'unknown-arc-mode');
        event.arc = resolveArc(state.plane, state.motion === 'G2', previous.position, state.position, args, factor, state.absoluteCentre);
        if (!event.arc) return invalidate(event, 'unresolved-arc');
    } else if (hasCentre) {
        return invalidate(event, 'unexpected-arc-data');
    }
    return event;
}

// One instance per file. Consume events as they arrive instead of retaining the program.
export class GcodeTrace {
    private readonly options: TraceOptions;

    private state: TraceState;

    private line = 0;

    private buffer = '';

    private skipLF = false;

    private finished = false;

    private decoder = new TextDecoder('utf-8', { fatal: true });

    public firstIndeterminate: number | null = null;

    public constructor(options: TraceOptions = {}) {
        this.options = options;
        this.state = initial(options);
    }

    private consume(): TraceEvent {
        const event = interpret(++this.line, this.buffer, this.state, this.options.frames);
        this.buffer = '';
        this.state = copy(event.after);
        if (!event.determinate && this.firstIndeterminate === null) this.firstIndeterminate = this.line;
        for (const cmd of event.commands) {
            event.capability[cmd] = this.options.capability?.(cmd) ?? 'unknown';
        }
        return event;
    }

    public write(chunk: Chunk): TraceEvent[] {
        if (this.finished) throw new Error('Trace already ended');
        const text = typeof chunk === 'string' ? this.decoder.decode() + chunk : this.decoder.decode(chunk, { stream: true });
        const events: TraceEvent[] = [];
        let start = 0;
        for (let i = 0; i < text.length; i++) {
            const c = text[i];
            if (c === '\r' || c === '\n') {
                this.buffer += text.slice(start, i);
                if (c !== '\n' || !this.skipLF) events.push(this.consume());
                this.skipLF = c === '\r';
                start = i + 1;
            } else {
                this.skipLF = false;
            }
        }
        this.buffer += text.slice(start);
        return events;
    }

    public end(): TraceEvent[] {
        if (this.finished) throw new Error('Trace already ended');
        this.buffer += this.decoder.decode();
        this.finished = true;
        return this.buffer ? [this.consume()] : [];
    }
}

export function readGcode(source: Chunk, options: TraceOptions = {}) {
    const trace = new GcodeTrace(options);
    return [...trace.write(source), ...trace.end()];
}

export async function* readGcodeStream(chunks: AsyncIterable<Chunk> | Iterable<Chunk>, options: TraceOptions = {}) {
    const trace = new GcodeTrace(options);
    for await (const chunk of chunks) {
        yield* trace.write(chunk);
    }
    yield* trace.end();
}

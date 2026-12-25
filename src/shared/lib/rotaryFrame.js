// The drawing lives on the outside of the stock. Cutting deeper must not
// change either its scale or the number of turns about the chuck.
function finite(value) {
    if (!Number.isFinite(value)) throw new RangeError('Invalid rotary coordinate');
    return value;
}

function scale({ diameter, direction = 1, zeroB = 0 }) {
    if (finite(diameter) <= 0 || ![1, -1].includes(direction)) throw new RangeError('Invalid rotary stock or direction');
    finite(zeroB);
    const factor = finite(direction * 360 / (Math.PI * diameter));
    if (factor === 0) throw new RangeError('Rotary stock out of range');
    return factor;
}

export function developedToB(x, frame) {
    return finite(finite(x) * scale(frame) + (frame.zeroB ?? 0));
}

export function bToDeveloped(b, frame) {
    return finite((finite(b) - (frame.zeroB ?? 0)) / scale(frame));
}

function surfaceZ(frame) {
    return frame.height === 'surface' ? 0 : frame.diameter / 2;
}

// Machine XYZ of the work offset is an operator measurement, never a kit
// travel correction. B is expressed from the angular mark on the stock.
export function projectRotaryPoint(frame, x, y, depth = 0) {
    const work = {
        x: 0,
        y: finite(finite(frame.zeroY) + finite(y)),
        z: finite(surfaceZ(frame) - finite(depth)),
        b: developedToB(x, frame)
    };
    const datum = frame.machineZero;
    const machine = datum ? {
        x: finite(datum.x),
        y: finite(finite(datum.y) + work.y),
        z: finite(finite(datum.z) + work.z),
        b: work.b
    } : null;
    return { work, machine };
}

// A generator has already converted developed X into B. Consume a fresh
// worker JSON object in place, keeping cached paths and the drawing intact.
// This pass also recomputes bounds from actual words instead of reflecting
// stale cached extrema. Serializer positioning must not apply them again.
export function placeRotaryPath(path, frame, headType) {
    if (path.isRotate !== true || path.diameter !== frame.diameter || !Array.isArray(path.data)) {
        throw new Error('Rotary stock mismatch');
    }
    const { rotationB = 0, positionY = 0, boundingBox } = path;
    const yOffset = finite(frame.zeroY + finite(positionY));
    const bOffset = finite(frame.zeroB + frame.direction * finite(rotationB));
    // Legacy CNC paths use Z = stock radius on the surface. Laser focus
    // and relative multipass Z are handled by the laser serializer.
    const zOffset = headType === 'cnc' ? surfaceZ(frame) - frame.diameter / 2 : 0;
    const axes = { B: 'b', Y: 'y', Z: 'z' };
    const keys = Object.keys(axes);
    const bounds = {};
    let absolute = false;
    let reset = false;
    for (const word of path.data) {
        if (reset && word.G !== undefined) throw new Error('Rotary origin changed within path');
        if (word.G === 90) absolute = true;
        if (word.G === 92 && Object.keys(word).length === 2 && Number.isFinite(word.B) && bounds.b) {
            // Previous Luban paths may contain a terminal G92 B modulo 360.
            // Never copy that reset to a new frame or drop turns mid-path.
            reset = true;
            continue;
        }
        if (word.G !== undefined && ![0, 1, 4, 21, 90].includes(word.G)) {
            throw new Error('Unsupported rotary motion or coordinate change');
        }
        if ((!absolute || reset) && keys.some(key => word[key] !== undefined)) {
            throw new Error('Missing absolute rotary frame');
        }
        if (word.B !== undefined) {
            word.B = finite(bOffset + frame.direction * finite(word.B));
        }
        if (word.Y !== undefined) word.Y = finite(yOffset + finite(word.Y));
        if (word.Z !== undefined) word.Z = finite(zOffset + finite(word.Z));
        for (const key of keys) {
            if (word[key] === undefined) continue;
            const axis = axes[key];
            const value = Number(word[key].toFixed(2));
            if (!bounds[axis]) bounds[axis] = { min: value, max: value };
            bounds[axis].min = Math.min(bounds[axis].min, value);
            bounds[axis].max = Math.max(bounds[axis].max, value);
        }
    }
    if (!bounds.b) throw new Error('Missing rotary angles');
    for (const axis of Object.keys(bounds)) {
        boundingBox.min[axis] = bounds[axis].min;
        boundingBox.max[axis] = bounds[axis].max;
    }
    if (reset) path.data = path.data.filter(word => word.G !== 92);
    path.positionY = 0;
    path.rotationB = 0;
}

// A 400 mm square at 10 samples/mm fits with a small tool margin.
// Count both live grids during rotary conversion, including the end samples.
// This is an allocation guard, not a machine limit or an automatic resampler.
const MAX_POINTS = 4096 * 4096;
const MAX_AXIS = 65536;

export function createPreviewBudget() {
    let remaining = MAX_POINTS;
    return (columns, rows, rotaryColumns) => {
        const points = (columns + rotaryColumns) * rows;
        if (![columns, rows, rotaryColumns].every(n => Number.isSafeInteger(n) && n >= 0 && n <= MAX_AXIS)
            || columns < 2 || rows < 2 || points > remaining) {
            throw new RangeError(`CNC preview grid rejected (${columns} × ${rows}, rotary width ${rotaryColumns}, ${remaining} points available)`);
        }
        remaining -= points;
    };
}

// The parser leaves geometry in user units. Only this worker-owned SVG
// should use the viewBox extents as the input scale for _processSVG.
export function previewCoordinates(svg, transformation) {
    const box = svg.viewBox ?? [0, 0, svg.width, svg.height];
    if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)
        || box[2] <= 0 || box[3] <= 0) {
        throw new RangeError('CNC preview requires a finite viewBox with positive dimensions');
    }
    const { width, height } = transformation;
    if (![width, height].every(n => Number.isFinite(n) && n > 0)) {
        throw new RangeError('CNC preview requires positive physical dimensions');
    }
    return { ...svg, viewBox: box.slice(), width: box[2], height: box[3] };
}

export function previewGrid(svg, density, radius, rotaryDiameter, reserve = createPreviewBudget()) {
    if (!Number.isFinite(density) || density <= 0 || !Number.isFinite(radius) || radius < 0) {
        throw new RangeError('CNC preview requires a finite sampling density and tool radius');
    }
    const width = Math.round((svg.viewBox[2] + 2 * radius) * density);
    const height = Math.round((svg.viewBox[3] + 2 * radius) * density);
    const perimeter = rotaryDiameter === null ? 0 : Math.round(rotaryDiameter * Math.PI * density);
    if (rotaryDiameter !== null && (!Number.isFinite(rotaryDiameter) || perimeter < 1)) {
        throw new RangeError('CNC preview requires a positive rotary perimeter');
    }
    reserve(width + 1, height + 1, perimeter ? Math.max(width, perimeter) + 1 : 0);
    return { width, height, perimeter };
}

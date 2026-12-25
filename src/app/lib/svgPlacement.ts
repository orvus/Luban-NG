export type ImportSummary = {
    width: number;
    height: number;
    origin: [number, number];
    layers: string[];
    hidden: string[];
    ignored: string[];
    ambiguous: boolean;
    overflow: boolean;
};

type XY = { x: number; y: number };
export type ImportArea = { size: XY; origin: XY; rotary: boolean };

export function planSvgImport(summary: ImportSummary, area: ImportArea, anchor: string, from: string, to: string) {
    const factor = !from && !to ? 1 : Number(to) / Number(from);
    const width = summary.width * factor;
    const height = summary.height * factor;
    const valid = (!from && !to || (Number(from) > 0 && Number(to) > 0))
        && [width, height].every(x => Number.isFinite(x) && x > 0);
    const centerX = area.origin.x * area.size.x / 2;
    const centerY = area.origin.y * area.size.y / 2;
    const positionX = centerX - (anchor.endsWith('left') ? (area.size.x - width) / 2 : 0);
    const yAlignment = { 'top-left': 1, 'bottom-left': -1, bottom: -1, center: 0 };
    const positionY = centerY + (area.size.y - height) / 2 * yAlignment[anchor];
    const outside = width > area.size.x + 1e-6 || height > area.size.y + 1e-6;
    return {
        transformation: { width, height, positionX, positionY },
        valid,
        outside,
        confirm: summary.ambiguous || summary.overflow || outside
    };
}

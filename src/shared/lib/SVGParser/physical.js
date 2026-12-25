import fs from 'fs';
import { cloneDeep } from 'lodash';
import xml2js from 'xml2js';
import SVGParser from './Parser';
import { collectClassRules, mergeClassDeclarations, parseDeclarations, GRAPHIC_TAGS } from './svgPaint';

const PX = 25.4 / 96;
const UNITS = { px: PX, mm: 1, cm: 10, q: 0.25, in: 25.4, pt: 25.4 / 72, pc: 25.4 / 6 };
const LENGTH = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(px|mm|cm|q|in|pt|pc|%)?$/i;

function length(value, basis) {
    const match = LENGTH.exec(String(value).trim());
    if (!match) return NaN;
    const unit = (match[2] || 'px').toLowerCase();
    return Number(match[1]) * (unit === '%' ? basis / 100 : UNITS[unit]);
}

function viewport(attrs) {
    const box = String(attrs.viewBox || '').trim().split(/[\s,]+/).map(Number);
    const valid = box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0;
    let width = length(attrs.width);
    let height = length(attrs.height);
    const ambiguous = !(width > 0 && height > 0) || Boolean(attrs.viewBox && !valid);
    // Browser fallback size is only a proposal. The operator must explicitly accept it.
    if (!(width > 0)) width = valid ? box[2] * (height > 0 ? height / box[3] : PX) : 300 * PX;
    if (!(height > 0)) height = valid ? width * box[3] / box[2] : 150 * PX;
    const [x, y, w, h] = valid ? box : [0, 0, width / PX, height / PX];
    let sx = width / w;
    let sy = height / h;
    const [align, fit] = (attrs.preserveAspectRatio || 'xMidYMid').replace(/^defer\s+/, '').split(/\s+/);
    if (align !== 'none') {
        sx = fit === 'slice' ? Math.max(sx, sy) : Math.min(sx, sy);
        sy = sx;
    }
    const offset = axis => {
        if (align.includes(`${axis}Min`)) return 0;
        return align.includes(`${axis}Max`) ? 1 : 0.5;
    };
    const dx = (width - w * sx) * offset('x') - x * sx;
    const dy = (height - h * sy) * offset('Y') - y * sy;
    const matrix = [sx, 0, 0, sy, dx, dy];
    if (!matrix.every(Number.isFinite) || !(sx > 0 && sy > 0)) throw new Error('Invalid SVG viewport');
    return { width, height, matrix, ambiguous, origin: [x, y], w, h };
}

function children(node, visit) {
    for (const [tag, list] of Object.entries(node)) {
        if (Array.isArray(list)) list.forEach(child => visit(tag, child));
    }
}

// Applies only to new user imports. The stored working copy and all later parsers
// use the same millimetre viewBox, including when a project is reopened.
export function normalizePhysicalSvg(doc) {
    const { $: attrs = {}, ...body } = doc.svg;
    const { width, height, origin, matrix, ambiguous, w, h } = viewport(attrs);
    const report = { width, height, origin, ambiguous, layers: [], hidden: [], ignored: [] };
    const rules = collectClassRules(doc);
    const definitions = new Map();
    function index(tag, node) {
        if (node?.$?.id) definitions.set(`#${node.$.id}`, { tag, node });
        children(node, index);
    }
    children(body, index);
    let copies = 0;
    function prepare(tag, node) {
        const a = node.$ || {};
        const style = { ...a, ...mergeClassDeclarations(a.class, rules), ...parseDeclarations(a.style) };
        const name = a['inkscape:label'] || a.id || tag;
        if (tag === 'g' && (a['inkscape:groupmode'] === 'layer' || a.id)) report.layers.push(name);
        const display = String(style.display).split('!')[0].trim();
        const visibility = String(style.visibility).split('!')[0].trim();
        if (display === 'none' || ['hidden', 'collapse'].includes(visibility)
            || Number(style.opacity) === 0) {
            report.hidden.push(name);
            return false;
        }
        // Resolve only direct local vector references. Never expand recursive or external trees.
        if (tag === 'image' || tag === 'use') {
            const href = a.href || a['xlink:href'];
            const target = definitions.get(href);
            if (tag === 'image' || !target || !['rect', 'circle', 'ellipse', 'path', 'polygon', 'polyline', 'line'].includes(target.tag)
                || copies >= 10000) {
                report.ignored.push(href || name);
                return false;
            }
            copies++;
            const copy = cloneDeep(target.node);
            const x = length(a.x || 0, w * PX) / PX;
            const y = length(a.y || 0, h * PX) / PX;
            delete copy.$.id;
            node.$ = { ...a, transform: `${a.transform || ''} translate(${x} ${y})` };
            delete node.$.href;
            delete node.$['xlink:href'];
            delete node.$.x;
            delete node.$.y;
            node[target.tag] = [copy];
        }
        if (tag !== 'svg') {
            for (const key of ['x', 'x1', 'x2', 'cx', 'rx', 'width', 'y', 'y1', 'y2', 'cy', 'ry', 'height', 'r']) {
                if (!(key in a)) continue;
                const axis = /y|height/.test(key) ? h : w;
                const basis = key === 'r' ? Math.hypot(w, h) / Math.SQRT2 : axis;
                const value = length(a[key], basis * PX) / PX;
                if (Number.isFinite(value)) a[key] = String(value);
                else report.ambiguous = true;
            }
        }
        if (a.transform) a.transform = a.transform.replace(/-\.(?=\d)/g, '-0.');
        let groups = [];
        for (const [childTag, list] of Object.entries(node)) {
            if (!Array.isArray(list)) continue;
            if (childTag === 'defs') {
                // Definitions must not become cuts. Keep the class rules used by paint resolution.
                for (const def of list) {
                    if (def.style) node.style = [...(node.style || []), ...def.style];
                }
                delete node[childTag];
            } else if (childTag === 'use') {
                groups = list.filter(child => prepare(childTag, child));
                delete node.use;
            } else if (GRAPHIC_TAGS.has(childTag) || childTag === 'g') {
                node[childTag] = list.filter(child => prepare(childTag, child));
            } else if (childTag !== 'style' && childTag !== 'title' && childTag !== 'desc') {
                delete node[childTag];
            }
        }
        if (groups.length) node.g = [...(node.g || []), ...groups];
        return true;
    }
    body.$ = attrs;
    if (!prepare('svg', body)) {
        for (const tag of Object.keys(body)) delete body[tag];
    }
    const { transform, ...root } = attrs;
    body.$ = { transform: `matrix(${matrix.join(' ')}) ${transform || ''}` };
    const svg = {
        $: { ...root, width: `${width}mm`, height: `${height}mm`, viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none' },
        g: [body]
    };
    return { document: { svg }, report };
}

// Read snap targets from the same transformed paths as the toolpath parser.
// Store two independent radius vectors to detect nonuniform scale and shear.
export function collectSnapGeometry(parser) {
    const geometry = { paths: [], truncated: false };
    let remaining = 50000;
    parser.onShape = (tag, node, attributes, shape) => {
        if (!shape.visibility) return;
        const { cx = 0, cy = 0, r, rx = r, ry = r, xform } = attributes;
        const [a, b, c, d, e, f] = xform;
        const ellipse = (tag === 'circle' || tag === 'ellipse') ? {
            center: [a * cx + c * cy + e, b * cx + d * cy + f],
            u: [a * rx, b * rx],
            v: [c * ry, d * ry]
        } : undefined;
        for (const { points, closed } of shape.paths) {
            if (points.length > remaining) {
                geometry.truncated = true;
                return;
            }
            remaining -= points.length;
            geometry.paths.push({
                id: node.$?.id,
                points,
                closed,
                ellipse,
                approximate: Boolean(ellipse) || (tag === 'path' && /[acqst]/i.test(node.$.d))
            });
        }
    };
    return geometry;
}

export async function importPhysicalSvg(filePath) {
    const parser = new SVGParser();
    const { document, report } = normalizePhysicalSvg(await parser.readFile(filePath));
    const snapGeometry = collectSnapGeometry(parser);
    const svg = await parser.parseObject(document);
    const { minX, maxX, minY, maxY } = svg.boundingBox;
    report.overflow = minX < -0.001 || minY < -0.001 || maxX > svg.width + 0.001 || maxY > svg.height + 0.001;
    await fs.promises.writeFile(filePath, new xml2js.Builder().buildObject(document));
    await parser.generateString(svg.parsedNode, filePath);
    return { ...svg, report, snapGeometry };
}

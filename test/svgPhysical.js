import fs from 'fs';
import os from 'os';
import path from 'path';
import { test } from 'tape';
import SVGParser from '../src/shared/lib/SVGParser';
import { importPhysicalSvg, normalizePhysicalSvg } from '../src/shared/lib/SVGParser/physical';

require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs', esModuleInterop: true } });
const { planSvgImport } = require('../src/app/lib/svgPlacement');

async function parse(text) {
    const parser = new SVGParser();
    const { document, report } = normalizePhysicalSvg(await parser.readString(text));
    return { svg: await parser.parseObject(document), document, report };
}

test('04A | CSS px, inches, mm and nested groups have a single physical scale', async t => {
    for (const width of ['96', '96px', '25.4mm', '1in', '2.54cm', '72pt', '6pc']) {
        const { svg } = await parse(`<svg width="${width}" height="96px" viewBox="5 -10 96 96">
            <g transform="translate(5,-10)"><g transform="rotate(90) scale(1,-1)">
            <line x2="96px" stroke="#f00"/></g></g></svg>`);
        const { minX, maxX, minY, maxY } = svg.boundingBox;
        t.ok(Math.abs(minX) < 0.001 && Math.abs(maxX) < 0.001 && Math.abs(minY) < 0.001 && Math.abs(maxY - 25.4) < 0.001, width);
    }
    const { svg } = await parse('<svg width="100mm" height="50mm"><line x2="96"/></svg>');
    t.ok(Math.abs(svg.boundingBox.maxX - 25.4) < 0.001, 'no viewBox uses CSS pixels');
    const page = await parse('<svg width="100mm" height="50mm" viewBox="0 0 50 50"><line x2="50"/></svg>');
    t.equal(page.svg.boundingBox.minX, 25, 'meet centers horizontally');
    const stretched = await parse('<svg width="100mm" height="50mm" viewBox="0 0 50 50" preserveAspectRatio="none"><line x2="50"/></svg>');
    t.equal(stretched.svg.boundingBox.maxX, 100, 'explicit stretch');
    t.end();
});

test('04A | raw styles survive writing, parsing and reopening a physical page', async t => {
    const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'luban-svg-'));
    try {
        const file = path.join(temp, 'input.svg');
        fs.writeFileSync(file, '<svg width="100mm" height="20mm" viewBox="-50 -10 100 20"><g id="layer"><rect id="plate" x="-50" y="-10" width="100" height="20" style="fill:#123456"/></g></svg>');
        const { report } = await importPhysicalSvg(file);
        t.deepEqual(report.origin, [-50, -10]);
        t.deepEqual(report.layers, ['layer']);
        const raw = fs.readFileSync(file, 'utf8');
        t.ok(raw.includes('id="plate"') && raw.includes('style="fill:#123456"'));
        for (const name of ['input.svg', 'inputparsed.svg']) {
            const reopened = await new SVGParser().parse(fs.readFileSync(path.join(temp, name), 'utf8'));
            t.equal(reopened.width, 100);
            t.equal(reopened.boundingBox.maxX, 100);
            t.equal(reopened.boundingBox.minX, 0);
        }
    } finally {
        fs.rmSync(temp, { recursive: true, force: true });
    }
    t.end();
});

test('04A | explicit sizing, hidden content and local references', async t => {
    const { svg, report } = await parse(`<svg xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 96 96">
        <defs><rect id="ok" height="10" width="10"/></defs>
        <use href="#ok" x="30"/><use href="#missing"/>
        <g inkscape:label="Secret" inkscape:groupmode="layer" style="display:none"><line x2="900"/></g>
    </svg>`);
    t.ok(report.ambiguous);
    t.deepEqual(report.hidden, ['Secret']);
    t.deepEqual(report.ignored, ['#missing']);
    t.equal(svg.shapes.length, 1, 'no cut for hidden geometry or defs');
    t.ok(Math.abs(svg.boundingBox.minX - 30 * 25.4 / 96) < 0.001);
    const area = { size: { x: 320, y: 350 }, origin: { x: 0, y: 0 } };
    const plan = (from, to) => planSvgImport(report, area, 'bottom-left', from, to);
    t.ok(plan('', '').confirm, 'ambiguous size requires explicit choice');
    t.equal(plan('', '').transformation.width, 25.4, 'no minimum');
    t.equal(plan('10', '200').transformation.width, 508, 'no automatic shrinking');
    t.ok(plan('10', '200').outside);
    t.equal(plan('10', '20').transformation.positionX, -134.6);
    t.notOk(plan('0', '20').valid);
    t.notOk(plan('10', '').valid);
    const unknown = await parse('<svg><line x2="96"/></svg>');
    t.ok(unknown.report.ambiguous && Math.abs(unknown.svg.boundingBox.maxX - 25.4) < 0.001);
    t.end();
});

test('04A | viewBox offset, mirrored units, class visibility and invalid dimensions', async t => {
    const { svg, report } = await parse(`<svg width="100mm" height="50mm" viewBox="5 5 100 50">
        <style>.hidden{visibility:hidden}</style>
        <g transform="translate(105,5) scale(-1,1)">
            <line x1="10" x2="20" y2="10"/>
        </g>
        <g id="hidden" class="hidden"><line x2="999"/></g>
        <use href="remote.svg#shape"/>
    </svg>`);
    t.deepEqual(svg.boundingBox, { minX: 80, maxX: 90, minY: 0, maxY: 10 });
    t.deepEqual(report.hidden, ['hidden']);
    t.deepEqual(report.ignored, ['remote.svg#shape']);
    const invalid = await parse('<svg width="0" height="-1" viewBox="bad"><line x2="96"/></svg>');
    t.ok(invalid.report.ambiguous, 'invalid page dimensions require confirmation');
    const page = await parse('<svg width="100mm" height="50mm" viewBox="0 0 100 100" preserveAspectRatio="xMaxYMax slice"><line x2="100" y2="100"/></svg>');
    t.equal(page.svg.boundingBox.minY, -50, 'slice preserves aspect ratio and aligns the bottom');
    t.end();
});

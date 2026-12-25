// Runs in the renderer. An absent control must fail even when there are no pixels to compare.
function audit(element, viewport) {
    if (!element) return 'absent';
    const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
    if (!(width > 0 && height > 0)) return 'masqué';
    if (left < -1 || top < -1 || right > viewport.innerWidth + 1 || bottom > viewport.innerHeight + 1) {
        return 'hors cadre';
    }
    for (let parent = element; parent; parent = parent.parentElement) {
        const style = viewport.getComputedStyle(parent);
        if (+style.opacity < 0.05 || style.visibility !== 'visible' || style.display === 'none') return 'masqué';
    }
    // A positioned child can escape a scrolling ancestor. Check actual hit targets instead.
    for (const [x, y] of [[0.5, 0.5], [0.1, 0.5], [0.9, 0.5], [0.5, 0.1], [0.5, 0.9]]) {
        const hit = viewport.document.elementFromPoint(left + width * x, top + height * y);
        if (!element.contains(hit)) return 'recouvert';
    }
    if (element.innerText?.trim()) {
        // Ignore button padding. Measure the actual lines, including any text behind an ellipsis.
        const range = viewport.document.createRange();
        range.selectNodeContents(element);
        for (const line of range.getClientRects()) {
            if (line.left < left - 1 || line.right > right + 1 || line.top < top - 1 || line.bottom > bottom + 1) {
                return 'texte tronqué';
            }
        }
    }
    if (element.scrollWidth > element.clientWidth + 1) {
        return 'texte tronqué';
    }
    return null;
}

module.exports = audit;

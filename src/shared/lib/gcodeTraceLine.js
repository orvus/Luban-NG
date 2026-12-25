/* eslint no-bitwise: 0 */
// Standalone so renderer workers do not import Node streams or filesystem APIs.
// http://reprap.org/wiki/G-code#Special_fields
// The checksum "cs" for a GCode string "cmd" (including its line number) is computed
// by exor-ing the bytes in the string up to and not including the * character.
export const computeChecksum = (s, strip = true) => {
    s = s || '';
    if (strip && s.lastIndexOf('*') >= 0) {
        s = s.substr(0, s.lastIndexOf('*'));
    }

    let cs = 0;
    for (let i = 0; i < s.length; ++i) {
        const c = s[i].charCodeAt(0);
        cs ^= c;
    }
    return cs;
};

// The historical parser is intentionally permissive for console input. A trace
// must reject a whole damaged line rather than silently dropping a bad word.
export function parseTraceLine(source) {
    let code = '';
    let nested = false;
    let comment = '';
    for (let p = 0; p < source.length; p++) {
        const ch = source[p];
        if (ch === '(') {
            if (nested) return { error: 'invalid-comment' };
            nested = true;
            code += ' ';
        } else if (ch === ')') {
            if (!nested) return { error: 'invalid-comment' };
            nested = false;
        } else if (!nested) {
            if (ch === ';') {
                comment = source.slice(p + 1).trim();
                break;
            }
            if (ch === '*') {
                const suffix = source.slice(p + 1).match(/^(\d+)\s*(?:;(.*))?$/);
                if (!suffix || computeChecksum(source.slice(0, p), false) !== Number(suffix[1])) {
                    return { error: 'invalid-checksum' };
                }
                comment = (suffix[2] || '').trim();
                break;
            }
            code += ch;
        }
    }
    if (nested) return { error: 'invalid-comment' };
    if (code.trim() === '%') code = '';
    const pattern = /([a-z])\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))/iy;
    let number = null;
    /** @type {Array<[string, number]>} */
    const tokens = [];
    let index = 0;
    while (index < code.length) {
        if (/\s/.test(code[index])) {
            index++;
        } else {
            pattern.lastIndex = index;
            const match = pattern.exec(code);
            if (!match || !Number.isFinite(Number(match[2]))) return { error: 'invalid-word' };
            const letter = match[1].toUpperCase();
            if (letter === 'N') {
                if (tokens.length || number !== null || !/^\d+$/.test(match[2]) || !Number.isSafeInteger(Number(match[2]))) {
                    return { error: 'invalid-number' };
                }
                number = Number(match[2]);
            } else {
                tokens.push([letter, Number(match[2])]);
            }
            index = pattern.lastIndex;
        }
    }
    return { tokens, number, comment };
}

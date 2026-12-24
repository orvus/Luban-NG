const { execFileSync } = require('child_process');
const path = require('path');

// Source archives need not contain .git. Do not invent a revision for them.
module.exports = function revision() {
    try {
        return execFileSync('git', ['describe', '--always', '--abbrev=12', '--dirty', '--match', ''], {
            cwd: path.join(__dirname, '..'),
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'ignore'],
        }).trim();
    } catch (error) {
        return '';
    }
};

// Loaded by Electron before the renderer creates its in-memory stores.
const fs = require('fs');
const path = require('path');
const { version } = require('../package.json');

// Keep this list aligned with app/store/local-storage.js. In particular,
// machine.json also holds account tokens, device addresses and update flags.
const isSize = value => Number.isSafeInteger(value) && value > 0;
const isFlag = value => typeof value === 'boolean';
const fields = {
    'editor.json': {
        'objectListSize.width': isSize,
        'objectListSize.height': isSize,
        'toolPathListSize.height': isSize,
    },
    'machine.json': {
        shouldAutoPreviewGcode: isFlag,
        shouldHideConsole: isFlag,
    },
};

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function profileDir(dir) {
    if (!path.isAbsolute(dir) || !fs.lstatSync(dir).isDirectory()) {
        throw new Error('NG_INVALID_PROFILE_DIRECTORY');
    }
    return fs.realpathSync(dir);
}

function containsProfile(parent, child) {
    const relative = path.relative(parent, child);
    return !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`);
}

function readStore(file) {
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!stat) {
        return { original: null, data: { version, state: {} } };
    }
    if (!stat.isFile() || stat.size > 4 * 1024 * 1024) {
        throw new Error('NG_INVALID_PREFERENCES_FILE');
    }
    const original = fs.readFileSync(file);
    let data;
    try {
        data = JSON.parse(original.toString('utf8'));
    } catch (error) {
        // A JSON parser error can contain a fragment of a session token.
        throw new Error('NG_INVALID_PREFERENCES_JSON');
    }
    if (!isRecord(data) || !isRecord(data.state)) {
        throw new Error('NG_INVALID_PREFERENCES_STATE');
    }
    return { original, data };
}

function prepareChange(name, sourceDir, destinationDir) {
    const source = readStore(path.join(sourceDir, name));
    if (!source.original) {
        return null;
    }
    const file = path.join(destinationDir, name);
    const { original, data } = readStore(file);
    const previous = {};
    Object.entries(fields[name]).forEach(([key, valid]) => {
        const [first, second] = key.split('.');
        const incoming = second ? source.data.state[first] : source.data.state;
        if (incoming === undefined) {
            return;
        }
        const prop = second || first;
        const target = second ? data.state[first] : data.state;
        if (!isRecord(incoming) || (target !== undefined && !isRecord(target))) {
            throw new Error('NG_INVALID_PREFERENCE');
        }
        const value = incoming[prop];
        const old = target?.[prop];
        if (value === undefined || value === old) {
            return;
        }
        if (!valid(value) || (old !== undefined && !valid(old))) {
            throw new Error('NG_INVALID_PREFERENCE');
        }
        // Null means that no such field existed in NG before the import.
        previous[key] = old ?? null;
        if (target === undefined) {
            data.state[first] = { [prop]: value };
        } else {
            target[prop] = value;
        }
    });
    return Object.keys(previous).length ? { name, file, original, data, previous } : null;
}

function replaceFile(change, content, backupDir) {
    // Keep the staging file separate from the backup, which contains only
    // whitelisted fields. Never leave a second copy of the NG session there.
    const temp = `${backupDir}-${change.name}.tmp`;
    const descriptor = fs.openSync(temp, 'wx', 0o600);
    try {
        try {
            fs.writeFileSync(descriptor, content);
        } finally {
            fs.closeSync(descriptor);
        }
        fs.renameSync(temp, change.file);
    } catch (error) {
        fs.rmSync(temp, { force: true });
        throw error;
    }
}

// Both directories must already exist and the renderer must not be writing.
function migratePreferences({ consent, sourceDir, destinationDir }) {
    if (consent !== true) {
        return { status: 'declined', files: [], backupDir: null };
    }
    const source = profileDir(sourceDir);
    const destination = profileDir(destinationDir);
    if (containsProfile(source, destination) || containsProfile(destination, source)) {
        throw new Error('NG_OVERLAPPING_PROFILES');
    }
    // Validate both files before the first write. Keep full NG contents only
    // in memory for rollback, never in the persistent preference backup.
    const changes = Object.keys(fields)
        .map(name => prepareChange(name, source, destination)).filter(Boolean);
    if (!changes.length) {
        return { status: 'unchanged', files: [], backupDir: null };
    }
    const backupDir = fs.mkdtempSync(path.join(destination, '.ng-preferences-'));
    const backup = {};
    changes.forEach(({ name, previous }) => {
        backup[name] = previous;
    });
    const written = [];
    try {
        fs.writeFileSync(path.join(backupDir, 'previous.json'), JSON.stringify(backup, null, 4), {
            mode: 0o600, flag: 'wx'
        });
        changes.forEach((change) => {
            replaceFile(change, JSON.stringify(change.data, null, 4), backupDir);
            written.push(change);
        });
    } catch (error) {
        written.reverse().forEach((change) => {
            if (change.original) {
                replaceFile(change, change.original, backupDir);
            } else {
                fs.unlinkSync(change.file);
            }
        });
        fs.rmSync(backupDir, { recursive: true, force: true });
        throw error;
    }
    return { status: 'copied', files: changes.map(change => change.name), backupDir };
}

module.exports = { migratePreferences };

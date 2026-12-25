import path from 'path';
import { test } from 'tape';
import activeSource from '../packages/luban-print-settings/resources/printing/active.def.json';
import fastSource from '../packages/luban-print-settings/resources/printing/a150_single/quality.fast_print.def.json';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});

const { DefinitionLoader } = require('../src/server/slicer/definition');
const DataStorage = require('../src/server/DataStorage').default;

test('A150 single: active and Fast Print settings survive active_final serialization', (t) => {
    const previousDir = DataStorage.configDir;
    try {
        DataStorage.configDir = path.join(__dirname, '../packages/luban-print-settings/resources');
        const active = new DefinitionLoader();
        const fast = new DefinitionLoader();
        t.ok(active.loadDefinition('printing', 'active'), 'read the active definition');
        t.ok(fast.loadDefinition('printing', 'quality.fast_print', 'printing/a150_single'), 'read the A150 preset');
        t.ok(active.ownKeys.size > 0 && fast.ownKeys.size > 0, 'both definitions own settings');
        t.deepEqual([...active.ownKeys].sort(), Object.keys(activeSource.overrides).sort(), 'active keys exclude inherited settings');
        t.deepEqual([...fast.ownKeys].sort(), Object.keys(fastSource.overrides).sort(), 'all preset keys are loaded');
        t.equal(fast.settings.layer_height.default_value, 0.24, 'A150 Fast Print layer height in mm');
        t.equal(fast.settings.machine_name.from, 'snapmaker_modify_0', 'Snapmaker inheritance is resolved');
        t.equal(fast.settings.cool_fan_full_at_height.from, 'fdmprinter', 'base printer inheritance is resolved');

        const shared = [...active.ownKeys].filter(key => fast.ownKeys.has(key));
        t.ok(shared.includes('support_enable'), 'there are overlapping overrides');
        t.deepEqual(shared.map(key => active.settings[key].default_value),
            shared.map(key => fast.settings[key].default_value), 'shared overrides agree, including false and string values');

        // active_final is a runtime artifact. Exercise the server serializer in memory without a user profile.
        const final = new DefinitionLoader();
        const settings = { ...active.settings };
        for (const key of fast.ownKeys) {
            settings[key] = fast.settings[key];
        }
        final.fromObject({
            definitionId: 'active_final',
            inherits: 'fdmprinter',
            settings,
            ownKeys: [...active.ownKeys, ...fast.ownKeys]
        });
        const serialized = JSON.parse(JSON.stringify(final.toJSON()));
        const expected = { ...activeSource.overrides, ...fastSource.overrides };
        t.deepEqual(serialized.overrides, expected, 'all explicit overrides survive serialization');
        const reloaded = new DefinitionLoader();
        reloaded.loadJSON('printing', 'active_final', serialized);
        t.deepEqual(reloaded.toJSON().overrides, expected, 'all explicit overrides survive reloading');
    } finally {
        DataStorage.configDir = previousDir;
        t.end();
    }
});

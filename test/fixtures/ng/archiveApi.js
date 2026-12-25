import Module from 'module';
import path from 'path';

export function archiveApi(root) {
    const file = require.resolve('../../../src/server/services/api/api-file');
    const unit = new Module(file, module);
    const load = unit.require.bind(unit);
    const storage = {
        envDir: path.join(root, 'Env'),
        tmpDir: path.join(root, 'Tmp'),
        configDir: root,
        resolveRelativePath: name => name
    };
    const doubles = {
        '../../DataStorage': { __esModule: true, default: storage },
        '../../../app/constants': { LEFT_EXTRUDER: '0', RIGHT_EXTRUDER: '1' },
        '../machine/channels/TextSerialChannel': {},
        '../../lib/firmware-build': {},
        '../../lib/model-to-stl': {}
    };
    unit.require = id => (Object.prototype.hasOwnProperty.call(doubles, id) ? doubles[id] : load(id));
    unit.load(file);
    return unit.exports;
}

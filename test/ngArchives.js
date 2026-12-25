import fs from 'fs';
import os from 'os';
import path from 'path';
import { PNG } from 'pngjs';
import { test } from 'tape';
import { archiveApi } from './fixtures/ng/archiveApi';
import projects from './fixtures/ng/projects.json';
import relief from './fixtures/ng/relief.json';
import { version } from '../src/package.json';

require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});
const { highPower10WLaserToolHead, highPower200WCNCToolHead } = require('../src/app/machines/snapmaker-2-toolheads');

function sourceData(source) {
    if (source !== 'relief.json') {
        return fs.readFileSync(path.join(__dirname, 'fixtures/ng', source));
    }
    const image = new PNG({ width: relief.width, height: relief.height });
    relief.pixelsByColumn.forEach((column, x) => column.forEach((v, y) => {
        image.data.set([v, v, v, 255], (x + y * relief.width) * 4);
    }));
    return PNG.sync.write(image);
}

function projectConfig({ headType, diameter, name, placement }, uploadName) {
    const rotary = diameter > 0;
    const size = { x: 320, y: 350, z: 330 };
    const laserSize = rotary ? [Math.PI * diameter / 4, 4] : [25.4, 10];
    const [width, height] = headType === 'cnc' ? [3, 2] : laserSize;
    return {
        version,
        machineInfo: {
            headType,
            size,
            series: 'A350',
            toolHead: {
                laserToolhead: highPower10WLaserToolHead.identifier,
                cncToolhead: highPower200WCNCToolHead.identifier
            }
        },
        materials: { isRotate: rotary, diameter, length: 75, fixtureLength: 20, x: Math.PI * diameter, y: rotary ? 75 : 0, z: 0 },
        coordinateMode: {
            label: 'key-CncLaser/JobSetup-Center',
            value: 'center',
            setting: { sizeMultiplyFactor: { x: 0, y: 0 } }
        },
        coordinateSize: { x: rotary ? Math.PI * diameter : 200, y: rotary ? 75 : 200 },
        activePresetIds: {},
        toolpaths: [],
        models: [{
            modelID: `id-${name}`,
            headType,
            limitSize: size,
            sourceWidth: width,
            sourceHeight: height,
            sourceType: headType === 'cnc' ? 'raster' : path.extname(uploadName).slice(1),
            uploadName,
            originalName: uploadName,
            visible: true,
            mode: headType === 'cnc' ? 'greyscale' : 'vector',
            config: { 'stroke-width': '0.25', svgNodeName: 'image' },
            transformation: {
                width,
                height,
                positionX: placement[0],
                positionY: placement[1],
                positionZ: 0,
                rotationX: 0,
                rotationY: 0,
                rotationZ: 0,
                scaleX: 1,
                scaleY: 1,
                scaleZ: 1,
                uniformScalingState: true
            }
        }]
    };
}

async function invoke(endpoint, req) {
    let result;
    await endpoint(req, {
        send(data) { result = data; },
        end() {},
        status() { return { send(data) { throw new Error(data.msg); } }; }
    });
    return result;
}

projects.forEach(project => test(`00D | archive ${project.name}`, async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ng-archive-'));
    try {
        const { packageEnv, recoverProjectFile } = archiveApi(root);
        const { source, headType, name } = project;
        const upload = source.replace('.json', '.png');
        const bytes = sourceData(source);
        const config = projectConfig(project, upload);
        const env = path.join(root, 'Env', headType);
        const tmp = path.join(root, 'Tmp');
        fs.mkdirSync(env, { recursive: true });
        fs.mkdirSync(tmp);
        fs.writeFileSync(path.join(env, 'config.json'), JSON.stringify(config));
        fs.writeFileSync(path.join(env, upload), bytes);
        const { targetFile } = await invoke(packageEnv, { body: { headType } });
        const filename = name + (headType === 'laser' ? '.snaplzr' : '.snapcnc');
        t.equal(path.extname(targetFile), path.extname(filename), 'native extension');
        const archive = path.join(root, filename);
        fs.renameSync(path.join(tmp, targetFile), archive);
        fs.rmSync(env, { recursive: true });
        const result = await invoke(recoverProjectFile, { files: { file: { name: filename, path: archive } } });
        t.deepEqual(JSON.parse(result.content), config, 'machine, stock, model and zero toolpaths survive reopening');
        t.ok(fs.readFileSync(path.join(tmp, upload)).equals(bytes), 'input bytes preserved');
        if (process.env.NG_SAMPLE_DIR) {
            fs.mkdirSync(process.env.NG_SAMPLE_DIR, { recursive: true });
            fs.copyFileSync(archive, path.join(process.env.NG_SAMPLE_DIR, filename));
        }
    } catch (error) {
        t.error(error);
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
        t.end();
    }
}));

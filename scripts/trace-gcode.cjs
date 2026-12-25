// Offline NDJSON adapter. Only the named input file is opened for reading.
const fs = require('fs');
const { once } = require('events');
require('@babel/register');
require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs', esModuleInterop: true } });
const { readGcodeStream } = require('../src/shared/lib/gcodeTrace');

async function run() {
    const [file, option] = process.argv.slice(2);
    if (!file || (option && option !== '--mm') || process.argv.length > 4 || !fs.statSync(file).isFile()) {
        throw new Error('Usage: node scripts/trace-gcode.cjs FILE [--mm]');
    }
    const options = option ? { units: 'mm' } : {};
    for await (const event of readGcodeStream(fs.createReadStream(file), options)) {
        if (!event.determinate) process.exitCode = 2;
        if (!process.stdout.write(JSON.stringify(event) + '\n')) await once(process.stdout, 'drain');
    }
}
run().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});

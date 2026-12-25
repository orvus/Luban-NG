// Tape loads the suites in a single process. Share the same require hook across
// NG tests so each suite does not recompile the output of the previous hook.
require('ts-node').register({
    transpileOnly: true,
    compilerOptions: { module: 'commonjs', esModuleInterop: true }
});

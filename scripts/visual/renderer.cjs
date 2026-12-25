const path = require('path');
const webpack = require('webpack');
const Server = require('webpack-dev-server');

async function serve() {
    const config = require('../../webpack.config.app.development.js');
    config.entry.app = [config.entry.app, path.resolve(__dirname, 'driver.js')];
    config.module.rules = config.module.rules.filter(rule => rule.loader !== 'eslint-loader');
    config.devtool = false;
    Object.assign(config.devServer, { host: '127.0.0.1', client: false, hot: false, liveReload: false });
    config.devServer.devMiddleware.writeToDisk = false;
    const compiler = webpack(config);
    const server = new Server(config.devServer, compiler);
    const built = new Promise((resolve, reject) => {
        compiler.hooks.done.tap('visual', stats => {
            if (stats.hasErrors()) reject(new Error(stats.toString({ all: false, errors: true })));
            else resolve();
        });
        compiler.hooks.failed.tap('visual', reject);
    });
    await server.start();
    await built;
    return server;
}
module.exports = serve;

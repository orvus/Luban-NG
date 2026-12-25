const fs = require('fs');
const path = require('path');
const { productName } = require('../package.json');
const { migratePreferences } = require('./ngPreferences');

// This must precede electron-store, the instance lock and Chromium sessions.
function configureProfile(app) {
    const directory = path.join(app.getPath('appData'), productName);
    fs.mkdirSync(directory, { recursive: true });
    if (!fs.lstatSync(directory).isDirectory()) {
        throw new Error('NG_INVALID_PROFILE_DIRECTORY');
    }
    app.setName(productName);
    app.setPath('userData', directory);
    if (process.platform === 'win32') {
        app.setAppUserModelId('io.github.orvus.lubanng');
    }
}

// Synchronous native dialogs keep the renderer from writing whilst migrating.
// Passing a project path, opening an existing instance or cancelling never imports.
function requestPreferences(app, dialog, argv) {
    if (!argv.includes('--import-preferences')) {
        return;
    }
    const fr = app.getLocale().startsWith('fr');
    const paths = dialog.showOpenDialogSync({
        title: fr ? 'Choisir le profil Luban ou Luban Next' : 'Select a Luban or Luban Next profile',
        properties: ['openDirectory']
    });
    if (!paths || paths.length !== 1) {
        return;
    }
    const sourceDir = paths[0];
    const destinationDir = app.getPath('userData');
    const response = dialog.showMessageBoxSync({
        title: productName,
        type: 'question',
        message: fr ? 'Copier les préférences d’affichage dans Luban NG ?' : 'Copy display preferences into Luban NG?',
        detail: [
            sourceDir, '→', destinationDir, '',
            fr ? 'Les valeurs remplacées seront sauvegardées. Le profil source restera intact.'
                : 'Replaced settings will be backed up. The original profile will be left intact.'
        ].join('\n'),
        buttons: fr ? ['Annuler', 'Copier'] : ['Cancel', 'Copy'],
        defaultId: 0,
        cancelId: 0
    });
    if (response !== 1) {
        return;
    }
    try {
        const { backupDir, files } = migratePreferences({ sourceDir, destinationDir, consent: true });
        const copied = fr ? 'Préférences copiées' : 'Preferences copied';
        const unchanged = fr ? 'Aucune préférence à copier' : 'No preferences to copy';
        dialog.showMessageBoxSync({
            title: productName,
            message: backupDir ? copied : unchanged,
            detail: backupDir ? [...files, path.join(backupDir, 'previous.json')].join('\n') : ''
        });
    } catch (error) {
        const message = fr ? 'Impossible de copier les préférences.' : 'Unable to copy preferences.';
        dialog.showErrorBox(productName, [message, error.code || error.message].join('\n'));
    }
}

module.exports = { configureProfile, requestPreferences };

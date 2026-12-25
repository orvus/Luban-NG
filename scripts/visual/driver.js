// Included in the in-memory test bundle only. All menu events target a disposable workspace.
import i18next from 'i18next';
import store, { dispatch } from '../../src/app/store';
import UniApi from '../../src/app/lib/uni-api';
import api from '../../src/app/api';
import { actions as project } from '../../src/app/flux/project';
import { actions as editor } from '../../src/app/flux/editor';
import { PAGE_PROCESS } from '../../src/app/constants';
import audit from './audit.cjs';

const { getState } = store;
const button = label => [...document.querySelectorAll('button')].find(node => node.innerText === label);
const select = selector => document.querySelector(selector);
const change = suffix => select(`[class*="tool-change-${suffix}"]`);

function processModel(head) {
    const { modelGroup, materials, toolPathGroup, origin } = getState()[head];
    const add = (name, diameter) => {
        const options = { materials, origin, models: modelGroup.getModels() };
        const path = toolPathGroup.createToolPath(options);
        path.name = name;
        if (diameter) path.toolParams = { definitionName: `Ø ${diameter} mm`, toolDiameter: diameter };
        // Add an editing operation only. No toolpath generation or machine commands.
        toolPathGroup.saveToolPath(path, options, false);
    };
    if (head === 'laser') {
        add('Plaque');
    } else {
        add('Ébauche', 3);
        add('Finition', 1);
    }
    dispatch(editor.switchToPage(head, PAGE_PROCESS));
}

window.ngVisual = {
    home: () => Boolean(select('#start-project')),
    async begin(headType, isRotate) {
        await i18next.changeLanguage('fr');
        UniApi.Event.emit('appbar-menu:new-file', { headType, isRotate });
    },
    ready: label => Boolean(button(label)),
    focus: label => button(label).focus(),
    importFile(head, svg) {
        const file = svg ? new File([svg], 'plate.svg', { type: 'image/svg+xml' }) : new File(['invalid'], 'unsupported.stl');
        UniApi.Event.emit(`appbar-menu:${head}.import`, file);
    },
    processModel,
    async save(headType) {
        await dispatch(project.autoSaveEnvironment(headType, true));
        const { body } = await api.env.packageEnv({ headType });
        return body.targetFile;
    },
    clear: head => dispatch(project.clearSavedEnvironment(head)),
    open: file => UniApi.Event.emit('appbar-menu:open-file', file),
    loaded(head, rotary, views, name) {
        const state = getState();
        const { modelGroup, toolPathGroup, materials, progress } = state[head];
        return window.location.hash === `#/${head}` && materials.isRotate === rotary
            && modelGroup.getModels().length === 1 && toolPathGroup.getToolPaths().length === views
            && (!views ? progress === 1 : !state.project.general.opening)
            && (!name || state.project[head].openedFile?.name === name);
    },
    process: head => dispatch(editor.switchToPage(head, PAGE_PROCESS)),
    inspect(head, rotary, view) {
        const checks = [];
        const verify = (id, element) => {
            const issue = audit(element, window);
            if (issue) checks.push(`${id} — ${issue}`);
        };
        const { series, toolHead } = getState().machine;
        if (series !== 'Snapmaker 2.0 A350' || toolHead.laserToolhead !== 'levelTwoLaserToolheadForSM2'
            || toolHead.cncToolhead !== 'levelTwoCNCToolheadForSM2' || i18next.language !== 'fr') {
            checks.push('Profil ou langue inattendus');
        }
        if (view === 'setup') {
            verify('Confirmer', button('Confirmer'));
            verify('Annuler', button('Annuler'));
        } else if (view === 'resume') {
            verify('Reprendre', button('Reprendre'));
        } else if (view === 'error') {
            verify('Titre', select('#modalTitle'));
            verify('Erreur', select('#modalBody > div'));
            verify('Fermer', button('Fermer'));
        } else {
            verify('Création de parcours', button("Créer un chemin d'outil"));
            if (head === 'cnc') {
                verify('Changement de fraise', change('title'));
                verify('Fraises', change('tools'));
                const offset = change('row')?.querySelector('input');
                verify('Décalage Z', offset);
                if (offset?.disabled !== rotary) checks.push('État du décalage Z incorrect');
                if (rotary) verify('Avertissement rotatif', change('warning'));
            }
        }
        return checks;
    }
};

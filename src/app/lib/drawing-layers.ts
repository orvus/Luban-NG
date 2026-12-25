import { moveToInsertPosition } from './object-order';

// Bottom to top on the canvas. No geometry, machining flags or toolpath order
// belong here. IDs missing from the sparse assignment table use the base layer.
export const BASE_LAYER = 'base';
export const LAYER_COLORS = ['#3174d8', '#09806b', '#c25815', '#8457be', '#be4267', '#4f6077'];
export const LAYER_NAME_LIMIT = 64;

export type DrawingLayer = {
    id: string;
    name: string;
    color: string;
    visible: boolean;
    locked: boolean;
};

export type DrawingLayers = {
    version: 1;
    layers: DrawingLayer[];
    assignments: Record<string, string>;
    isolated: string | null;
};

type DrawingObject = { modelID: string; locked?: boolean };

export type LayerChange =
    | { type: 'add'; id: string; name: string }
    | { type: 'rename'; id: string; name: string }
    | { type: 'color'; id: string; color: string }
    | { type: 'order'; id: string; direction: 1 | -1 }
    | { type: 'lock' | 'visibility' | 'isolate' | 'assign' | 'remove'; id: string };

const validColor = (value: string) => typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value);
const layerName = (value: string) => (typeof value === 'string' ? value.trim().slice(0, LAYER_NAME_LIMIT) : '');

function newLayer(id: string, name: string, index = 0): DrawingLayer {
    return { id, name, color: LAYER_COLORS[index % LAYER_COLORS.length], visible: true, locked: false };
}

export function initialDrawingLayers(name: string): DrawingLayers {
    return { version: 1, layers: [newLayer(BASE_LAYER, name)], assignments: {}, isolated: null };
}

// Used at both project boundaries. Keep deleted objects' assignments in memory
// for undo, but never save references to objects that are no longer in the file.
export function readDrawingLayers(data: Partial<DrawingLayers>, models: DrawingObject[], baseName: string): DrawingLayers {
    const state = initialDrawingLayers(baseName);
    if (data?.version !== 1 || !Array.isArray(data.layers)) {
        return state;
    }
    const ids = new Set<string>();
    const layers: DrawingLayer[] = [];
    data.layers.forEach(layer => {
        if (typeof layer?.id !== 'string' || !layer.id || ids.has(layer.id)) {
            return;
        }
        ids.add(layer.id);
        const item = newLayer(layer.id, layerName(layer.name) || baseName, layers.length);
        if (validColor(layer.color)) {
            item.color = layer.color;
        }
        item.visible = layer.visible !== false;
        item.locked = layer.locked === true;
        layers.push(item);
    });
    state.layers = ids.has(BASE_LAYER) ? layers : [...state.layers, ...layers];
    state.isolated = ids.has(data.isolated) ? data.isolated : null;
    const assignments = Object.create(null);
    models.forEach(({ modelID }) => {
        const id = data.assignments?.[modelID];
        if (id !== BASE_LAYER && ids.has(id)) {
            assignments[modelID] = id;
        }
    });
    state.assignments = { ...assignments };
    return state;
}

export function drawingLayerOf(state: DrawingLayers, model: DrawingObject): DrawingLayer {
    const id = state.assignments[model.modelID];
    return state.layers.find(layer => layer.id === id) || state.layers.find(layer => layer.id === BASE_LAYER);
}

export function layerOnScreen(state: DrawingLayers, layer: DrawingLayer) {
    return state.isolated ? state.isolated === layer.id : layer.visible;
}

export function drawingToolsDisabled(opening: boolean, editor: { inProgress?: boolean; SVGCanvasMode?: string; SVGCanvasExt?: { elem?: unknown } }) {
    return !!(opening || editor.inProgress || editor.SVGCanvasMode === 'draw' || editor.SVGCanvasExt?.elem);
}

export function layerEditable(state: DrawingLayers, model: DrawingObject) {
    const layer = drawingLayerOf(state, model);
    return !model.locked && !layer.locked && layerOnScreen(state, layer);
}

export function selectableLayerObjects<T extends DrawingObject & { visible: boolean; locked: boolean }>(
    state: DrawingLayers, models: T[], id: string
): T[] {
    const layer = state.layers.find(item => item.id === id);
    if (!layer || layer.locked || !layerOnScreen(state, layer)) {
        return [];
    }
    return models.filter(item => item.visible && !item.locked && drawingLayerOf(state, item) === layer);
}

export function editDrawingLayers(state: DrawingLayers, action: LayerChange, models: DrawingObject[], selection: DrawingObject[]): DrawingLayers {
    const { id } = action;
    const { layers } = state;
    const index = layers.findIndex(layer => layer.id === id);
    if (action.type === 'add') {
        const name = layerName(action.name);
        return (name && id && index === -1) ? { ...state, layers: [...layers, newLayer(id, name, layers.length)] } : state;
    }
    if (index < 0) {
        return state;
    }
    const layer = layers[index];
    const update = (patch: Partial<DrawingLayer>): DrawingLayers => ({
        ...state, layers: layers.map(item => (item === layer ? { ...layer, ...patch } : item))
    });
    switch (action.type) {
        case 'rename': {
            const name = layerName(action.name);
            return name && name !== layer.name ? update({ name }) : state;
        }
        case 'color':
            return validColor(action.color) && action.color !== layer.color ? update({ color: action.color }) : state;
        case 'order': {
            const order = moveToInsertPosition(layers, index, index + (action.direction > 0 ? 2 : -1));
            return order === layers ? state : { ...state, layers: order };
        }
        case 'visibility':
            return state.isolated ? state : update({ visible: !layer.visible });
        case 'isolate':
            return { ...state, isolated: state.isolated === id ? null : id };
        case 'lock':
            return update({ locked: !layer.locked });
        case 'remove':
            if (id === BASE_LAYER || layer.locked || models.some(model => drawingLayerOf(state, model) === layer)) {
                return state;
            }
            return { ...state, layers: layers.filter(item => item !== layer), isolated: state.isolated === id ? null : state.isolated };
        case 'assign': {
            const live = new Set(models);
            if (layer.locked || selection.some(model => !live.has(model) || !layerEditable(state, model))) {
                return state;
            }
            if (selection.every(model => drawingLayerOf(state, model) === layer)) {
                return state;
            }
            const assignments = Object.assign(Object.create(null), state.assignments);
            selection.forEach(({ modelID }) => {
                if (id === BASE_LAYER) {
                    delete assignments[modelID];
                } else {
                    assignments[modelID] = id;
                }
            });
            return { ...state, assignments: { ...assignments } };
        }
        default:
            return state;
    }
}

// Use an editor-only CSS selector. SVG visibility and model.visible have a
// separate legacy meaning and must survive display changes and isolation.
type CanvasObject = DrawingObject & { elem: SVGElement; pathPreSelectionArea?: SVGElement };
export function syncDrawingCanvas(state: DrawingLayers, models: CanvasObject[]) {
    const stacks = new Map(state.layers.map(layer => [layer.id, [] as SVGElement[]]));
    models.forEach(model => {
        const layer = drawingLayerOf(state, model);
        const hidden = !layerOnScreen(state, layer);
        [model.elem, model.pathPreSelectionArea].forEach(element => {
            if (element) {
                element.toggleAttribute('data-drawing-hidden', hidden);
                element.toggleAttribute('data-drawing-locked', layer.locked);
            }
        });
        if (model.elem?.parentNode) {
            stacks.get(layer.id).push(model.elem);
        }
    });
    if (state.layers.length > 1) {
        stacks.forEach(elements => elements.forEach(elem => elem.parentNode.appendChild(elem)));
    }
}

// Match ToolPath.getState's filter using live modelMap membership. Getting full
// task state during React render would run reconciliation and mutate the paths.
type LinkedPath = { visible: boolean; modelMap: Map<string, unknown> };
export function machiningObjects<T extends DrawingObject & { visible: boolean }>(models: T[], paths: LinkedPath[]): T[] {
    const linked = new Set<string>();
    paths.forEach(path => {
        if (path.visible === true) {
            path.modelMap.forEach((value, id) => linked.add(id));
        }
    });
    return models.filter(model => model.visible === true && linked.has(model.modelID));
}

import { compatibility, OPERATIONS } from './material-lots';
import type { ProjectLot } from './material-lots';
import type { Workshop } from '../machines/a350-profile';

type Path = {
    type?: string;
    modelMode?: string;
    gcodeConfig?: { pathType?: string };
    visible?: boolean;
    visibleModelIDs?: string[];
};

export function identifiedOperation(head: Workshop, path: Path): string | null {
    // A stroke, fill, power level or pass count does not establish laser intent.
    if (head !== 'cnc') return null;
    if (path.type === 'vector') {
        if (path.gcodeConfig?.pathType === 'pocket') return 'cnc.pocket';
        if (path.gcodeConfig?.pathType === 'outline') return 'cnc.contour';
    }
    if (path.type === 'sculpt' || (path.type === 'image' && path.modelMode === 'greyscale')) return 'cnc.relief';
    return null;
}

export function excludedOperations(state, head: Workshop): string[] {
    const selection: ProjectLot = state.project[head]?.materialLot;
    const machine = state.machine.series;
    const module = state.machine.toolHead?.[`${head}Toolhead`];
    const rotary = state[head]?.materials?.isRotate;
    if (!selection || !machine || !module || typeof rotary !== 'boolean') return [];
    return Array.from<string>(OPERATIONS[head]).filter(operation => {
        return compatibility(selection.lot, { machine, module, rotary, operation }) === 'excluded';
    });
}

export function conflictsWithLot(state, head: Workshop, paths: Path[]) {
    const excluded = excludedOperations(state, head);
    if (!excluded.length) return false;
    // The intent explicitly selected in the project may itself become excluded
    // after a module or fixture change, independently of any inferred path type.
    const intent = state.project[head].materialLot.scope.operation;
    return paths.some(path => path && path.visible !== false && path.visibleModelIDs?.length !== 0
        && (excluded.includes(intent) || excluded.includes(identifiedOperation(head, path))));
}

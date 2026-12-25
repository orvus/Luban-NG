import Operation from '../../core/Operation';

// Capture the whole selection before removing any model. Reconstructing an
// operation's modelMap with SvgModels corrupts its per-model preview records.
export default class DeleteOperation2D extends Operation {
    constructor({ modelGroup, svgActions, toolPathGroup }) {
        super();
        this.state = {
            modelGroup,
            svgActions,
            toolPathGroup,
            targets: [...modelGroup.getSelectedModelArray()],
            order: [...modelGroup.models],
            plan: toolPathGroup.snapshotPlan()
        };
    }

    redo() {
        const { modelGroup, svgActions, toolPathGroup, targets } = this.state;
        svgActions.clearSelection();
        const removed = new Set(targets.map(model => model.modelID));
        for (const path of [...toolPathGroup.toolPaths]) {
            // Partially missing references must still block generation until
            // the operator explicitly detaches them or restores the drawing.
            if (path.modelIDs.some(id => removed.has(id)) && !modelGroup.models.some(model => !removed.has(model.modelID)
                && path.modelIDs.includes(model.modelID))) {
                toolPathGroup.deleteToolPath(path.id);
            }
        }
        for (const model of targets) {
            svgActions.svgContentGroup.deleteElement(model.elem);
            modelGroup.removeModel(model, true);
        }
        toolPathGroup.checkoutToolPathStatus();
        toolPathGroup._updated();
    }

    undo() {
        const { modelGroup, svgActions, toolPathGroup, targets, order, plan } = this.state;
        svgActions.clearSelection();
        for (const model of targets) {
            model.setParent(svgActions.svgContentGroup.group);
            model.setPreSelection(svgActions.svgContentGroup.preSelectionGroup);
            modelGroup.object.add(model.meshObject);
            model.meshObject.addEventListener('update', modelGroup.onModelUpdate);
            modelGroup.updateModelNameMap(model.modelName, model.baseName, 'add');
        }
        modelGroup.models = [...order];
        modelGroup.syncDrawingCanvas();
        if (modelGroup.drawingLayers.layers.length === 1) {
            svgActions.orderElements(order.map(model => model.elem));
        }
        modelGroup.modelChanged();
        toolPathGroup.restorePlan(plan);
    }
}

import Operation from '../../core/Operation';
import type { DrawingLayers } from '../../lib/drawing-layers';
import type ModelGroup2D from '../../models/ModelGroup2D';

type LayerOperation = {
    modelGroup: ModelGroup2D;
    svgActions: { clearSelection: () => void };
    from: DrawingLayers;
    to: DrawingLayers;
};

// A selection spanning several objects moves in one history entry.
export default class DrawingLayersOperation extends Operation<LayerOperation> {
    public constructor(props: LayerOperation) {
        super();
        this.state = props;
    }

    public redo() {
        this.apply(this.state.to);
    }

    public undo() {
        this.apply(this.state.from);
    }

    private apply(snapshot: DrawingLayers) {
        const { modelGroup, svgActions } = this.state;
        modelGroup.setDrawingLayers(snapshot);
        if (modelGroup.selectedModelArray.some(model => !modelGroup.layerEditable(model))) {
            svgActions.clearSelection();
        }
    }
}

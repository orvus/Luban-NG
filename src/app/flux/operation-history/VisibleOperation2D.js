import Operation from '../../core/Operation';
import { invalidateGcode } from '../editor/gcode-generation';

// The object eye retains its historical meaning for fabrication. Do not select
// an off-screen object just to exclude it, or change any other selected model.
export default class VisibleOperation2D extends Operation {
    constructor(state) {
        super();
        this.state = state;
    }

    redo() {
        this.apply(this.state.visible);
    }

    undo() {
        this.apply(!this.state.visible);
    }

    apply(visible) {
        const { target, svgActions } = this.state;
        const { modelGroup, elem } = target;
        this.state.updateOutput(invalidateGcode(modelGroup));
        if (modelGroup.selectedModelArray.includes(target)) {
            svgActions.clearSelection();
        }
        modelGroup.setModelVisibility([target], visible);
        elem.visible = visible;
        elem.setAttribute('visibility', visible ? 'visible' : 'hidden');
        modelGroup.modelChanged();
    }
}

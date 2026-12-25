import Operation from '../../core/Operation';
import type { Annotations } from '../../lib/measurements';
import type ModelGroup2D from '../../models/ModelGroup2D';

// Annotation history never changes the model list or invalidates toolpaths.
export default class AnnotationsOperation extends Operation<{ group: ModelGroup2D; from: Annotations; to: Annotations }> {
    public constructor(group: ModelGroup2D, to: Annotations) {
        super();
        this.state = { group, from: group.annotations, to };
    }

    public redo() {
        this.state.group.annotations = this.state.to;
    }

    public undo() {
        this.state.group.annotations = this.state.from;
    }
}

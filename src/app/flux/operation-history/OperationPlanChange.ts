import Operation from '../../core/Operation';
import type ToolPathGroup from '../../toolpaths/ToolPathGroup';

type Snapshot = ReturnType<ToolPathGroup['snapshotPlan']>;

export default class OperationPlanChange extends Operation<{
    group: ToolPathGroup;
    before: Snapshot;
    after: Snapshot;
    onChange: () => void;
}> {
    public constructor(group: ToolPathGroup, before: Snapshot, onChange: () => void) {
        super();
        this.state = { group, before, after: group.snapshotPlan(), onChange };
    }

    public undo() {
        this.state.group.restorePlan(this.state.before);
        this.state.onChange();
    }

    public redo() {
        this.state.group.restorePlan(this.state.after);
        this.state.onChange();
    }
}

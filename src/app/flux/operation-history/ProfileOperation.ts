import Operation from '../../core/Operation';
import type { ProfileState } from '../../machines/a350-profile';

type Change = {
    from: ProfileState;
    to: ProfileState;
    apply: (profile: ProfileState) => void;
};

// Undo affects this project only. Saved local profiles remain available to other projects.
export default class ProfileOperation extends Operation<Change> {
    public constructor(change: Change) {
        super();
        this.state = change;
    }

    public redo() {
        this.state.apply(this.state.to);
    }

    public undo() {
        this.state.apply(this.state.from);
    }
}

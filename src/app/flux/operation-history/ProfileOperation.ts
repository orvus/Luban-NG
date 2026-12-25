import Operation from '../../core/Operation';
import type { ProfileState } from '../../machines/a350-profile';

type Change<T> = {
    from: T;
    to: T;
    apply: (profile: T) => void;
};

// Undo affects this project only. Saved local profiles remain available to other projects.
export default class ProfileOperation<T = ProfileState> extends Operation<Change<T>> {
    public constructor(change: Change<T>) {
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

import CompoundOperation from './CompoundOperation';

const MAX_CAPACITY = 20;

// A batch consists of complete commands, including callbacks. Unlike the
// elements of an individual gesture, these commands can depend on one another.
class Batch extends CompoundOperation {
    public readonly steps: CompoundOperation[] = [];

    public undo() {
        this.steps.slice().reverse().forEach(step => step.undo());
    }

    public redo() {
        this.steps.forEach(step => step.redo());
    }
}

class OperationHistory {
    private operations: CompoundOperation[] = [];
    private index = -1;
    private batch: Batch | null = null;
    private serial = 0;
    private states = [0];
    private saved = 0;

    // A navigation invalidates asynchronous responses even if the user later
    // returns to exactly the same document state.
    public revision = 0;
    public navigation = 0;
    public canUndo = false;
    public canRedo = false;

    public get position() {
        return this.index + 1;
    }

    public get checkpoint() {
        return this.states[this.position];
    }

    public get savedPosition() {
        return this.states.indexOf(this.saved);
    }

    public get dirty() {
        return this.checkpoint !== this.saved;
    }

    public get grouping() {
        return this.batch !== null;
    }

    public markSaved(checkpoint = this.checkpoint) {
        this.saved = checkpoint;
    }

    public size() {
        return this.operations.length;
    }

    private update() {
        this.revision++;
        this.canUndo = !this.grouping && this.index >= 0;
        this.canRedo = !this.grouping && this.position < this.operations.length;
    }

    public get(index: number = this.index): CompoundOperation | null {
        return this.operations[index] || null;
    }

    public beginGroup(label: string) {
        if (this.grouping) throw new Error('Already grouping commands');
        this.batch = new Batch(label);
        this.update();
    }

    public finishGroup(cancel = false) {
        const batch = this.batch;
        if (!batch) return;
        this.batch = null;
        if (cancel) batch.undo();
        if (!cancel && batch.steps.length) {
            this.push(batch);
        } else {
            this.update();
        }
    }

    public push(command: CompoundOperation) {
        if (this.batch) {
            this.batch.steps.push(command);
            return;
        }
        // Keep one identity for each reachable state, including the state
        // before the oldest entry. An index alone aliases discarded branches.
        this.operations.length = this.position;
        this.states.length = this.position + 1;
        this.operations.push(command);
        this.states.push(++this.serial);
        if (this.operations.length > MAX_CAPACITY) {
            this.operations.shift();
            this.states.shift();
        }
        this.index = this.operations.length - 1;
        this.update();
    }

    public pop() {
        if (!this.canUndo) return null;
        const pop = this.operations[this.index--];
        this.operations.length = this.position;
        this.states.length = this.position + 1;
        this.update();
        return pop;
    }

    public clear() {
        this.navigation++;
        this.operations = [];
        this.batch = null;
        this.index = -1;
        this.saved = ++this.serial;
        this.states = [this.saved];
        this.update();
    }

    public undo() {
        if (!this.canUndo) return;
        this.navigation++;
        this.operations[this.index].undo();
        this.index--;
        this.update();
    }

    public redo() {
        if (!this.canRedo) return;
        this.navigation++;
        this.operations[this.position].redo();
        this.index++;
        this.update();
    }

    public filter(fn: (operations: CompoundOperation) => boolean) {
        const states = [this.states[0]];
        let index = -1;
        this.operations = this.operations.filter((command, i) => {
            if (!fn(command)) return false;
            states.push(this.states[i + 1]);
            if (i <= this.index) index++;
            return true;
        });
        this.states = states;
        this.index = index;
        this.update();
    }
}

export default OperationHistory;

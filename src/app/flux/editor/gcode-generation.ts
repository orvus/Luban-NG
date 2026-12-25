// The task manager echoes the submitted ID on success and failure. An
// invalidated task must never repopulate File > Export after an eye change.
const pending = new WeakMap<object, string>();

export function beginGcodeTask(group: object, id: string) {
    pending.set(group, id);
}

export function acceptGcodeResult(group: object, id: string) {
    if (!id || pending.get(group) !== id) {
        return false;
    }
    pending.delete(group);
    return true;
}

export function invalidateGcode(group: object) {
    const interrupted = pending.delete(group);
    return {
        gcodeFile: null,
        isChangedAfterGcodeGenerating: true,
        isGcodeGenerating: false,
        ...(interrupted ? { progress: 1 } : {})
    };
}

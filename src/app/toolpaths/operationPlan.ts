interface Entry {
    id: string;
    visible: boolean;
    modelIDs: string[];
    visibleModelIDs: string[];
    dependsOn: string[];
}

export type OperationIssue = {
    id: string;
    reason: 'empty' | 'hidden' | 'deleted' | 'missing' | 'disabled' | 'order';
    reference?: string;
    blocking: boolean;
};

// Dependencies must already have run. This also catches self-links and cycles.
// Legacy projects can intentionally hide every object of an optional operation.
export function operationIssues(plan: Entry[], objects: Set<string>): OperationIssue[] {
    const issues: OperationIssue[] = [];
    const positions = new Map(plan.map((item, index) => [item.id, index]));
    plan.forEach(({ id, modelIDs, visibleModelIDs, visible, dependsOn }, index) => {
        const deleted = modelIDs.find(ref => !objects.has(ref));
        if (deleted) {
            issues.push({ id, reason: 'deleted', reference: deleted, blocking: visible });
        } else if (modelIDs.length === 0) {
            issues.push({ id, reason: 'empty', blocking: visible });
        } else if (visibleModelIDs.length === 0) {
            issues.push({ id, reason: 'hidden', blocking: false });
        }
        for (const reference of dependsOn) {
            const position = positions.get(reference);
            const required = plan[position];
            const blocking = visible && visibleModelIDs.length > 0;
            if (!required) {
                issues.push({ id, reason: 'missing', reference, blocking });
            } else if (!required.visible || !required.visibleModelIDs.length) {
                issues.push({ id, reason: 'disabled', reference, blocking });
            } else if (position >= index) {
                issues.push({ id, reason: 'order', reference, blocking });
            }
        }
    });
    return issues;
}

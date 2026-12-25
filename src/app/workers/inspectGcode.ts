import { Discrepancy, GcodeLimits, Inspection } from '../../shared/lib/gcodeLimits';
import { GcodeTrace, TraceOptions } from '../../shared/lib/gcodeTrace';

export interface OperationLine {
    line: number;
    id: string;
}

export type InspectionInput = {
    url: string;
    trace: TraceOptions;
    setup: Inspection;
    operations: OperationLine[];
};

export default async function inspectGcode({ url, trace, setup, operations }: InspectionInput) {
    const response = await fetch(url);
    if (!response.ok || !response.body) throw new Error('Unreadable file');
    const stream = response.body.getReader();
    const parser = new GcodeTrace(trace);
    const limits = new GcodeLimits(setup);
    const errors: Discrepancy[] = [];
    const unknown: Discrepancy[] = [];
    const seen = new Set();
    let count = 0;
    let index = 0;
    let operation = null;
    // Operations come from the generator, independently of editable file comments.
    const consume = (events: ReturnType<GcodeTrace['write']>) => {
        for (const event of events) {
            while (index < operations.length && event.line >= operations[index].line) {
                operation = operations[index++].id;
            }
            if (operations.length) event.operation = operation;
            for (const issue of limits.check(event)) {
                if (issue.issue.startsWith('unknown-')) {
                    const key = [issue.issue, issue.space, issue.axis].join('/');
                    if (!seen.has(key)) unknown.push(issue);
                    seen.add(key);
                } else {
                    count++;
                    if (errors.length < 20) errors.push(issue);
                }
            }
        }
    };
    for (;;) {
        const { done, value } = await stream.read();
        if (done) break;
        consume(parser.write(value));
    }
    consume(parser.end());
    return { motions: limits.motions, bounds: limits.bounds, count, errors, unknown };
}

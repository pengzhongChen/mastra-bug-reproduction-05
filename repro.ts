import { parallelWorkWorkflow } from './src/mastra/workflows/parallel-work';

const calls: string[] = ((globalThis as any).__workCalls ??= []);

const run = await parallelWorkWorkflow.createRun();
const result: any = await run.start({ inputData: { item: 0 } });

console.log('status           =', result.status);
console.log('output           =', JSON.stringify(result.output ?? result.result ?? null));
console.log('branches that ran=', JSON.stringify(calls));
console.log('');
console.log('one branch result lost:', calls.length === 2 && Object.keys(result.output ?? result.result ?? {}).length === 1);

process.exit(0);

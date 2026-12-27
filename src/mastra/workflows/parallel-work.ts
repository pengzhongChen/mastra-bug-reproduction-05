import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';

const itemSchema = z.object({ item: z.number() });

const calls: string[] = ((globalThis as any).__workCalls ??= []);

/**
 * Two independent branches that happen to use the same step id. Nothing in
 * `createWorkflow()` rejects this, and both branches run.
 */
const work = (name: string) =>
  createStep({
    id: 'work',
    inputSchema: itemSchema,
    outputSchema: z.object({ from: z.string() }),
    execute: async () => {
      calls.push(`${name}:ran`);
      return { from: name };
    },
  });

export const parallelWorkWorkflow = createWorkflow({
  id: 'parallel-work',
  inputSchema: itemSchema,
  outputSchema: z.any(),
})
  .parallel([work('left'), work('right')])
  .commit();

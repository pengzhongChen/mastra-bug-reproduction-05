import { Mastra } from '@mastra/core/mastra';
import { InMemoryStore } from '@mastra/core/storage';
import { parallelWorkWorkflow } from './workflows/parallel-work';

export const mastra = new Mastra({
  workflows: { parallelWorkWorkflow },
  storage: new InMemoryStore(),
  logger: false,
});

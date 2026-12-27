# Bug reproduction: two `.parallel()` branches with the same step id both run, and one result is silently dropped

`.parallel([work('left'), work('right')])`, where both steps are created with
`id: 'work'`. Nothing in `createWorkflow()` rejects the duplicate id. Both branches
execute, both record their result under the same snapshot key, and the run reports
`success` with only one branch's output.

`@mastra/core` does contain a `duplicate-step-id` rule, but it lives in
`preflightWorkflowDefinition()`, which is only reached from authoring frontends. A
workflow built with `createWorkflow()` is never validated against it.

## Expected vs actual

| | branches that ran | output |
| --- | --- | --- |
| Expected | `left`, `right` | both results |
| **Actual** | `left`, `right` | `{"work":{"from":"right"}}` |

## Steps to reproduce

```bash
npm install
npm run repro
```

Output:

```
status           = success
output           = {"work":{"from":"right"}}
branches that ran= ["left:ran","right:ran"]

one branch result lost: true
```

Both branches ran and the run reports `success`, but only `right`'s result survives.
`left`'s side effects happened and its output is gone.

No API keys, no LLM provider, no database and no Docker services are needed.
`InMemoryStore` is used and the workflow contains no agent or tool.

## Why this matters

Step results are keyed by step id in the run snapshot. Two branches sharing an id write
to the same key, so whichever branch persists last wins and the other branch's result
is unreachable — while the run still reports `success`.

The same id can also be produced without writing it twice: reusing one step instance in
two branches (`.parallel([shared, shared])`) has the same effect.

When the branches suspend instead of completing, the two suspensions also collapse into
one snapshot entry, so only one branch can be resumed.

## Files

| File | Purpose |
| --- | --- |
| `repro.ts` | Starts a run and prints the status, output and which branches ran |
| `src/mastra/workflows/parallel-work.ts` | The `.parallel()` block with two steps sharing the id `work` |
| `src/mastra/index.ts` | Mastra instance (`InMemoryStore`, no logger) |

## Environment

- `@mastra/core` 1.91.0 (also reproduced on 1.92.0-alpha.19)
- `zod` 4.6.7
- Node v24.24.0, npm 11.21.3
- OS: Linux (Ubuntu 22.04)
- Package manager: npm

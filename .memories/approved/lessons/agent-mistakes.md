---
id: lessons.agent-mistakes
type: agent_mistakes
status: approved
scope: repo
repo: agentic-fm-demo
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Agent Mistakes

Recurring mistakes distilled from `.memories/inbox/agent-runs/`. Each entry is
source-backed and promoted only after review.

## Double / naive parsing of SWAPI numeric strings

### When this applies
When touching `packages/shared/src/transform.ts` or any code that reads SWAPI
`height`, `mass`, `population`, or `diameter`.

### Mistake
An agent used `Number(person.mass)` directly, producing `NaN` for `"unknown"`
and mis-parsing comma-grouped populations like `"1,000,000,000"`.

### Correct approach
Always route SWAPI numeric strings through `parseNumeric`, which strips commas
and maps `unknown`/`n/a`/`none` to `null`. Check the existing helper before
adding new parsing.

### Required checks
`./tools/agent-memory/run-task-checks.sh shared`

### Evidence
Fixture rows `C-3PO` (`gender: "n/a"`) and `Stewjon` (`population: "unknown"`)
exist specifically to catch this regression in `transform.test.ts`.

## Executing the ETL CLI on import

### When this applies
When importing the ETL from another workspace (e.g. the API's fallback).

### Mistake
An agent imported the ETL entry that ran `main()` as a side effect, kicking off
the pipeline whenever the module loaded.

### Correct approach
The library entry (`apps/etl/src/index.ts`) only re-exports `runPipeline`. The
CLI with side effects is `apps/etl/src/cli.ts`. Import the package root
(`@demo/etl`) for the library; never import `cli.ts` as a library.

### Required checks
`./tools/agent-memory/run-task-checks.sh etl && ./tools/agent-memory/run-task-checks.sh backend`

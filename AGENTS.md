# Engineering Agent Contract

This monorepo (frontend + api + etl, shared across teams) uses local,
open-source MemU memory. Read this before doing work. Codex, Cursor, and Claude
all follow the same contract.

## Memory source of truth

- Approved memory lives in `.memories/approved/`. **This is the source of truth.**
- Candidate memory lives in `.memories/inbox/` (noisy; may be wrong).
- Generated MemU output lives in `.memories/generated/` (rebuildable).
- Local runtime/cache lives in `.memories/.local/`.
- **Do not use hosted MemU Cloud APIs.** Everything is local.

## Before coding

```bash
./tools/agent-memory/preflight.sh codex "<task description>"
```

Then read and apply:

- `.agent/context/current.md` — retrieved repo conventions, fragile areas, task
  scripts, PR feedback, agent mistakes, testing/CI requirements.
- `.agent/context/model-warning.md` — cost/model-selection warnings, if any.

## Repo map

- `packages/shared` (`@demo/shared`) — domain types + pure helpers.
- `packages/config` (`@demo/config`) — shared ESLint + tsconfig base.
- `apps/etl` (`@demo/etl`) — SWAPI ingest -> normalize -> aggregate.
- `apps/api` (`@demo/api`) — Express API serving the dataset.
- `apps/frontend` (`@demo/frontend`) — Vite + React dashboard.

## During coding

- Keep diffs narrow and workspace-scoped.
- Use deterministic task scripts; do not invent validation commands.
- Do not edit outside the repo. Do not touch secrets.
- Reuse `@demo/shared` types/helpers rather than duplicating them.

## Validation

```bash
./tools/agent-memory/run-task-checks.sh standard     # lint + typecheck (all)
./tools/agent-memory/run-task-checks.sh frontend
./tools/agent-memory/run-task-checks.sh backend
./tools/agent-memory/run-task-checks.sh etl
./tools/agent-memory/run-task-checks.sh shared
./tools/agent-memory/run-task-checks.sh migrations
```

## After coding

```bash
./tools/agent-memory/postrun.sh codex "<task description>"
```

This creates **candidate** memory only, in `.memories/inbox/agent-runs/`. Do not
promote it to `.memories/approved/` without human review.

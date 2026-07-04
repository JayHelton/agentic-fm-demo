---
id: org.engineering-best-practices
type: best_practices
status: approved
scope: org
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Engineering Best Practices

Applies to every team working in this monorepo (frontend, api, etl, shared).

## Keep changes narrow and workspace-scoped
The repo is npm workspaces. A task that only touches `apps/frontend` should not
edit `apps/api` or `packages/shared` unless the contract genuinely changed. When
a shared type in `packages/shared` changes, update every consumer in the same PR.

## Prefer the shared package over duplication
Domain types and helpers live in `@demo/shared`. Do not redefine `Character`,
`Planet`, `CharacterStats`, or re-implement parsing/formatting locally. Import
them so all teams stay in sync.

## Deterministic validation, not invented commands
Use `./tools/agent-memory/run-task-checks.sh <kind>` instead of guessing lint or
test commands. The task kinds map to the real workspace scripts.

## Small, reviewable commits
One logical change per commit. Do not batch unrelated edits. Do not force-push or
amend shared history.

## Never commit secrets or generated artifacts
`.env`, credentials, `data/`, `.memories/generated/`, `.memories/.local/`, and
`node_modules/` are gitignored for a reason. The pre-commit hook enforces this.

---
id: agentic-fm-demo.task-scripts
type: task_scripts
status: approved
scope: repo
repo: agentic-fm-demo
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Task Scripts

Use deterministic scripts instead of inventing commands. All task kinds run
guardrail checks first (cwd inside repo, no secrets in the diff).

## Standard validation (lint + typecheck, all workspaces)
`./tools/agent-memory/run-task-checks.sh standard`

## Frontend
`./tools/agent-memory/run-task-checks.sh frontend`

## Backend / API
`./tools/agent-memory/run-task-checks.sh backend`

## ETL
`./tools/agent-memory/run-task-checks.sh etl`

## Shared domain package
`./tools/agent-memory/run-task-checks.sh shared`

## Migrations
`./tools/agent-memory/run-task-checks.sh migrations`

Each kind maps to the real npm workspace scripts (`npm run lint|typecheck|test`
with `-w @demo/<workspace>`). Prefer the narrowest kind that covers your change.

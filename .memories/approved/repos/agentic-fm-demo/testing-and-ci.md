---
id: agentic-fm-demo.testing-and-ci
type: testing_and_ci
status: approved
scope: repo
repo: agentic-fm-demo
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Testing and CI

## Runner
Node's built-in test runner with tsx loader:
`node --import tsx --test "src/**/*.test.ts"`. Tests live next to source as
`*.test.ts`.

## What each workspace tests
- `@demo/shared` — pure transform/format helpers (`parseNumeric`, `computeStats`, ...).
- `@demo/etl` — `runPipeline` against fixtures, the `--limit` option, and the
  network-failure -> fixtures fallback path (inject `fetchImpl`).
- `@demo/api` — boots `createApp(dataset)` on an ephemeral port and asserts the
  routes via `fetch`. Migrations are tested separately (`test:migrations`).
- `@demo/frontend` — DOM-free logic only (`buildUrl`, display helpers). Never
  render React in tests; the root `npm test` runs under plain Node.

## Before opening a PR
Run the task kind matching your change, or `standard` for cross-cutting edits.
The API test relies on the ETL fixtures fallback, so the ETL fixtures must stay
valid SWAPI-shaped JSON.

## Migrations
`apps/api` ships a fake, in-memory migration runner (`src/migrations.ts`). It has
no real database; it exists so `test:migrations` is a meaningful task kind.

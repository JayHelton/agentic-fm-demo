---
id: agentic-fm-demo.fragile-areas
type: fragile_areas
status: approved
scope: repo
repo: agentic-fm-demo
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Fragile Areas

## SWAPI numeric parsing (`packages/shared/src/transform.ts`)
SWAPI returns numbers as strings with comma grouping (`"1,000,000"`) and uses
`"unknown"` / `"n/a"` / `"none"` for missing values. Always parse through
`parseNumeric`, which strips commas and maps unknowns to `null`. Do not call
`Number(person.height)` directly — it yields `NaN` for `"unknown"` and wrong
values for grouped numbers.

### Required checks
`./tools/agent-memory/run-task-checks.sh shared`

## ETL fetch shape + offline fallback (`apps/etl/src/fetchSwapi.ts`)
Two response shapes exist in the wild: swapi.info returns a bare array, swapi.dev
returns `{ results, next }` with pagination. `loadResource` handles both and
falls back to bundled fixtures on network failure. Keep the fixtures fallback —
CI and the API's cold-start path depend on it. Do not remove the try/catch.

### Required checks
`./tools/agent-memory/run-task-checks.sh etl`

## API dataset loading (`apps/api/src/dataset.ts`)
The API reads `data/swapi-dataset.json` (or `DATA_FILE`) and, if missing, runs
the ETL pipeline in fixtures mode. Tests inject a dataset via `createApp(dataset)`
rather than hitting disk. Keep the app constructor dataset-injectable.

## Cross-team type changes (`packages/shared`)
Changing a `@demo/shared` type ripples into etl, api, and frontend. Update all
consumers and run `standard` checks across the whole repo, not just one workspace.

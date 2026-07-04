---
id: agentic-fm-demo.repo-conventions
type: repo_conventions
status: approved
scope: repo
repo: agentic-fm-demo
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Repo Conventions

## Structure
npm workspaces monorepo shared across teams:

- `packages/shared` (`@demo/shared`) — domain types + pure helpers. No I/O.
- `packages/config` (`@demo/config`) — shared ESLint flat config + tsconfig base.
- `apps/etl` (`@demo/etl`) — fetches SWAPI, normalizes + aggregates, writes `data/swapi-dataset.json`.
- `apps/api` (`@demo/api`) — Express API serving the dataset.
- `apps/frontend` (`@demo/frontend`) — Vite + React dashboard.

## Data flow
`SWAPI -> etl -> data/swapi-dataset.json -> api -> frontend`. The API falls back
to running the ETL pipeline in fixtures mode when the dataset file is absent.

## TypeScript
- Every workspace `tsconfig.json` extends `@demo/config/tsconfig.base.json`.
- The base sets `verbatimModuleSyntax` + `isolatedModules`. Use
  `import type { ... }` for type-only imports.
- `moduleResolution` is `Bundler`. `@demo/shared` internally uses `.js`
  extensions on relative imports (NodeNext-friendly); match the local style.

## Linting
Each workspace `eslint.config.mjs` just re-exports `@demo/config/eslint`. Do not
fork lint rules per team.

## Tests
Node's built-in runner via tsx: `node --import tsx --test "src/**/*.test.ts"`.
No Jest, no Vitest. Frontend tests must be DOM-free (pure logic only), because
the root `npm test` runs them under plain Node.

## Package naming
All internal packages are scoped `@demo/*` and reference each other with `"*"`.

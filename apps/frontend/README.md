# @demo/frontend

A Vite + React + TypeScript single-page dashboard that renders Star Wars (SWAPI) data fetched from the `@demo/api` service.

## Prerequisites

Run `npm install` once from the **monorepo root** before starting any workspace.

## Running the app

1. Start the API (required for data):

   ```sh
   npm run dev -w @demo/api
   ```

2. In a separate terminal, start the frontend dev server:

   ```sh
   npm run dev -w @demo/frontend
   ```

   The Vite dev server will start on <http://localhost:5173> and proxy `/api/*`
   requests to `http://localhost:4000` automatically.

## Other scripts

| Script | Purpose |
|---|---|
| `npm run build -w @demo/frontend` | Production build to `dist/` |
| `npm run preview -w @demo/frontend` | Preview the production build |
| `npm run typecheck -w @demo/frontend` | TypeScript type-check (no emit) |
| `npm run lint -w @demo/frontend` | ESLint |
| `npm test -w @demo/frontend` | Run unit tests (pure logic, no DOM) |

## Environment variable

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `""` (relative) | Base URL of the API. Empty string uses the Vite proxy in dev. Set to `https://your-api.example.com` for production deployments where the frontend and API are on different origins. |

Create a `.env.local` file at the monorepo root or inside `apps/frontend/` to
override the default:

```sh
VITE_API_URL=http://localhost:4000
```

#!/usr/bin/env bash
set -euo pipefail

# Deterministic task scripts. Prefer these over inventing commands.
# Usage: run-task-checks.sh [standard|frontend|backend|etl|shared|migrations]

cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"

PYTHON="${PYTHON:-python3}"
TASK_KIND="${1:-standard}"

"$PYTHON" tools/agent-memory/guardrails.py cwd
"$PYTHON" tools/agent-memory/guardrails.py diff-secrets

case "$TASK_KIND" in
  frontend)
    npm run lint -w @demo/frontend
    npm run typecheck -w @demo/frontend
    npm run test -w @demo/frontend
    ;;

  backend)
    npm run lint -w @demo/api
    npm run typecheck -w @demo/api
    npm run test -w @demo/api
    ;;

  etl)
    npm run lint -w @demo/etl
    npm run typecheck -w @demo/etl
    npm run test -w @demo/etl
    ;;

  shared)
    npm run lint -w @demo/shared
    npm run typecheck -w @demo/shared
    npm run test -w @demo/shared
    ;;

  migrations)
    npm run typecheck -w @demo/api
    npm run test:migrations -w @demo/api
    ;;

  standard)
    npm run lint
    npm run typecheck
    ;;

  *)
    echo "Unknown task kind: $TASK_KIND"
    echo "Valid kinds: standard | frontend | backend | etl | shared | migrations"
    exit 1
    ;;
esac

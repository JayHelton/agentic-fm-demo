#!/usr/bin/env bash
set -euo pipefail

# Cursor adapter: run the shared preflight, then print a prompt to paste
# into Cursor. Cursor rules guide the model; this wrapper enforces the flow.
# Usage: cursor-preflight.sh "task description"

cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"

TASK="${*:-}"
if [ -z "$TASK" ]; then
  echo "Usage: $0 \"task description\""
  exit 1
fi

./tools/agent-memory/preflight.sh cursor "$TASK"

echo
echo "Paste this into Cursor:"
echo
cat <<EOF
Use the local engineering memory workflow.

Task:
$TASK

Before editing, read:
- .agent/context/current.md
- .agent/context/model-warning.md

Use deterministic task scripts (./tools/agent-memory/run-task-checks.sh <kind>).
After editing, run:
./tools/agent-memory/postrun.sh cursor "$TASK"
EOF

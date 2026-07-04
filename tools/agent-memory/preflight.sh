#!/usr/bin/env bash
set -euo pipefail

# Shared preflight: guardrails + cost check + local memory retrieval.
# Usage: preflight.sh <agent> "task description"

cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"

PYTHON="${PYTHON:-python3}"
AGENT="${1:-unknown}"
shift || true
TASK="${*:-}"

if [ -z "$TASK" ]; then
  echo "Usage: $0 <agent> \"task description\""
  exit 1
fi

mkdir -p .agent/context .agent/runs

"$PYTHON" tools/agent-memory/guardrails.py cwd

"$PYTHON" tools/agent-memory/cost_guard.py \
  --agent "$AGENT" \
  --task "$TASK" \
  --mode warn

"$PYTHON" tools/agent-memory/memory_cli.py retrieve "$TASK"

echo
echo "Local memory context:"
echo "  .agent/context/current.md"

if [ -s ".agent/context/model-warning.md" ]; then
  echo
  echo "Model warning:"
  echo "  .agent/context/model-warning.md"
fi

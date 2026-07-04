#!/usr/bin/env bash
set -euo pipefail

# Codex adapter: preflight -> run Codex with the org-memory skill -> postrun.
# Usage: codex-with-memory.sh "task description"

cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"

TASK="${*:-}"
if [ -z "$TASK" ]; then
  echo "Usage: $0 \"task description\""
  exit 1
fi

./tools/agent-memory/preflight.sh codex "$TASK"

codex "Use the org-memory skill. Read .agent/context/current.md and .agent/context/model-warning.md, then complete this task: $TASK"

./tools/agent-memory/postrun.sh codex "$TASK"

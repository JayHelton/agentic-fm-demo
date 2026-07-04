#!/usr/bin/env bash
set -euo pipefail

# Shared postrun: write a candidate agent-run memory to the inbox.
# This is candidate memory ONLY. Never auto-promote it to approved.
# Usage: postrun.sh <agent> "task description"

cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"

AGENT="${1:-unknown}"
shift || true
TASK="${*:-unknown-task}"
TS="$(date +%Y%m%d-%H%M%S)"

RUN_FILE=".memories/inbox/agent-runs/${TS}-${AGENT}.md"
mkdir -p .memories/inbox/agent-runs .agent/runs

cat > "$RUN_FILE" <<EOF
---
id: inbox.agent-run.${TS}.${AGENT}
type: agent_run
status: inbox
scope: repo
repo: ${MEMU_SCOPE_REPO:-agentic-fm-demo}
agent: ${AGENT}
confidence: low
last_reviewed: unreviewed
created_at: ${TS}
---

# Agent Run: ${AGENT}

## Task
${TASK}

## Git status
\`\`\`
$(git status --short)
\`\`\`

## Files changed
\`\`\`
$(git diff --name-only)
\`\`\`

## Diff summary
\`\`\`
$(git diff --stat)
\`\`\`

## Commands run
TODO

## Failures encountered
TODO

## Incorrect assumptions
TODO

## Durable lessons proposed
TODO

## Should this be promoted?
- [ ] No
- [ ] Yes, to agent mistakes
- [ ] Yes, to PR feedback
- [ ] Yes, to repo conventions
- [ ] Yes, to fragile areas
- [ ] Yes, to task scripts
EOF

ln -sf "../../$RUN_FILE" ".agent/runs/current.md"

echo "Created candidate memory:"
echo "  $RUN_FILE"
echo
echo "Review before promotion. Do not auto-promote this to approved memory."

---
name: org-memory
description: Retrieve and persist local engineering memory from .memories using open-source MemU. Use for coding tasks, PR fixes, bug investigations, refactors, and agent self-improvement.
---

# Org Memory Skill

Use local `.memories/` and open-source MemU (or the local fallback retriever).
Never use MemU Cloud.

## Before work

```bash
./tools/agent-memory/preflight.sh codex "<task description>"
```

Read:

- `.agent/context/current.md`
- `.agent/context/model-warning.md`

## During work

Track:

- files touched
- commands run
- failures
- wrong assumptions
- fragile areas
- reviewer risks
- proposed durable lessons

Use deterministic task scripts (`./tools/agent-memory/run-task-checks.sh <kind>`).

## After work

```bash
./tools/agent-memory/postrun.sh codex "<task description>"
```

Only write candidate memory to `.memories/inbox/`. Do not write approved memory
unless explicitly asked; promotion is a reviewed pull request.

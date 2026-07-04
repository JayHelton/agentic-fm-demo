---
id: org.model-selection
type: model_selection
status: approved
scope: org
confidence: high
owner: platform
last_reviewed: 2026-07-04
---

# Model Selection

Machine-readable policy lives in `.memories/policy/model-selection.yml` and is
enforced by `tools/agent-memory/cost_guard.py`. This is the human summary.

## Defaults
- Memory ingestion and retrieval: **local only** (MemU + Ollama, or the local
  fallback retriever). Never hosted MemU Cloud.
- Coding model: the **cheapest capable** default/auto model.

## Before escalating to a premium model
1. Narrow the task to a single workspace.
2. Retrieve local memory (`preflight.sh`) and read `.agent/context/current.md`.
3. Use the deterministic task scripts.
4. Try the default/cheap model first.
5. Escalate only with an explicit reason or a failed cheaper attempt.

## Premium requires explicit approval when
The task touches auth/secrets, is a cross-team migration, is a whole-monorepo
refactor, is a production incident, or explicitly asks for Opus / high reasoning
/ maximum context. The cost guard warns (or blocks in `--mode block`) on these,
and writes `.agent/context/model-warning.md`.

Set `ALLOW_EXPENSIVE_MODEL=1` to acknowledge and proceed locally.

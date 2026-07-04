# `.memories/` — Engineering org memory (source of truth)

This directory is the **human-readable, versioned source of truth** for the
organization's engineering memory. It is compiled/indexed/retrieved locally by
MemU (or a dependency-free fallback retriever) into `.agent/context/` for
coding agents (Cursor, Claude Code, Codex).

**MemU is not the source of truth. `.memories/` is.** MemU is only the local
compiler/index/retriever for the files here. This avoids the worst failure
mode: opaque memory poisoning by agents.

## Flow

```
PR feedback · agent run logs · failed commands · reviewer comments · CI failures
best practices · repo conventions
        |
        v
.memories/inbox/            raw candidate memory (noisy, may be wrong)
        |  human / reviewer promotion (a PR, never automatic)
        v
.memories/approved/         reviewed, durable, source-backed truth
        |  local MemU init  (tools/agent-memory/memory_cli.py init|retrieve)
        v
.agent/context/current.md   per-run retrieved context
        |
        v
Cursor / Claude Code / Codex
        |
        v
new run notes & mistakes -> .memories/inbox/agent-runs/
```

## Layout

| Path | Meaning | Committed? |
|------|---------|------------|
| `approved/` | Reviewed, durable memory. Safe to auto-retrieve. | Yes |
| `policy/` | Model-selection, quality, and guardrail policy (YAML). | Yes |
| `README.md` | This file. | Yes |
| `inbox/` | Raw candidate memory from agents/PRs/CI. Noisy. | Mostly no (see `.gitignore`) |
| `generated/` | MemU-generated index/markdown (rebuildable). | No (README only) |
| `.local/` | MemU local runtime/cache/db. | No (README only) |

## Rules

- `approved/` is the only tier agents may treat as truth.
- `inbox/` may be wrong, noisy, or one-off. Never inject it as truth by default.
- Agents may **write** `inbox/` candidate memory. Only humans/review promote to `approved/`.
- Everything is local. Do **not** use hosted MemU Cloud APIs.

## Memory file format

Every file under `approved/` (and ideally `inbox/`) is Markdown with strict
YAML frontmatter validated by `tools/agent-memory/validate_memory.py`:

```yaml
---
id: <dotted.id>
type: <memory_type>
status: inbox | approved | deprecated
scope: org | repo
repo: agentic-fm-demo        # when scope: repo
confidence: low | medium | high
owner: <team>
last_reviewed: YYYY-MM-DD
---
```

See `tools/agent-memory/` for the CLI, guardrails, and promotion workflow, and
the repo root `AGENTS.md` / `CLAUDE.md` for the agent contract.

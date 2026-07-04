# agentic-fm-demo

A small **npm-workspaces monorepo shared across teams** — a frontend, an API, and
a fake ETL built around the public [Star Wars API (SWAPI)](https://swapi.info) —
wired to a **local, file-based engineering org-memory system** (`.memories/` +
MemU) that Cursor, Claude Code, and Codex all share.

There are two things in this repo:

1. **A demo product** (the apps), so the memory workflow has real code to reason about.
2. **The org-memory system** (the important part), layered on top of the monorepo.

---

## 1. The demo app

```
SWAPI  ->  apps/etl  ->  data/swapi-dataset.json  ->  apps/api  ->  apps/frontend
```

| Workspace | Package | Team | What it does |
|-----------|---------|------|--------------|
| `apps/frontend` | `@demo/frontend` | Frontend | Vite + React dashboard rendering characters + stats. |
| `apps/api` | `@demo/api` | Backend | Express API serving the dataset; fake in-memory migrations. |
| `apps/etl` | `@demo/etl` | Data | Fetches SWAPI, normalizes + aggregates, writes the dataset (offline fixture fallback). |
| `packages/shared` | `@demo/shared` | Shared | Domain types + pure transform/format helpers. |
| `packages/config` | `@demo/config` | Platform | Shared ESLint flat config + tsconfig base. |

### Run it

```bash
npm install

# Generate the dataset (uses live SWAPI, falls back to bundled fixtures offline)
npm run etl                 # or: SWAPI_FIXTURES=1 npm run etl   (force fixtures)

npm run dev:api             # http://localhost:4000/api/stats
npm run dev:frontend        # Vite dev server, proxies /api -> :4000
```

### Check it

```bash
npm run lint
npm run typecheck
npm test
```

Tests use Node's built-in runner via `tsx` (no Jest/Vitest). Frontend tests are
DOM-free (pure logic) so the root `npm test` runs entirely under plain Node.

---

## 2. Local engineering org-memory (MemU)

The design in one line: **`.memories/` is the versioned source of truth; MemU is
only the local compiler/index/retriever for it.** This avoids opaque memory
poisoning by agents — agents may write *candidate* memory, but only humans/review
promote *approved* memory.

```
PR feedback · agent runs · CI failures · reviewer comments · best practices
        |
        v
.memories/inbox/         raw candidate memory (noisy)
        |  human/reviewer promotion (a PR, never automatic)
        v
.memories/approved/      reviewed, durable truth  ── source of truth
        |  local MemU init/retrieve
        v
.agent/context/current.md
        |
        v
Cursor / Claude Code / Codex   ──>  new notes -> .memories/inbox/agent-runs/
```

### Layout

```
.memories/
  approved/        reviewed truth (committed)      org/ · repos/agentic-fm-demo/ · lessons/
  policy/          model-selection / quality / guardrails (YAML, committed)
  inbox/           candidate memory (mostly gitignored)
  generated/       MemU index (rebuildable, gitignored)
  .local/          MemU runtime/cache (gitignored)

tools/agent-memory/
  memu_local.py        MemU wrapper + dependency-free local fallback retriever
  memory_cli.py        init | retrieve | memorize-file
  preflight.sh         guardrails + cost check + retrieve  (run before coding)
  postrun.sh           write candidate agent-run memory     (run after coding)
  run-task-checks.sh   deterministic per-workspace validation
  guardrails.py        block dangerous commands / paths / secret diffs
  cost_guard.py        warn/block on premium model usage
  validate_memory.py   frontmatter + quality bar (pre-commit)
  github_pr_feedback.py  capture PR comments as candidate memory
  cursor-preflight.sh / codex-with-memory.sh   agent wrappers

AGENTS.md · CLAUDE.md · .cursor/rules/ · .claude/ · .agents/skills/org-memory/
```

### Try it (no MemU/Ollama required)

The tooling prefers local MemU + Ollama, but falls back to a dependency-free
local retriever when they are unavailable, so it works in CI today:

```bash
pip install pyyaml python-dotenv           # minimal deps for the fallback
export MEMU_FORCE_LOCAL=1                   # force the fallback retriever

python3 tools/agent-memory/memory_cli.py init
./tools/agent-memory/preflight.sh cursor "Fix SWAPI numeric parsing in shared"
cat .agent/context/current.md              # <- relevant memory, retrieved locally
```

To use the real MemU runtime instead, install `memu-py[document]` (Python 3.13+)
and run Ollama (`qwen2.5-coder:7b` + `nomic-embed-text`); see `.env.example`.

### Deterministic task scripts

```bash
./tools/agent-memory/run-task-checks.sh standard     # lint + typecheck (all)
./tools/agent-memory/run-task-checks.sh frontend|backend|etl|shared|migrations
```

### Guardrails (final safety net)

```bash
git config core.hooksPath .githooks        # enable pre-commit hook
```

The pre-commit hook validates memory frontmatter, blocks secret-file diffs, and
refuses to commit generated/local MemU artifacts.

### Agent adapters

- **Codex** reads `AGENTS.md` + the `org-memory` skill; use `codex-with-memory.sh`.
- **Cursor** reads `.cursor/rules/*.mdc`; use `cursor-preflight.sh`.
- **Claude Code** uses `.claude/hooks/` (UserPromptSubmit / PreToolUse /
  PostToolUseFailure / Stop) to retrieve memory, block dangerous commands,
  capture failures, and write candidate memory — automatically.

All three route through the same scripts, so the memory contract is identical
regardless of which agent is driving.

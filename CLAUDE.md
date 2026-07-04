# Claude Code — Project Guidance

This repository uses local, open-source MemU memory. The full contract is in
[`AGENTS.md`](./AGENTS.md); this file adds Claude-specific notes.

## Automated lifecycle (via `.claude/hooks/`)

Claude Code hooks enforce the memory workflow deterministically:

- **UserPromptSubmit** → runs `preflight.sh claude "<prompt>"`, then injects
  `.agent/context/current.md` and any `model-warning.md` as additional context.
- **PreToolUse (Bash)** → runs `guardrails.py command` and denies dangerous
  shell commands.
- **PostToolUseFailure** → captures failed tool calls to
  `.memories/inbox/ci-failures/`.
- **Stop** → runs `postrun.sh claude`, writing a candidate agent-run memory.

You do not need to run the scripts manually in Claude Code; the hooks do it. Do
still read the injected memory and follow it.

## Rules

- `.memories/approved/` is the source of truth. `.memories/inbox/` is candidate
  memory — never treat it as truth.
- Never promote inbox → approved automatically. Promotion is a reviewed PR.
- Use local MemU/Ollama (or the local fallback). Never hosted MemU Cloud.
- Default to the cheapest capable model; see `.memories/policy/model-selection.yml`.

## Validation

Use the deterministic task scripts (`./tools/agent-memory/run-task-checks.sh <kind>`)
rather than inventing lint/test commands. Kinds: `standard`, `frontend`,
`backend`, `etl`, `shared`, `migrations`.

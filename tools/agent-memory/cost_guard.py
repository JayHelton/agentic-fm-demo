"""Model cost / selection guard.

Classifies a task + requested model against .memories/policy/model-selection.yml
and writes a human-readable warning to .agent/context/model-warning.md. Classify
by internal tier, not hardcoded dollar prices (provider pricing changes).
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[2]
POLICY = ROOT / ".memories" / "policy" / "model-selection.yml"
WARNING_OUT = ROOT / ".agent" / "context" / "model-warning.md"


def load_policy() -> dict:
    if not POLICY.exists():
        return {}
    return yaml.safe_load(POLICY.read_text(encoding="utf-8")) or {}


def contains_any(text: str, patterns: list[str]) -> list[str]:
    lowered = text.lower()
    return [pattern for pattern in patterns if pattern.lower() in lowered]


def classify(
    task: str, agent: str, requested_model: str | None = None
) -> tuple[str, list[str]]:
    policy = load_policy()
    premium_triggers = policy.get("premium_triggers", {}).get("prompt_contains", [])
    expensive_patterns = policy.get("expensive_model_patterns", [])

    reasons: list[str] = []

    trigger_hits = contains_any(task, premium_triggers)
    model_hits = contains_any(requested_model or task, expensive_patterns)

    if trigger_hits:
        reasons.append(f"Task looks premium-risk: {', '.join(trigger_hits)}")
    if model_hits:
        reasons.append(f"Prompt/model mentions expensive mode: {', '.join(model_hits)}")
    if requested_model:
        reasons.append(f"Requested model: {requested_model}")

    if not reasons:
        return "cheap_ok", []

    if os.getenv("ALLOW_EXPENSIVE_MODEL", "0") == "1":
        return "premium_allowed", reasons

    return "warn_or_block", reasons


def write_warning(agent: str, status: str, reasons: list[str]) -> None:
    WARNING_OUT.parent.mkdir(parents=True, exist_ok=True)

    if not reasons:
        WARNING_OUT.write_text("", encoding="utf-8")
        return

    reason_lines = "\n".join(f"- {reason}" for reason in reasons)
    override = "ALLOW_EXPENSIVE_MODEL=1 <agent command>"
    body = (
        "# Model Selection Warning\n\n"
        f"Agent: `{agent}`\n\n"
        f"Status: `{status}`\n\n"
        "## Reason\n"
        f"{reason_lines}\n\n"
        "## Recommended behavior\n"
        "- Use local MemU/Ollama (or the local fallback) for memory ingestion and retrieval.\n"
        "- Start with the cheapest/default coding model that can plausibly handle the task.\n"
        "- Narrow retrieved context before increasing model tier.\n"
        "- Use deterministic task scripts before asking for a premium reasoning pass.\n"
        "- Use premium models only after explicit approval or a failed cheaper attempt.\n\n"
        "To override locally:\n\n"
        f"```bash\n{override}\n```\n"
    )
    WARNING_OUT.write_text(body, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--agent", required=True)
    parser.add_argument("--task", required=True)
    parser.add_argument("--requested-model", default="")
    parser.add_argument("--mode", choices=["warn", "block"], default="warn")
    args = parser.parse_args()

    status, reasons = classify(args.task, args.agent, args.requested_model)
    write_warning(args.agent, status, reasons)

    if reasons:
        print(WARNING_OUT.read_text(encoding="utf-8"))

    if status == "warn_or_block" and args.mode == "block":
        sys.exit(2)


if __name__ == "__main__":
    main()

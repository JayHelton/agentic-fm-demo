from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTEXT = ROOT / ".agent" / "context" / "current.md"
WARNING = ROOT / ".agent" / "context" / "model-warning.md"


def main() -> None:
    payload = json.load(sys.stdin)
    prompt = payload.get("prompt", "")

    if prompt.strip():
        subprocess.run(
            ["bash", "tools/agent-memory/preflight.sh", "claude", prompt],
            cwd=ROOT,
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

    parts: list[str] = []

    if WARNING.exists() and WARNING.read_text(encoding="utf-8").strip():
        parts.append(WARNING.read_text(encoding="utf-8")[:4000])

    if CONTEXT.exists():
        parts.append("# Local MemU Memory\n\n" + CONTEXT.read_text(encoding="utf-8")[:9000])

    if parts:
        print(
            json.dumps(
                {
                    "hookSpecificOutput": {
                        "hookEventName": "UserPromptSubmit",
                        "additionalContext": "\n\n---\n\n".join(parts),
                    }
                }
            )
        )


if __name__ == "__main__":
    main()

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def main() -> None:
    payload = json.load(sys.stdin)
    tool_input = payload.get("tool_input", {})
    command = tool_input.get("command", "")

    result = subprocess.run(
        [
            "python3",
            "tools/agent-memory/guardrails.py",
            "command",
            "--command",
            command,
            "--json",
        ],
        cwd=ROOT,
        text=True,
        capture_output=True,
    )

    try:
        data = json.loads(result.stdout or '{"ok": true, "issues": []}')
    except json.JSONDecodeError:
        data = {"ok": True, "issues": []}

    if not data.get("ok", True):
        print(
            json.dumps(
                {
                    "hookSpecificOutput": {
                        "hookEventName": "PreToolUse",
                        "permissionDecision": "deny",
                        "permissionDecisionReason": "Blocked by repo guardrails:\n"
                        + "\n".join(data.get("issues", [])),
                    }
                }
            )
        )
        sys.exit(0)

    sys.exit(0)


if __name__ == "__main__":
    main()

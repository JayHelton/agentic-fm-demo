from __future__ import annotations

import datetime as dt
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / ".memories" / "inbox" / "ci-failures"


def main() -> None:
    payload = json.load(sys.stdin)
    now = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%d-%H%M%S")

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{now}-tool-failure.md"

    payload_json = json.dumps(payload, indent=2)
    path.write_text(
        (
            "---\n"
            f"id: inbox.tool-failure.{now}\n"
            "type: tool_failure\n"
            "status: inbox\n"
            "scope: repo\n"
            "confidence: low\n"
            "last_reviewed: unreviewed\n"
            f"created_at: {now}\n"
            "---\n\n"
            "# Tool Failure\n\n"
            "> Candidate memory. Review before promotion.\n\n"
            "```json\n"
            f"{payload_json}\n"
            "```\n"
        ),
        encoding="utf-8",
    )

    print(f"Captured tool failure candidate memory: {path}")


if __name__ == "__main__":
    main()

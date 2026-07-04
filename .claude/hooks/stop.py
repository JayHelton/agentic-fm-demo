from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

# Conservative: create candidate memory, never approved memory.
subprocess.run(
    ["bash", "tools/agent-memory/postrun.sh", "claude", "Claude Code session"],
    cwd=ROOT,
    check=False,
)

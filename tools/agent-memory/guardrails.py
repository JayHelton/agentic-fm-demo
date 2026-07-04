"""Workspace and command guardrails.

Blocks dangerous shell commands, work outside the repo, and diffs that touch
likely secret files. Invoked by Claude PreToolUse hooks, the task scripts, and
the git pre-commit hook.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def _repo_root() -> Path:
    try:
        return Path(
            subprocess.check_output(
                ["git", "rev-parse", "--show-toplevel"], text=True
            ).strip()
        )
    except Exception:
        return Path(__file__).resolve().parents[2]


ROOT = _repo_root()


DANGEROUS_COMMAND_PATTERNS = [
    r"\brm\s+-rf\s+/",
    r"\brm\s+-rf\s+\.",
    r"\bgit\s+clean\s+-fdx\b",
    r"\bsudo\b",
    r"\bchmod\s+-R\s+777\b",
    r"\bchown\s+-R\b",
    r"\bcurl\b.*\|\s*(sh|bash)",
    r"\bwget\b.*\|\s*(sh|bash)",
    r"\bdd\s+if=",
    r"\bmkfs\b",
    r":\(\)\s*\{\s*:\|:&\s*\}\s*;:",
]


SECRET_PATH_PATTERNS = [
    r"(^|/)\.env($|\.)",
    r"(^|/)id_rsa$",
    r"(^|/)id_ed25519$",
    r"(^|/)credentials($|\.)",
    r"(^|/)secrets?($|\.)",
    r"private[-_]?key",
]


def is_inside_repo(path: Path) -> bool:
    try:
        path.resolve().relative_to(ROOT.resolve())
        return True
    except ValueError:
        return False


def check_cwd() -> list[str]:
    cwd = Path.cwd()
    if not is_inside_repo(cwd):
        return [f"Current directory is outside repo: {cwd}"]
    return []


def check_command(command: str) -> list[str]:
    issues: list[str] = []

    for pattern in DANGEROUS_COMMAND_PATTERNS:
        if re.search(pattern, command, flags=re.IGNORECASE):
            issues.append(f"Dangerous command pattern matched: `{pattern}`")

    # Inspect whitespace/separator-delimited tokens so that slashes embedded in
    # scoped package names (e.g. `@demo/api`) or flags are not mistaken for
    # absolute paths. Only tokens that *start* with "/" or "../" are checked.
    for token in re.split(r"[\s;&|]+", command):
        token = token.strip("\"'")
        if not token:
            continue
        if token.startswith("/") or token.startswith("../"):
            path = Path(token)
            resolved_outside = not is_inside_repo(path)
            if (path.is_absolute() or token.startswith("../")) and resolved_outside:
                issues.append(f"Command references path outside repo: `{token}`")

    return issues


SECRET_PATH_ALLOWLIST_SUFFIXES = (".example", ".sample", ".template", ".dist")


def check_git_diff_for_secrets() -> list[str]:
    try:
        staged = subprocess.check_output(
            ["git", "diff", "--cached", "--name-only"], cwd=ROOT, text=True
        ).splitlines()
        unstaged = subprocess.check_output(
            ["git", "diff", "--name-only"], cwd=ROOT, text=True
        ).splitlines()
    except Exception:
        return []

    issues: list[str] = []
    for name in set(staged + unstaged):
        if name.endswith(SECRET_PATH_ALLOWLIST_SUFFIXES):
            continue
        for pattern in SECRET_PATH_PATTERNS:
            if re.search(pattern, name, flags=re.IGNORECASE):
                issues.append(f"Diff touches likely secret file: `{name}`")
    return issues


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("check", choices=["cwd", "command", "diff-secrets", "all"])
    parser.add_argument("--command", default="")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    issues: list[str] = []

    if args.check in {"cwd", "all"}:
        issues.extend(check_cwd())
    if args.check in {"command", "all"}:
        issues.extend(check_command(args.command))
    if args.check in {"diff-secrets", "all"}:
        issues.extend(check_git_diff_for_secrets())

    if args.json:
        print(json.dumps({"ok": not issues, "issues": issues}))
    else:
        for issue in issues:
            print(f"BLOCKED: {issue}", file=sys.stderr)

    sys.exit(1 if issues else 0)


if __name__ == "__main__":
    main()

"""Validate memory markdown quality.

Enforces frontmatter, status/confidence enums, no-secrets, and the approved-tier
quality bar from .memories/policy/memory-quality.yml. Run by the pre-commit hook.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[2]
MEMORIES = ROOT / ".memories"

REQUIRED_KEYS = {"id", "type", "status", "scope", "confidence"}
ALLOWED_STATUS = {"inbox", "approved", "deprecated"}
ALLOWED_CONFIDENCE = {"low", "medium", "high"}

SECRET_PATTERNS = [
    r"sk-[A-Za-z0-9]{20,}",
    r"ghp_[A-Za-z0-9]{20,}",
    r"BEGIN RSA PRIVATE KEY",
    r"BEGIN OPENSSH PRIVATE KEY",
    r"password\s*[:=]\s*['\"][^'\"]+['\"]",
]


def parse_frontmatter(text: str) -> tuple[dict, str]:
    if not text.startswith("---\n"):
        raise ValueError("Missing YAML frontmatter")
    end = text.find("\n---\n", 4)
    if end == -1:
        raise ValueError("Unclosed YAML frontmatter")
    raw = text[4:end]
    body = text[end + 5:]
    data = yaml.safe_load(raw) or {}
    return data, body


def validate_file(path: Path) -> list[str]:
    text = path.read_text(encoding="utf-8")
    rel = path.relative_to(ROOT)

    try:
        meta, body = parse_frontmatter(text)
    except Exception as error:
        return [f"{rel}: {error}"]

    issues: list[str] = []

    missing = REQUIRED_KEYS - set(meta)
    if missing:
        issues.append(f"{rel}: missing frontmatter keys: {sorted(missing)}")

    if meta.get("status") not in ALLOWED_STATUS:
        issues.append(f"{rel}: invalid status: {meta.get('status')}")

    if meta.get("confidence") not in ALLOWED_CONFIDENCE:
        issues.append(f"{rel}: invalid confidence: {meta.get('confidence')}")

    for pattern in SECRET_PATTERNS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            issues.append(f"{rel}: possible secret matched pattern `{pattern}`")

    if meta.get("status") == "approved" and meta.get("confidence") == "low":
        issues.append(f"{rel}: approved memory cannot have low confidence")

    if meta.get("status") == "approved" and "TODO" in body:
        issues.append(f"{rel}: approved memory contains TODO")

    return issues


def main() -> None:
    if not MEMORIES.exists():
        print("No .memories/ directory found; nothing to validate.")
        return

    files = [
        path
        for path in MEMORIES.rglob("*.md")
        if "generated" not in path.parts
        and ".local" not in path.parts
        and path.name != "README.md"
    ]

    issues: list[str] = []
    for path in files:
        issues.extend(validate_file(path))

    for issue in issues:
        print(issue, file=sys.stderr)

    if issues:
        print(f"\n{len(issues)} memory validation issue(s) across {len(files)} files.", file=sys.stderr)
    else:
        print(f"Validated {len(files)} memory files: OK.")

    sys.exit(1 if issues else 0)


if __name__ == "__main__":
    main()

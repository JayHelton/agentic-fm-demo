"""Capture PR review + issue comments as candidate memory.

Writes to .memories/inbox/pr-feedback/. This is candidate memory only; it must
be distilled by a human/reviewer before promotion to approved. Requires
GITHUB_TOKEN.
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path

import requests


def gh_get(url: str, token: str) -> list[dict]:
    response = requests.get(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
        },
        timeout=30,
    )
    response.raise_for_status()
    return response.json()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--owner", required=True)
    parser.add_argument("--repo", required=True)
    parser.add_argument("--pr", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()

    token = os.getenv("GITHUB_TOKEN")
    if not token:
        raise RuntimeError("GITHUB_TOKEN is required")

    base = f"https://api.github.com/repos/{args.owner}/{args.repo}"
    review_comments = gh_get(f"{base}/pulls/{args.pr}/comments", token)
    issue_comments = gh_get(f"{base}/issues/{args.pr}/comments", token)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    lines = [
        "---",
        f"id: inbox.pr-feedback.{args.pr}",
        "type: pr_review_feedback",
        "status: inbox",
        "scope: repo",
        f"repo: {args.repo}",
        "confidence: medium",
        f"source: PR #{args.pr}",
        "last_reviewed: unreviewed",
        "---",
        "",
        f"# PR Feedback: #{args.pr}",
        "",
        "> Candidate memory. Distill durable lessons into approved/ via review.",
        "",
        "## Inline comments",
    ]

    for comment in review_comments:
        lines.extend(
            [
                "",
                f"### {comment.get('path')}:{comment.get('line')}",
                comment.get("body", ""),
            ]
        )

    lines.extend(["", "## General comments"])
    for comment in issue_comments:
        lines.extend(["", "### Comment", comment.get("body", "")])

    out.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()

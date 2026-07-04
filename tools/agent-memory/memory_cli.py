"""CLI wrapper around the local MemU runtime.

  init            ingest .memories/approved and export a generated index
  retrieve TASK   retrieve task-relevant memory into .agent/context/current.md
  memorize-file   ingest a single file (e.g. a promoted candidate) into the index

MemU is programmatic (MemoryService), not a built-in CLI/server, so this is the
repo's own CLI on top of it. See tools/agent-memory/memu_local.py.
"""

from __future__ import annotations

import argparse
import asyncio
import json
from pathlib import Path
from typing import Any

from memu_local import (
    GENERATED_DIR,
    ROOT,
    get_service,
    memory_files,
    scope,
)

CONTEXT_DIR = ROOT / ".agent" / "context"
RUNS_DIR = ROOT / ".agent" / "runs"


def stringify_result(result: Any) -> str:
    if isinstance(result, str):
        return result

    chunks: list[str] = []

    if isinstance(result, dict):
        categories = result.get("categories", [])
        items = result.get("items", [])
        resources = result.get("resources", [])

        if categories:
            chunks.append("# Retrieved Memory Categories")
            for category in categories:
                name = category.get("name") or category.get("title") or "unknown"
                content = (
                    category.get("content")
                    or category.get("summary")
                    or category.get("description")
                    or ""
                )
                chunks.append(f"## {name}\n{content}".strip())

        if items:
            chunks.append("# Retrieved Memory Items")
            for item in items:
                summary = (
                    item.get("summary")
                    or item.get("content")
                    or item.get("text")
                    or ""
                )
                memory_type = item.get("memory_type") or item.get("type") or "memory"
                if summary:
                    chunks.append(f"- [{memory_type}] {summary}")

        if resources:
            chunks.append("# Source Resources")
            for resource in resources[:10]:
                name = (
                    resource.get("name")
                    or resource.get("resource_url")
                    or resource.get("id")
                    or "source"
                )
                desc = resource.get("description") or ""
                chunks.append(f"- {name}: {desc}")

    if not chunks:
        return json.dumps(result, indent=2, default=str)

    return "\n\n".join(chunks)


async def ingest_approved(service: Any) -> None:
    for path in memory_files():
        await service.memorize(
            resource_url=str(path),
            modality="document",
            user=scope(
                {
                    "source_type": "approved_memory",
                    "memory_file": str(path.relative_to(ROOT)),
                }
            ),
        )


async def init_memory() -> None:
    service = get_service()
    await ingest_approved(service)

    GENERATED_DIR.mkdir(parents=True, exist_ok=True)

    if hasattr(service, "export_memory_files"):
        try:
            await service.export_memory_files(output_dir=str(GENERATED_DIR), user=scope())
        except TypeError:
            await service.export_memory_files(str(GENERATED_DIR))

    backend = getattr(service, "backend", "memu")
    print(f"Ingested {len(memory_files())} approved memory files (backend={backend}).")
    print(f"Generated index: {GENERATED_DIR / 'INDEX.md'}")


async def retrieve(task: str) -> None:
    service = get_service()
    await ingest_approved(service)

    result = await service.retrieve(
        queries=[
            {
                "role": "user",
                "content": {
                    "text": f"""
Retrieve local engineering memory for this coding task.

Task:
{task}

Prioritize:
- approved repo conventions
- known fragile areas
- task scripts
- prior PR feedback
- prior agent mistakes
- testing and CI requirements
- cost/model-selection rules
"""
                },
            }
        ],
        where=scope(),
    )

    CONTEXT_DIR.mkdir(parents=True, exist_ok=True)
    out = CONTEXT_DIR / "current.md"
    header = f"<!-- retrieved for task: {task} -->\n\n"
    out.write_text(header + stringify_result(result), encoding="utf-8")

    print(f"Wrote retrieved memory to {out}")


async def memorize_file(path: str, source_type: str) -> None:
    service = get_service()

    target = Path(path)
    if not target.exists():
        raise FileNotFoundError(path)

    await ingest_approved(service)

    await service.memorize(
        resource_url=str(target),
        modality="document",
        user=scope(
            {
                "source_type": source_type,
                "memory_file": str(target.relative_to(ROOT))
                if target.is_relative_to(ROOT)
                else str(target),
            }
        ),
    )

    print(f"Memorized {source_type}: {target}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Local org-memory CLI (MemU wrapper).")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("init", help="Ingest approved memory and export the index.")

    retrieve_cmd = sub.add_parser("retrieve", help="Retrieve memory for a task.")
    retrieve_cmd.add_argument("task")

    memorize_cmd = sub.add_parser("memorize-file", help="Ingest a single file.")
    memorize_cmd.add_argument("path")
    memorize_cmd.add_argument("--source-type", default="manual")

    args = parser.parse_args()

    if args.cmd == "init":
        asyncio.run(init_memory())
    elif args.cmd == "retrieve":
        asyncio.run(retrieve(args.task))
    elif args.cmd == "memorize-file":
        asyncio.run(memorize_file(args.path, args.source_type))


if __name__ == "__main__":
    main()

"""Local MemU service wrapper for this monorepo.

Design contract (see .memories/README.md):

  * `.memories/approved/` is the source of truth.
  * MemU (or the local fallback below) is only the compiler/index/retriever.
  * Everything runs locally. Never call hosted MemU Cloud APIs.

The most portable baseline is an in-memory index rebuilt from `.memories` on
each preflight, so the markdown files stay canonical. When `memu-py` (Python
3.13+) and Ollama are available they are used; otherwise a dependency-free
`LocalMemoryService` provides the same async interface using keyword-overlap
retrieval. This keeps `init`/`retrieve` working in CI and on machines without
MemU/Ollama installed.
"""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any

try:  # dotenv is optional; the tooling still works without it.
    from dotenv import load_dotenv

    load_dotenv()
except Exception:  # pragma: no cover - best effort
    pass


ROOT = Path(__file__).resolve().parents[2]
MEMORIES_DIR = ROOT / ".memories"
APPROVED_DIR = MEMORIES_DIR / "approved"
INBOX_DIR = MEMORIES_DIR / "inbox"
GENERATED_DIR = MEMORIES_DIR / "generated"

ORG = os.getenv("MEMU_SCOPE_ORG", "engineering")
REPO = os.getenv("MEMU_SCOPE_REPO", ROOT.name)


def scope(extra: dict | None = None) -> dict:
    value = {"org_id": ORG, "repo": REPO}
    if extra:
        value.update(extra)
    return value


def memory_files(include_inbox: bool = False) -> list[Path]:
    """Every markdown memory file that should be indexed.

    `approved/` is always included; `inbox/` only during experiments. The
    `generated/` and `.local/` trees are always skipped.
    """
    roots = [APPROVED_DIR]
    if include_inbox:
        roots.append(INBOX_DIR)

    files: list[Path] = []
    for root in roots:
        if not root.exists():
            continue
        for path in root.rglob("*.md"):
            if any(part in {".local", "generated"} for part in path.parts):
                continue
            files.append(path)
    return sorted(files)


# ---------------------------------------------------------------------------
# Shared markdown helpers
# ---------------------------------------------------------------------------

_FRONTMATTER_RE = re.compile(r"^---\n(.*?)\n---\n", re.DOTALL)


def parse_document(text: str, path: Path) -> tuple[dict, str, str]:
    """Return (frontmatter_dict, body, title) for a memory markdown file."""
    meta: dict = {}
    body = text
    match = _FRONTMATTER_RE.match(text)
    if match:
        body = text[match.end():]
        try:
            import yaml

            meta = yaml.safe_load(match.group(1)) or {}
        except Exception:
            meta = {}

    title = path.stem
    for line in body.splitlines():
        if line.startswith("# "):
            title = line[2:].strip()
            break
    return meta, body, title


# ---------------------------------------------------------------------------
# Dependency-free local fallback retriever
# ---------------------------------------------------------------------------

_TOKEN_RE = re.compile(r"[a-zA-Z0-9_./-]{3,}")
_STOPWORDS = {
    "the", "and", "for", "this", "that", "with", "from", "into", "when",
    "task", "retrieve", "local", "memory", "prioritize", "coding", "should",
}


def _tokenize(text: str) -> list[str]:
    return [t for t in _TOKEN_RE.findall(text.lower()) if t not in _STOPWORDS]


class LocalMemoryService:
    """A tiny, offline stand-in for MemU's MemoryService.

    It ingests the same markdown files, keeps an in-memory index, scores
    documents by keyword overlap with the query, and can export a generated
    INDEX.md. It intentionally mirrors the async surface used by memory_cli.py.
    """

    backend = "local-fallback"

    def __init__(self) -> None:
        self._docs: list[dict[str, Any]] = []

    async def memorize(
        self,
        resource_url: str | None = None,
        modality: str = "document",  # noqa: ARG002 - kept for API parity
        user: dict | None = None,
        **_: Any,
    ) -> None:
        if not resource_url:
            return
        path = Path(resource_url).resolve()
        text = path.read_text(encoding="utf-8")
        meta, body, title = parse_document(text, path)
        rel = str(path.relative_to(ROOT)) if _is_relative(path, ROOT) else str(path)

        self._docs = [doc for doc in self._docs if doc["path"] != str(path)]
        self._docs.append(
            {
                "path": str(path),
                "rel": rel,
                "title": title,
                "meta": meta,
                "body": body,
                "tokens": _tokenize(f"{title} {title} {body}"),
                "source_type": (user or {}).get("source_type", "memory"),
            }
        )

    async def retrieve(
        self,
        queries: list[dict] | None = None,
        where: dict | None = None,  # noqa: ARG002 - single-repo scope
        **_: Any,
    ) -> dict:
        query_text = _extract_query_text(queries or [])
        query_tokens = _tokenize(query_text)

        scored: list[tuple[float, dict]] = []
        for doc in self._docs:
            score = _score(query_tokens, doc["tokens"])
            scored.append((score, doc))

        scored.sort(key=lambda item: item[0], reverse=True)
        top = [doc for score, doc in scored if score > 0][:6]
        if not top:  # nothing matched: fall back to all approved docs
            top = [doc for _, doc in scored][:6]

        categories = [
            {"name": doc["title"], "content": _excerpt(doc["body"], 800)}
            for doc in top
        ]
        items = [
            {
                "memory_type": doc["meta"].get("type", "memory"),
                "summary": f"{doc['title']} ({doc['rel']})",
            }
            for doc in top
        ]
        resources = [
            {"name": doc["rel"], "description": doc["title"]} for doc in top
        ]
        return {"categories": categories, "items": items, "resources": resources}

    async def export_memory_files(
        self,
        output_dir: str | None = None,
        user: dict | None = None,  # noqa: ARG002
        **_: Any,
    ) -> None:
        out_dir = Path(output_dir) if output_dir else GENERATED_DIR
        out_dir.mkdir(parents=True, exist_ok=True)
        lines = [
            "# Generated Memory Index",
            "",
            f"Backend: `{self.backend}`  |  Scope: `{ORG}/{REPO}`",
            f"Indexed documents: {len(self._docs)}",
            "",
            "> Rebuildable artifact. Source of truth is `.memories/approved/`.",
            "",
        ]
        for doc in sorted(self._docs, key=lambda d: d["rel"]):
            meta = doc["meta"]
            lines.append(f"## {doc['title']}")
            lines.append(
                f"- file: `{doc['rel']}`\n"
                f"- type: `{meta.get('type', 'unknown')}`\n"
                f"- scope: `{meta.get('scope', 'unknown')}`\n"
                f"- confidence: `{meta.get('confidence', 'unknown')}`"
            )
            lines.append("")
        (out_dir / "INDEX.md").write_text("\n".join(lines), encoding="utf-8")


def _is_relative(path: Path, base: Path) -> bool:
    try:
        path.resolve().relative_to(base.resolve())
        return True
    except ValueError:
        return False


def _extract_query_text(queries: list[dict]) -> str:
    parts: list[str] = []
    for query in queries:
        content = query.get("content")
        if isinstance(content, dict):
            parts.append(str(content.get("text", "")))
        elif isinstance(content, str):
            parts.append(content)
    return "\n".join(parts)


def _score(query_tokens: list[str], doc_tokens: list[str]) -> float:
    if not query_tokens:
        return 0.0
    doc_set = set(doc_tokens)
    hits = sum(1 for token in query_tokens if token in doc_set)
    return hits / len(query_tokens)


def _excerpt(body: str, limit: int) -> str:
    trimmed = body.strip()
    return trimmed if len(trimmed) <= limit else trimmed[:limit].rstrip() + " …"


# ---------------------------------------------------------------------------
# Real MemU service (used when memu-py is installed)
# ---------------------------------------------------------------------------


def _build_memu_service() -> Any:
    try:
        from memu import MemoryService  # type: ignore
    except ImportError:  # pragma: no cover - alt name across versions
        from memu import MemUService as MemoryService  # type: ignore

    return MemoryService(
        llm_profiles={
            "default": {
                "client_backend": "sdk",
                "base_url": os.getenv("MEMU_LLM_BASE_URL", "http://localhost:11434/v1"),
                "api_key": os.getenv("MEMU_LLM_API_KEY", "ollama"),
                "chat_model": os.getenv("MEMU_CHAT_MODEL", "qwen2.5-coder:7b"),
            },
            "embedding": {
                "client_backend": "sdk",
                "base_url": os.getenv("MEMU_LLM_BASE_URL", "http://localhost:11434/v1"),
                "api_key": os.getenv("MEMU_LLM_API_KEY", "ollama"),
                "embed_model": os.getenv("MEMU_EMBED_MODEL", "nomic-embed-text"),
            },
        },
        database_config={
            "metadata_store": {
                "provider": os.getenv("MEMU_STORAGE_PROVIDER", "inmemory"),
            }
        },
        retrieve_config={
            "method": "rag",
            "route_intention": False,
            "sufficiency_check": False,
        },
    )


def get_service() -> Any:
    """Return a MemU MemoryService, or the local fallback when unavailable."""
    if os.getenv("MEMU_FORCE_LOCAL", "0") == "1":
        return LocalMemoryService()
    try:
        return _build_memu_service()
    except Exception as error:  # pragma: no cover - depends on environment
        print(f"[memu] MemU unavailable ({error}); using local fallback retriever.")
        return LocalMemoryService()

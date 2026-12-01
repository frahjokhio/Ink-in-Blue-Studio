"""Persist generated carousel outlines as JSON files on disk.

Local: data/saved-carousels/
Vercel: /tmp/ink-in-blue-saved-carousels (writable; ephemeral — UI also downloads a copy)
"""

from __future__ import annotations

import json
import os
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.runtime import is_vercel

ROOT = Path(__file__).resolve().parent.parent


def get_save_dir() -> Path:
    """Writable save directory for the current runtime."""
    if is_vercel():
        base = Path(os.getenv("TMPDIR") or os.getenv("TEMP") or "/tmp")
        return base / "ink-in-blue-saved-carousels"
    return ROOT / "data" / "saved-carousels"


def _ensure_dir() -> Path:
    directory = get_save_dir()
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def _display_path(path: Path) -> str:
    try:
        return str(path.relative_to(ROOT)).replace("\\", "/")
    except ValueError:
        return str(path).replace("\\", "/")


def _slugify(text: str, fallback: str = "carousel") -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", (text or "").strip().lower()).strip("-")
    return (cleaned[:48] or fallback)


def _utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def normalize_slides(slides: list[dict[str, Any]] | None) -> list[dict[str, str]]:
    cleaned: list[dict[str, str]] = []
    for idx, item in enumerate(slides or []):
        if not isinstance(item, dict):
            continue
        headline = str(item.get("headline") or "").strip()
        body = str(item.get("body") or "").strip()
        role = str(item.get("role") or "").strip() or f"Slide {idx + 1}"
        if not headline and not body:
            continue
        cleaned.append(
            {
                "role": role,
                "headline": headline or f"Slide {idx + 1}",
                "body": body,
            }
        )
        if len(cleaned) >= 6:
            break
    return cleaned


def save_carousel(
    *,
    slides: list[dict[str, Any]],
    idea: str = "",
    provider: str = "gemini",
    title: str = "",
    source: str = "manual",
) -> dict[str, Any]:
    cleaned = normalize_slides(slides)
    if len(cleaned) < 1:
        raise ValueError("Add at least one slide with a hook or description before saving")

    idea_text = (idea or "").strip()
    provider_name = (provider or "gemini").strip().lower() or "gemini"
    source_name = (source or "manual").strip().lower() or "manual"
    title_text = (title or "").strip()
    if not title_text:
        title_text = cleaned[0]["headline"][:80] if cleaned else "Untitled carousel"

    created_at = _utc_now()
    short_id = uuid.uuid4().hex[:10]
    stamp = created_at.replace(":", "").replace("-", "")
    filename = f"{stamp}_{_slugify(title_text)}_{short_id}.json"
    path = _ensure_dir() / filename

    record = {
        "id": short_id,
        "filename": filename,
        "created_at": created_at,
        "title": title_text,
        "idea": idea_text,
        "provider": provider_name,
        "source": source_name,
        "slide_count": len(cleaned),
        "slides": cleaned,
        "ephemeral": is_vercel(),
    }
    path.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    record["path"] = _display_path(path)
    return record


def list_carousels(limit: int = 100) -> list[dict[str, Any]]:
    directory = get_save_dir()
    if not directory.is_dir():
        try:
            directory = _ensure_dir()
        except OSError:
            return []
    limit = max(1, min(int(limit or 100), 500))
    items: list[dict[str, Any]] = []
    for path in sorted(directory.glob("*.json"), reverse=True):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if not isinstance(data, dict):
            continue
        items.append(
            {
                "id": str(data.get("id") or path.stem),
                "filename": path.name,
                "created_at": data.get("created_at"),
                "title": data.get("title") or path.stem,
                "idea": data.get("idea") or "",
                "provider": data.get("provider") or "gemini",
                "source": data.get("source") or "manual",
                "slide_count": data.get("slide_count")
                or len(data.get("slides") or []),
                "path": _display_path(path),
                "ephemeral": bool(data.get("ephemeral")) or is_vercel(),
            }
        )
        if len(items) >= limit:
            break
    return items


def get_carousel(carousel_id: str) -> dict[str, Any] | None:
    needle = (carousel_id or "").strip()
    if not needle:
        return None
    directory = get_save_dir()
    if not directory.is_dir():
        return None
    for path in directory.glob("*.json"):
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        if not isinstance(data, dict):
            continue
        if str(data.get("id") or "") == needle or path.stem.endswith(needle) or path.name == needle:
            data = dict(data)
            data["filename"] = path.name
            data["path"] = _display_path(path)
            return data
    return None

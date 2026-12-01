"""Env helpers that work with or without python-dotenv installed."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Mapping


def load_env_file(path: Path) -> None:
    """Load a .env file when present. No-op if python-dotenv is unavailable."""
    try:
        from dotenv import load_dotenv
    except ImportError:
        return
    load_dotenv(path)


def read_env_file(path: Path) -> Mapping[str, str | None]:
    """Read .env values. Returns {} if python-dotenv is unavailable."""
    try:
        from dotenv import dotenv_values
    except ImportError:
        return {}
    values = dotenv_values(path)
    return values or {}


def env_value(name: str, default: str = "", *, root: Path | None = None) -> str:
    """Prefer live .env file values, then process env, then default."""
    file_vals: Mapping[str, str | None] = {}
    if root is not None:
        file_vals = read_env_file(root / ".env")
    return (file_vals.get(name) or os.getenv(name) or default or "").strip()

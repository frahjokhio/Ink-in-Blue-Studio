"""Runtime environment flags for local vs Vercel deployments."""

from __future__ import annotations

import os
from contextvars import ContextVar

_request_oidc_token: ContextVar[str | None] = ContextVar(
    "ink_in_blue_vercel_oidc_token",
    default=None,
)


def _truthy(value: str | None) -> bool:
    return (value or "").strip().lower() in {"1", "true", "yes", "on"}


def is_vercel() -> bool:
    """True when running inside a Vercel Function / vercel dev."""
    return _truthy(os.getenv("VERCEL"))


def codex_available() -> bool:
    """Codex App Server is local WebSocket-only; unavailable on Vercel."""
    if is_vercel():
        return False
    return True


def set_request_oidc_token(token: str | None) -> None:
    cleaned = (token or "").strip() or None
    _request_oidc_token.set(cleaned)


def get_request_oidc_token() -> str | None:
    return _request_oidc_token.get()


def reset_request_oidc_token() -> None:
    _request_oidc_token.set(None)

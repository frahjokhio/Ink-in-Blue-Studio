"""Route content-generation requests to the selected AI provider."""

from __future__ import annotations

from app.providers.base import AIProvider
from app.providers.codex_provider import CodexProvider
from app.providers.gemini_provider import GeminiProvider

SUPPORTED_PROVIDERS = ("gemini", "codex")


def normalize_provider(provider: str | None) -> str:
    name = (provider or "gemini").strip().lower()
    if not name:
        name = "gemini"
    if name in {"chatgpt", "chatgpt-codex", "openai-codex", "app-server"}:
        name = "codex"
    if name not in SUPPORTED_PROVIDERS:
        raise ValueError(
            f"Unknown AI provider '{provider}'. Choose one of: {', '.join(SUPPORTED_PROVIDERS)}"
        )
    return name


def get_provider(provider: str | None = "gemini") -> AIProvider:
    name = normalize_provider(provider)
    if name == "gemini":
        return GeminiProvider()
    if name == "codex":
        return CodexProvider()
    # Exhaustive guard for future providers
    raise ValueError(f"Unsupported AI provider: {name}")

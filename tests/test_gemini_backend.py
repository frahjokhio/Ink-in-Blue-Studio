"""Gemini backend selection and Vertex/API-key routing tests."""

from __future__ import annotations

import pytest

from app import gemini


def test_resolve_backend_prefers_vertex(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(gemini, "_env", lambda name, default="": {
        "GOOGLE_GENAI_USE_VERTEXAI": "true",
        "GOOGLE_API_KEY": "should-not-matter",
        "GOOGLE_CLOUD_PROJECT": "ink-in-blue-studio",
    }.get(name, default))
    assert gemini.resolve_gemini_backend() == "vertex"


def test_resolve_backend_uses_api_key_when_vertex_off(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(gemini, "_env", lambda name, default="": {
        "GOOGLE_GENAI_USE_VERTEXAI": "false",
        "GOOGLE_API_KEY": "test-key",
    }.get(name, default))
    assert gemini.resolve_gemini_backend() == "api_key"


def test_resolve_backend_errors_when_unconfigured(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(gemini, "_env", lambda name, default="": default)
    with pytest.raises(RuntimeError, match="Gemini is not configured"):
        gemini.resolve_gemini_backend()


@pytest.mark.asyncio
async def test_gemini_text_routes_to_vertex(monkeypatch: pytest.MonkeyPatch):
    calls: list[str] = []

    async def _vertex(prompt, *, model, temperature, max_tokens):
        calls.append("vertex")
        assert "JSON" in prompt or prompt
        assert model == "gemini-3.8-flash"
        return '[{"headline":"A","body":"B"}]'

    async def _api_key(prompt, *, model, temperature, max_tokens):
        calls.append("api_key")
        return "[]"

    monkeypatch.setattr(gemini, "_env", lambda name, default="": {
        "GOOGLE_GENAI_USE_VERTEXAI": "true",
        "GOOGLE_MODEL": "gemini-3.8-flash",
        "GOOGLE_CLOUD_PROJECT": "ink-in-blue-studio",
        "GOOGLE_CLOUD_LOCATION": "global",
    }.get(name, default))
    monkeypatch.setattr(gemini, "_gemini_text_vertex", _vertex)
    monkeypatch.setattr(gemini, "_gemini_text_api_key", _api_key)

    text = await gemini._gemini_text("Return ONLY valid JSON array.")
    assert text.startswith("[")
    assert calls == ["vertex"]


@pytest.mark.asyncio
async def test_gemini_text_routes_to_api_key(monkeypatch: pytest.MonkeyPatch):
    calls: list[str] = []

    async def _vertex(prompt, *, model, temperature, max_tokens):
        calls.append("vertex")
        return "[]"

    async def _api_key(prompt, *, model, temperature, max_tokens):
        calls.append("api_key")
        return '[{"headline":"A","body":"B"}]'

    monkeypatch.setattr(gemini, "_env", lambda name, default="": {
        "GOOGLE_GENAI_USE_VERTEXAI": "false",
        "GOOGLE_API_KEY": "test-key",
        "GOOGLE_MODEL": "gemini-3.8-flash",
    }.get(name, default))
    monkeypatch.setattr(gemini, "_gemini_text_vertex", _vertex)
    monkeypatch.setattr(gemini, "_gemini_text_api_key", _api_key)

    text = await gemini._gemini_text("Return ONLY valid JSON array.")
    assert "headline" in text
    assert calls == ["api_key"]

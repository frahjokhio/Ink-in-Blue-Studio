"""Provider selection and routing tests."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.codex_client import CodexUnavailableError
from app.main import app
from app.providers.base import CaptionResult, IdeaSlidesResult, SuggestResult
from app.providers.manager import get_provider, normalize_provider


def test_normalize_provider_defaults_to_gemini():
    assert normalize_provider(None) == "gemini"
    assert normalize_provider("") == "gemini"
    assert normalize_provider("Gemini") == "gemini"


def test_normalize_provider_aliases_and_rejects_unknown():
    assert normalize_provider("codex") == "codex"
    assert normalize_provider("chatgpt-codex") == "codex"
    with pytest.raises(ValueError, match="Unknown AI provider"):
        normalize_provider("claude")


def test_get_provider_returns_named_implementations():
    assert get_provider("gemini").name == "gemini"
    assert get_provider("codex").name == "codex"


class _FakeGemini:
    name = "gemini"

    async def suggest_copy(self, headline, body="", count=4, *, conversation_id=None):
        return SuggestResult(
            suggestions=[{"headline": "G", "body": "gemini body"}],
            conversation_id=None,
        )

    async def generate_idea_slides(self, idea, slide_count=5, *, conversation_id=None):
        return IdeaSlidesResult(
            slides=[
                {"role": "Hook / Cover", "headline": f"G1 {idea[:12]}", "body": "one"},
                {"role": "Insight / Tension", "headline": "G2", "body": "two"},
                {"role": "Wrap / Call to Action", "headline": "G3", "body": "three"},
            ][: max(3, slide_count)],
            conversation_id=None,
        )

    async def generate_caption(self, slides, tone="gentle", brand_examples=None, *, conversation_id=None):
        return CaptionResult(caption="gemini caption", hashtags=["#inkinblue"], conversation_id=None)


class _FakeCodex:
    name = "codex"

    def __init__(self, *, fail: bool = False):
        self.fail = fail
        self.calls: list[dict] = []

    async def suggest_copy(self, headline, body="", count=4, *, conversation_id=None):
        self.calls.append({"op": "suggest", "conversation_id": conversation_id})
        if self.fail:
            raise CodexUnavailableError("Codex App Server is unavailable (test)")
        return SuggestResult(
            suggestions=[{"headline": "C", "body": "codex body"}],
            conversation_id=conversation_id or "thread-1",
        )

    async def generate_idea_slides(self, idea, slide_count=5, *, conversation_id=None):
        self.calls.append(
            {"op": "idea", "conversation_id": conversation_id, "slide_count": slide_count}
        )
        if self.fail:
            raise CodexUnavailableError("Codex App Server is unavailable (test)")
        return IdeaSlidesResult(
            slides=[
                {"role": "Hook / Cover", "headline": "C1", "body": "one"},
                {"role": "Insight / Tension", "headline": "C2", "body": "two"},
                {"role": "Wrap / Call to Action", "headline": "C3", "body": "three"},
            ],
            conversation_id=conversation_id or "thread-1",
        )

    async def generate_caption(self, slides, tone="gentle", brand_examples=None, *, conversation_id=None):
        self.calls.append({"op": "caption", "conversation_id": conversation_id})
        if self.fail:
            raise CodexUnavailableError("Codex App Server is unavailable (test)")
        return CaptionResult(
            caption="codex caption",
            hashtags=["#inkinblue", "#watercolor"],
            conversation_id=conversation_id or "thread-1",
        )


@pytest.fixture()
def client():
    return TestClient(app)


def test_providers_endpoint(client: TestClient):
    res = client.get("/api/providers")
    assert res.status_code == 200
    body = res.json()
    assert body["default"] == "gemini"
    assert body["runtime"]["codex_available"] is True
    ids = [p["id"] for p in body["providers"]]
    assert ids == ["gemini", "codex"]
    labels = {p["id"]: p["label"] for p in body["providers"]}
    assert labels["gemini"] == "Gemini (Default)"
    assert labels["codex"] == "ChatGPT (Codex)"
    by_id = {p["id"]: p for p in body["providers"]}
    assert by_id["gemini"]["available"] is True
    assert by_id["codex"]["available"] is True


def test_suggest_defaults_to_gemini(client: TestClient, monkeypatch: pytest.MonkeyPatch):
    fake = _FakeGemini()

    def _get(provider=None):
        assert normalize_provider(provider) == "gemini"
        return fake

    monkeypatch.setattr("app.main.get_provider", _get)
    res = client.post("/api/suggest", json={"headline": "Hello", "body": "Soft start"})
    assert res.status_code == 200
    data = res.json()
    assert data["provider"] == "gemini"
    assert data["suggestions"][0]["headline"] == "G"
    assert data["conversation_id"] is None


def test_suggest_routes_to_codex_and_preserves_conversation(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
):
    fake = _FakeCodex()

    def _get(provider=None):
        assert normalize_provider(provider) == "codex"
        return fake

    monkeypatch.setattr("app.main.get_provider", _get)
    res = client.post(
        "/api/suggest",
        json={
            "headline": "Hello",
            "body": "Soft start",
            "provider": "codex",
            "conversation_id": "thread-abc",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["provider"] == "codex"
    assert data["suggestions"][0]["headline"] == "C"
    assert data["conversation_id"] == "thread-abc"
    assert fake.calls[0]["conversation_id"] == "thread-abc"


def test_codex_unavailable_does_not_fallback_to_gemini(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
):
    fake = _FakeCodex(fail=True)
    gemini_called = {"value": False}

    class _WatchGemini(_FakeGemini):
        async def suggest_copy(self, *args, **kwargs):
            gemini_called["value"] = True
            return await super().suggest_copy(*args, **kwargs)

    def _get(provider=None):
        name = normalize_provider(provider)
        if name == "codex":
            return fake
        return _WatchGemini()

    monkeypatch.setattr("app.main.get_provider", _get)
    res = client.post(
        "/api/idea-slides",
        json={"idea": "quiet watercolor break", "provider": "codex", "slide_count": 3},
    )
    assert res.status_code == 503
    assert "unavailable" in res.json()["detail"].lower()
    assert gemini_called["value"] is False


def test_unknown_provider_is_rejected(client: TestClient):
    res = client.post(
        "/api/caption",
        json={
            "provider": "mystery",
            "slides": [{"headline": "Hi", "body": "There"}],
        },
    )
    assert res.status_code == 400
    assert "Unknown AI provider" in res.json()["detail"]


def test_idea_slides_pass_slide_count_and_provider(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
):
    fake = _FakeCodex()
    monkeypatch.setattr("app.main.get_provider", lambda provider=None: fake)
    res = client.post(
        "/api/idea-slides",
        json={"idea": "blank page fear", "provider": "codex", "slide_count": 4},
    )
    assert res.status_code == 200
    assert fake.calls[0]["slide_count"] == 4
    assert res.json()["provider"] == "codex"

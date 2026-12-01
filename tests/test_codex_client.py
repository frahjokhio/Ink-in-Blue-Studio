"""Codex App Server client unit tests (mocked transport)."""

from __future__ import annotations

import asyncio
from typing import Any

import pytest

from app.codex_client import (
    CodexAppServerClient,
    CodexProtocolError,
    CodexUnavailableError,
)
from app.providers.codex_provider import CodexProvider


@pytest.mark.asyncio
async def test_ensure_ready_raises_clear_unavailable(monkeypatch: pytest.MonkeyPatch):
    class _BoomClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, url):
            raise ConnectionError("refused")

    monkeypatch.setattr("app.codex_client.httpx.AsyncClient", _BoomClient)
    client = CodexAppServerClient(ws_url="ws://127.0.0.1:4500")
    with pytest.raises(CodexUnavailableError, match="unavailable"):
        await client.ensure_ready()


@pytest.mark.asyncio
async def test_dispatch_collects_agent_message_and_completes_turn():
    client = CodexAppServerClient(ws_url="ws://127.0.0.1:4500")
    client._turn_done = asyncio.Event()
    client._agent_texts = []

    await client._dispatch(
        {
            "method": "item/completed",
            "params": {
                "item": {
                    "type": "agentMessage",
                    "text": '[{"headline":"A","body":"B"}]',
                }
            },
        }
    )
    await client._dispatch(
        {
            "method": "turn/completed",
            "params": {"turn": {"status": "completed", "error": None}},
        }
    )

    assert client._agent_texts == ['[{"headline":"A","body":"B"}]']
    assert client._turn_status == "completed"
    assert client._turn_done.is_set()


@pytest.mark.asyncio
async def test_dispatch_failed_turn_records_error():
    client = CodexAppServerClient(ws_url="ws://127.0.0.1:4500")
    client._turn_done = asyncio.Event()

    await client._dispatch(
        {
            "method": "turn/completed",
            "params": {
                "turn": {
                    "status": "failed",
                    "error": {"message": "model not supported"},
                }
            },
        }
    )
    assert client._turn_status == "failed"
    assert client._turn_error == "model not supported"


@pytest.mark.asyncio
async def test_request_error_maps_overload_code():
    client = CodexAppServerClient(ws_url="ws://127.0.0.1:4500")
    loop = asyncio.get_running_loop()
    fut: asyncio.Future[dict[str, Any]] = loop.create_future()
    client._pending[7] = fut

    await client._dispatch(
        {
            "id": 7,
            "error": {"code": -32001, "message": "Server overloaded; retry later."},
        }
    )
    with pytest.raises(CodexProtocolError, match="overloaded"):
        await fut


@pytest.mark.asyncio
async def test_codex_provider_surfaces_unavailable_without_swallowing(
    monkeypatch: pytest.MonkeyPatch,
):
    class _FailingClient:
        async def __aenter__(self):
            raise CodexUnavailableError("Codex App Server is unavailable (unit)")

        async def __aexit__(self, *args):
            return False

    monkeypatch.setattr("app.providers.codex_provider.CodexAppServerClient", lambda *a, **k: _FailingClient())
    provider = CodexProvider()
    with pytest.raises(CodexUnavailableError, match="unavailable"):
        await provider.generate_idea_slides("gentle watercolor pause", 3)

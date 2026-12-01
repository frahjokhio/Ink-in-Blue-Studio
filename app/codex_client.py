"""WebSocket JSON-RPC client for Codex App Server (not OpenAI REST)."""

from __future__ import annotations

import asyncio
import json
import os
from pathlib import Path
from typing import Any
from urllib.parse import urlparse, urlunparse

import httpx
import websockets
from dotenv import dotenv_values
from websockets.asyncio.client import ClientConnection

ROOT = Path(__file__).resolve().parent.parent

DEFAULT_WS_URL = "ws://127.0.0.1:4500"
DEFAULT_TIMEOUT_SECONDS = 120.0
CLIENT_INFO = {
    "name": "ink-in-blue-studio",
    "title": "Ink in Blue Studio",
    "version": "1.1.0",
}


def _env(name: str, default: str = "") -> str:
    file_vals = dotenv_values(ROOT / ".env")
    return (file_vals.get(name) or os.getenv(name) or default or "").strip()


def codex_ws_url() -> str:
    return _env("CODEX_APP_SERVER_URL", DEFAULT_WS_URL) or DEFAULT_WS_URL


def codex_http_base(ws_url: str | None = None) -> str:
    parsed = urlparse(ws_url or codex_ws_url())
    scheme = "https" if parsed.scheme == "wss" else "http"
    netloc = parsed.netloc or "127.0.0.1:4500"
    return urlunparse((scheme, netloc, "", "", "", ""))


class CodexUnavailableError(RuntimeError):
    """Raised when the local Codex App Server cannot be reached."""


class CodexProtocolError(RuntimeError):
    """Raised when Codex App Server returns a protocol/runtime error."""


class CodexAppServerClient:
    """One connection per generation request."""

    def __init__(
        self,
        ws_url: str | None = None,
        *,
        timeout_seconds: float | None = None,
        model: str | None = None,
        effort: str | None = None,
    ) -> None:
        self.ws_url = (ws_url or codex_ws_url()).rstrip("/")
        self.timeout_seconds = float(
            timeout_seconds
            if timeout_seconds is not None
            else float(_env("CODEX_TIMEOUT_SECONDS", str(DEFAULT_TIMEOUT_SECONDS)))
        )
        self.model_override = (model if model is not None else _env("CODEX_MODEL")).strip() or None
        self.effort = (effort if effort is not None else _env("CODEX_EFFORT", "low")).strip() or "low"
        self._ws: ClientConnection | None = None
        self._next_id = 1
        self._pending: dict[int | str, asyncio.Future[dict[str, Any]]] = {}
        self._reader_task: asyncio.Task[None] | None = None
        self._closed = False
        self._agent_texts: list[str] = []
        self._turn_done: asyncio.Event | None = None
        self._turn_status: str | None = None
        self._turn_error: str | None = None

    async def __aenter__(self) -> CodexAppServerClient:
        await self.connect()
        return self

    async def __aexit__(self, exc_type, exc, tb) -> None:  # noqa: ANN001
        await self.close()

    async def connect(self) -> None:
        await self.ensure_ready()
        try:
            self._ws = await websockets.connect(
                self.ws_url,
                open_timeout=min(10.0, self.timeout_seconds),
                max_size=8 * 1024 * 1024,
            )
        except Exception as exc:  # noqa: BLE001
            raise CodexUnavailableError(
                f"Could not connect to Codex App Server at {self.ws_url}. "
                "Start it with: codex app-server --listen ws://127.0.0.1:4500"
            ) from exc

        self._reader_task = asyncio.create_task(self._read_loop(), name="codex-ws-reader")
        await self._initialize()

    async def close(self) -> None:
        self._closed = True
        reader = self._reader_task
        self._reader_task = None
        if reader is not None:
            reader.cancel()
            try:
                await reader
            except asyncio.CancelledError:
                pass
        for fut in list(self._pending.values()):
            if not fut.done():
                fut.set_exception(CodexProtocolError("Codex connection closed"))
        self._pending.clear()
        if self._ws is not None:
            try:
                await self._ws.close()
            except Exception:  # noqa: BLE001
                pass
            self._ws = None

    async def ensure_ready(self) -> None:
        base = codex_http_base(self.ws_url)
        url = f"{base}/readyz"
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(url)
        except Exception as exc:  # noqa: BLE001
            raise CodexUnavailableError(
                f"Codex App Server is unavailable ({url}). "
                "Start it with: codex app-server --listen ws://127.0.0.1:4500"
            ) from exc
        if response.status_code != 200:
            raise CodexUnavailableError(
                f"Codex App Server readiness check failed ({url} → HTTP {response.status_code})."
            )

    async def prompt(
        self,
        text: str,
        *,
        conversation_id: str | None = None,
    ) -> tuple[str, str]:
        """Send a prompt, optionally resuming a prior thread. Returns (reply_text, thread_id)."""
        thread_id = await self._start_or_resume_thread(conversation_id)
        reply = await self._run_turn(thread_id, text)
        return reply, thread_id

    async def _initialize(self) -> None:
        result = await self.request(
            "initialize",
            {
                "clientInfo": CLIENT_INFO,
                "capabilities": {
                    "experimentalApi": False,
                },
            },
        )
        await self.notify("initialized", {})
        # Prefer configured model; otherwise keep whatever the server default is after list.
        if not self.model_override:
            self.model_override = await self._discover_default_model()
        _ = result

    async def _discover_default_model(self) -> str | None:
        try:
            result = await self.request("model/list", {})
        except CodexProtocolError:
            return None
        data = result.get("data") if isinstance(result, dict) else None
        if not isinstance(data, list):
            return None
        for item in data:
            if isinstance(item, dict) and item.get("isDefault") and item.get("id"):
                return str(item["id"])
        for item in data:
            if isinstance(item, dict) and item.get("id"):
                return str(item["id"])
        return None

    async def _start_or_resume_thread(self, conversation_id: str | None) -> str:
        if conversation_id:
            try:
                result = await self.request(
                    "thread/resume",
                    {
                        "threadId": conversation_id,
                        "excludeTurns": True,
                    },
                )
            except CodexProtocolError as exc:
                raise CodexProtocolError(
                    f"Could not resume Codex conversation '{conversation_id}': {exc}"
                ) from exc
            thread = (result or {}).get("thread") if isinstance(result, dict) else None
            thread_id = str((thread or {}).get("id") or "").strip()
            if not thread_id:
                raise CodexProtocolError("Codex thread/resume returned no thread id")
            return thread_id

        params: dict[str, Any] = {
            "ephemeral": False,
            "approvalPolicy": "never",
            "sandbox": "read-only",
            "cwd": str(ROOT),
            "developerInstructions": (
                "You are a JSON-only Instagram content assistant for Ink in Blue Studio. "
                "Never use tools, shell commands, file edits, or MCP. "
                "Reply with the requested JSON only — no markdown fences unless unavoidable, "
                "no commentary before or after the JSON."
            ),
        }
        if self.model_override:
            params["model"] = self.model_override

        result = await self.request("thread/start", params)
        thread = (result or {}).get("thread") if isinstance(result, dict) else None
        thread_id = str((thread or {}).get("id") or "").strip()
        if not thread_id:
            raise CodexProtocolError("Codex thread/start returned no thread id")
        return thread_id

    async def _run_turn(self, thread_id: str, text: str) -> str:
        self._agent_texts = []
        self._turn_done = asyncio.Event()
        self._turn_status = None
        self._turn_error = None

        params: dict[str, Any] = {
            "threadId": thread_id,
            "input": [{"type": "text", "text": text}],
            "effort": self.effort,
        }
        if self.model_override:
            params["model"] = self.model_override

        await self.request("turn/start", params)

        assert self._turn_done is not None
        try:
            await asyncio.wait_for(self._turn_done.wait(), timeout=self.timeout_seconds)
        except asyncio.TimeoutError as exc:
            raise CodexProtocolError(
                f"Codex timed out after {int(self.timeout_seconds)}s waiting for turn/completed"
            ) from exc

        if self._turn_status == "failed":
            detail = self._turn_error or "turn failed"
            raise CodexProtocolError(f"Codex turn failed: {detail}")
        if self._turn_status == "interrupted":
            raise CodexProtocolError("Codex turn was interrupted before completion")

        reply = "\n".join(part for part in self._agent_texts if part).strip()
        if not reply:
            raise CodexProtocolError("Codex returned no agent message text")
        return reply

    async def request(self, method: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        if self._ws is None:
            raise CodexUnavailableError("Codex WebSocket is not connected")
        req_id = self._next_id
        self._next_id += 1
        loop = asyncio.get_running_loop()
        fut: asyncio.Future[dict[str, Any]] = loop.create_future()
        self._pending[req_id] = fut
        payload = {"method": method, "id": req_id, "params": params or {}}
        await self._ws.send(json.dumps(payload))
        try:
            return await asyncio.wait_for(fut, timeout=self.timeout_seconds)
        except asyncio.TimeoutError as exc:
            self._pending.pop(req_id, None)
            raise CodexProtocolError(f"Codex request '{method}' timed out") from exc

    async def notify(self, method: str, params: dict[str, Any] | None = None) -> None:
        if self._ws is None:
            raise CodexUnavailableError("Codex WebSocket is not connected")
        await self._ws.send(json.dumps({"method": method, "params": params or {}}))

    async def _read_loop(self) -> None:
        assert self._ws is not None
        try:
            async for raw in self._ws:
                if self._closed:
                    break
                try:
                    message = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                await self._dispatch(message)
        except asyncio.CancelledError:
            raise
        except Exception as exc:  # noqa: BLE001
            for fut in list(self._pending.values()):
                if not fut.done():
                    fut.set_exception(
                        CodexUnavailableError(f"Codex WebSocket closed unexpectedly: {exc}")
                    )
            self._pending.clear()
            if self._turn_done is not None and not self._turn_done.is_set():
                self._turn_status = "failed"
                self._turn_error = str(exc)
                self._turn_done.set()

    async def _dispatch(self, message: dict[str, Any]) -> None:
        if "id" in message and ("result" in message or "error" in message) and "method" not in message:
            req_id = message["id"]
            fut = self._pending.pop(req_id, None)
            if fut is None or fut.done():
                return
            if "error" in message:
                err = message.get("error") or {}
                code = err.get("code")
                msg = err.get("message") or "Codex JSON-RPC error"
                if code == -32001:
                    fut.set_exception(
                        CodexProtocolError("Codex App Server overloaded; retry later.")
                    )
                else:
                    fut.set_exception(CodexProtocolError(f"Codex error {code}: {msg}"))
                return
            result = message.get("result")
            fut.set_result(result if isinstance(result, dict) else {"value": result})
            return

        method = message.get("method")
        if not method:
            return

        # Server-initiated approval / tool requests — always decline for this copy-only use case.
        if "id" in message and (
            method.endswith("/requestApproval")
            or method in {
                "item/tool/requestUserInput",
                "item/tool/call",
                "mcpServer/elicitation/request",
                "applyPatchApproval",
                "execCommandApproval",
            }
        ):
            await self._decline_server_request(message)
            return

        if method == "item/completed":
            item = (message.get("params") or {}).get("item") or {}
            if item.get("type") == "agentMessage":
                text = str(item.get("text") or "").strip()
                if text:
                    self._agent_texts.append(text)
            return

        if method == "error":
            params = message.get("params") or {}
            err = params.get("error") if isinstance(params, dict) else None
            if isinstance(err, dict) and err.get("message"):
                self._turn_error = str(err["message"])
            return

        if method == "turn/completed":
            turn = (message.get("params") or {}).get("turn") or {}
            self._turn_status = str(turn.get("status") or "")
            err = turn.get("error")
            if isinstance(err, dict) and err.get("message"):
                self._turn_error = str(err["message"])
            elif isinstance(err, str) and err.strip():
                self._turn_error = err.strip()
            if self._turn_done is not None:
                self._turn_done.set()

    async def _decline_server_request(self, message: dict[str, Any]) -> None:
        if self._ws is None:
            return
        req_id = message.get("id")
        method = str(message.get("method") or "")
        if method == "item/tool/call":
            result: dict[str, Any] = {
                "content": [{"type": "text", "text": "Tools are disabled for content generation."}],
                "isError": True,
            }
        elif method in {"item/tool/requestUserInput", "mcpServer/elicitation/request"}:
            result = {"decision": "cancel"}
        else:
            result = {"decision": "decline"}
        await self._ws.send(json.dumps({"id": req_id, "result": result}))

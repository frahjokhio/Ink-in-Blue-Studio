"""
Ink in Blue Studio — FastAPI entrypoint.

Serves the existing static studio UI and exposes API routes for AI copy helpers.
"""

from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from app.codex_client import CodexProtocolError, CodexUnavailableError
from app.providers import get_provider, normalize_provider

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

app = FastAPI(
    title="Ink in Blue Studio",
    description="Instagram post & carousel maker with Gemini and ChatGPT Codex helpers",
    version="1.2.0",
)


class SuggestRequest(BaseModel):
    headline: str = ""
    body: str = ""
    count: int = Field(default=4, ge=2, le=6)
    provider: str = "gemini"
    conversation_id: str | None = None


class SuggestItem(BaseModel):
    headline: str
    body: str


class SuggestResponse(BaseModel):
    suggestions: list[SuggestItem]
    provider: str = "gemini"
    conversation_id: str | None = None


class IdeaSlidesRequest(BaseModel):
    idea: str = ""
    slide_count: int = Field(default=5, ge=3, le=6)
    provider: str = "gemini"
    conversation_id: str | None = None


class IdeaSlideItem(BaseModel):
    role: str
    headline: str
    body: str


class IdeaSlidesResponse(BaseModel):
    slides: list[IdeaSlideItem]
    provider: str = "gemini"
    conversation_id: str | None = None


class CaptionSlideItem(BaseModel):
    headline: str = ""
    body: str = ""


class BrandExampleItem(BaseModel):
    caption: str = ""
    hashtags: list[str] = Field(default_factory=list)


class CaptionRequest(BaseModel):
    slides: list[CaptionSlideItem] = Field(default_factory=list)
    tone: str = "gentle"
    brand_examples: list[BrandExampleItem] = Field(default_factory=list)
    provider: str = "gemini"
    conversation_id: str | None = None


class CaptionResponse(BaseModel):
    caption: str
    hashtags: list[str]
    provider: str = "gemini"
    conversation_id: str | None = None


def _provider_or_400(raw: str | None) -> str:
    try:
        return normalize_provider(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


def _raise_ai_http(exc: Exception) -> None:
    """Map provider errors to HTTP responses. Never fall back across providers."""
    if isinstance(exc, ValueError):
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if isinstance(exc, CodexUnavailableError):
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    if isinstance(exc, CodexProtocolError):
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    if isinstance(exc, RuntimeError):
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    raise HTTPException(status_code=500, detail=f"AI request failed: {exc}") from exc


@app.get("/api/health")
def health():
    return {"ok": True, "service": "ink-in-blue-studio"}


@app.get("/api/providers")
def api_providers():
    return {
        "providers": [
            {"id": "gemini", "label": "Gemini (Default)", "default": True},
            {"id": "codex", "label": "ChatGPT (Codex)", "default": False},
        ],
        "default": "gemini",
    }


@app.post("/api/suggest", response_model=SuggestResponse)
async def api_suggest(payload: SuggestRequest):
    provider_name = _provider_or_400(payload.provider)
    provider = get_provider(provider_name)
    try:
        result = await provider.suggest_copy(
            payload.headline,
            payload.body,
            payload.count,
            conversation_id=payload.conversation_id,
        )
        return SuggestResponse(
            suggestions=[SuggestItem(**item) for item in result.suggestions],
            provider=provider_name,
            conversation_id=result.conversation_id,
        )
    except Exception as exc:  # noqa: BLE001
        _raise_ai_http(exc)


@app.post("/api/idea-slides", response_model=IdeaSlidesResponse)
async def api_idea_slides(payload: IdeaSlidesRequest):
    provider_name = _provider_or_400(payload.provider)
    provider = get_provider(provider_name)
    try:
        result = await provider.generate_idea_slides(
            payload.idea,
            payload.slide_count,
            conversation_id=payload.conversation_id,
        )
        return IdeaSlidesResponse(
            slides=[IdeaSlideItem(**item) for item in result.slides],
            provider=provider_name,
            conversation_id=result.conversation_id,
        )
    except Exception as exc:  # noqa: BLE001
        _raise_ai_http(exc)


@app.post("/api/caption", response_model=CaptionResponse)
async def api_caption(payload: CaptionRequest):
    provider_name = _provider_or_400(payload.provider)
    provider = get_provider(provider_name)
    try:
        slides = [s.model_dump() for s in payload.slides]
        examples: list[dict[str, Any]] = [e.model_dump() for e in payload.brand_examples]
        result = await provider.generate_caption(
            slides,
            payload.tone,
            examples,
            conversation_id=payload.conversation_id,
        )
        return CaptionResponse(
            caption=result.caption,
            hashtags=result.hashtags,
            provider=provider_name,
            conversation_id=result.conversation_id,
        )
    except Exception as exc:  # noqa: BLE001
        _raise_ai_http(exc)


@app.get("/")
async def index():
    return FileResponse(ROOT / "index.html")


@app.get("/app.js")
async def serve_app_js():
    return FileResponse(ROOT / "app.js", media_type="application/javascript")


@app.get("/styles.css")
async def serve_styles_css():
    return FileResponse(ROOT / "styles.css", media_type="text/css")


app.mount("/assets", StaticFiles(directory=ROOT / "assets"), name="assets")

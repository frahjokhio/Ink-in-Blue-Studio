"""
Ink in Blue Studio — FastAPI entrypoint.

Serves the existing static studio UI and exposes API routes for AI copy helpers.
"""

from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from starlette.middleware.base import BaseHTTPMiddleware

from app.codex_client import CodexProtocolError, CodexUnavailableError
from app.env_utils import load_env_file
from app.providers import get_provider, normalize_provider
from app.runtime import (
    codex_available,
    is_vercel,
    reset_request_oidc_token,
    set_request_oidc_token,
)
from app.saved_carousels import get_carousel, list_carousels, save_carousel

ROOT = Path(__file__).resolve().parent.parent
load_env_file(ROOT / ".env")

app = FastAPI(
    title="Ink in Blue Studio",
    description="Instagram post & carousel maker with Gemini and ChatGPT Codex helpers",
    version="1.3.0",
)


class VercelOidcMiddleware(BaseHTTPMiddleware):
    """Capture Vercel OIDC tokens for per-request Workload Identity Federation."""

    async def dispatch(self, request: Request, call_next):
        token = request.headers.get("x-vercel-oidc-token")
        set_request_oidc_token(token)
        try:
            return await call_next(request)
        finally:
            reset_request_oidc_token()


app.add_middleware(VercelOidcMiddleware)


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


class SavedSlideItem(BaseModel):
    role: str = ""
    headline: str = ""
    body: str = ""


class SaveCarouselRequest(BaseModel):
    slides: list[SavedSlideItem] = Field(default_factory=list)
    idea: str = ""
    provider: str = "gemini"
    title: str = ""
    source: str = "manual"


class SaveCarouselResponse(BaseModel):
    id: str
    filename: str
    path: str
    created_at: str
    title: str
    provider: str
    source: str
    slide_count: int
    ephemeral: bool = False
    slides: list[SavedSlideItem] = Field(default_factory=list)
    idea: str = ""


CODEX_UNAVAILABLE_DETAIL = (
    "ChatGPT (Codex) is unavailable on Vercel because the Codex App Server "
    "only runs locally. Use Gemini online, or run the studio locally for Codex."
)


def _provider_or_400(raw: str | None) -> str:
    try:
        name = normalize_provider(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if name == "codex" and not codex_available():
        raise HTTPException(status_code=503, detail=CODEX_UNAVAILABLE_DETAIL)
    return name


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
    return {
        "ok": True,
        "service": "ink-in-blue-studio",
        "vercel": is_vercel(),
        "codex_available": codex_available(),
    }


@app.post("/api/saved-carousels", response_model=SaveCarouselResponse)
def api_save_carousel(payload: SaveCarouselRequest):
    """Save generated carousel outlines to disk (not browser storage)."""
    try:
        record = save_carousel(
            slides=[s.model_dump() for s in payload.slides],
            idea=payload.idea,
            provider=payload.provider,
            title=payload.title,
            source=payload.source,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except OSError as exc:
        raise HTTPException(status_code=500, detail=f"Could not save carousel: {exc}") from exc
    return SaveCarouselResponse(
        id=record["id"],
        filename=record["filename"],
        path=record["path"],
        created_at=record["created_at"],
        title=record["title"],
        provider=record["provider"],
        source=record["source"],
        slide_count=record["slide_count"],
        ephemeral=bool(record.get("ephemeral")),
        slides=[SavedSlideItem(**item) for item in record.get("slides") or []],
        idea=str(record.get("idea") or ""),
    )


@app.get("/api/saved-carousels")
def api_list_saved_carousels(limit: int = 100):
    """Minimal index for later restore UI. Saves live under data/saved-carousels/."""
    items = list_carousels(limit=limit)
    return {"items": items, "count": len(items)}


@app.get("/api/saved-carousels/{carousel_id}")
def api_get_saved_carousel(carousel_id: str):
    record = get_carousel(carousel_id)
    if not record:
        raise HTTPException(status_code=404, detail="Saved carousel not found")
    return record


@app.get("/api/providers")
def api_providers():
    codex_ok = codex_available()
    return {
        "providers": [
            {
                "id": "gemini",
                "label": "Gemini (Default)",
                "default": True,
                "available": True,
            },
            {
                "id": "codex",
                "label": "ChatGPT (Codex)",
                "default": False,
                "available": codex_ok,
                "reason": None if codex_ok else CODEX_UNAVAILABLE_DETAIL,
            },
        ],
        "default": "gemini",
        "runtime": {
            "vercel": is_vercel(),
            "codex_available": codex_ok,
        },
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


def _static_file(path: Path, media_type: str | None = None) -> FileResponse:
    if not path.is_file():
        raise HTTPException(status_code=404, detail=f"Missing static file: {path.name}")
    if media_type:
        return FileResponse(path, media_type=media_type)
    return FileResponse(path)


@app.get("/")
async def index():
    return _static_file(ROOT / "index.html")


@app.get("/app.js")
async def serve_app_js():
    return _static_file(ROOT / "app.js", media_type="application/javascript")


@app.get("/styles.css")
async def serve_styles_css():
    return _static_file(ROOT / "styles.css", media_type="text/css")


_ASSETS_DIR = ROOT / "assets"
if _ASSETS_DIR.is_dir():
    app.mount("/assets", StaticFiles(directory=_ASSETS_DIR), name="assets")


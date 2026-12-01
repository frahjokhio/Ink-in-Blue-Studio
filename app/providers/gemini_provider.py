"""Gemini provider — thin wrapper around the existing gemini module."""

from __future__ import annotations

from typing import Any

from app import gemini
from app.providers.base import CaptionResult, IdeaSlidesResult, SuggestResult


class GeminiProvider:
    name = "gemini"

    async def suggest_copy(
        self,
        headline: str,
        body: str = "",
        count: int = 4,
        *,
        conversation_id: str | None = None,
    ) -> SuggestResult:
        del conversation_id  # Gemini path stays request-scoped / unchanged
        items = await gemini.suggest_copy(headline, body, count)
        return SuggestResult(suggestions=items, conversation_id=None)

    async def generate_idea_slides(
        self,
        idea: str,
        slide_count: int = 5,
        *,
        conversation_id: str | None = None,
    ) -> IdeaSlidesResult:
        del conversation_id
        slides = await gemini.generate_idea_slides(idea, slide_count)
        return IdeaSlidesResult(slides=slides, conversation_id=None)

    async def generate_caption(
        self,
        slides: list[dict[str, str]],
        tone: str = "gentle",
        brand_examples: list[dict[str, Any]] | None = None,
        *,
        conversation_id: str | None = None,
    ) -> CaptionResult:
        del conversation_id
        result = await gemini.generate_caption(slides, tone, brand_examples)
        return CaptionResult(
            caption=result["caption"],
            hashtags=result["hashtags"],
            conversation_id=None,
        )

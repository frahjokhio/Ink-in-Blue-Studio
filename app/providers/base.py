"""Shared AI provider contracts."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Protocol


@dataclass
class SuggestResult:
    suggestions: list[dict[str, str]]
    conversation_id: str | None = None


@dataclass
class IdeaSlidesResult:
    slides: list[dict[str, str]]
    conversation_id: str | None = None


@dataclass
class CaptionResult:
    caption: str
    hashtags: list[str] = field(default_factory=list)
    conversation_id: str | None = None


class AIProvider(Protocol):
    name: str

    async def suggest_copy(
        self,
        headline: str,
        body: str = "",
        count: int = 4,
        *,
        conversation_id: str | None = None,
    ) -> SuggestResult: ...

    async def generate_idea_slides(
        self,
        idea: str,
        slide_count: int = 5,
        *,
        conversation_id: str | None = None,
    ) -> IdeaSlidesResult: ...

    async def generate_caption(
        self,
        slides: list[dict[str, str]],
        tone: str = "gentle",
        brand_examples: list[dict[str, Any]] | None = None,
        *,
        conversation_id: str | None = None,
    ) -> CaptionResult: ...

"""Codex App Server provider — JSON-RPC over WebSocket, no OpenAI REST key."""

from __future__ import annotations

import json
import re
from typing import Any

from app.codex_client import (
    CodexAppServerClient,
    CodexProtocolError,
    CodexUnavailableError,
)
from app.gemini import (
    BRAND_VOICE,
    IDEA_ROLES,
    _extract_json_array,
    _extract_json_payload,
)
from app.providers.base import CaptionResult, IdeaSlidesResult, SuggestResult


class CodexProvider:
    name = "codex"

    async def suggest_copy(
        self,
        headline: str,
        body: str = "",
        count: int = 4,
        *,
        conversation_id: str | None = None,
    ) -> SuggestResult:
        count = max(2, min(int(count or 4), 6))
        seed_headline = (headline or "").strip()
        seed_body = (body or "").strip()
        if not seed_headline and not seed_body:
            raise ValueError("Provide at least a headline or a short body to suggest from")

        prompt = f"""
You are a copywriter for {BRAND_VOICE}

The creator already drafted this Instagram post seed:
- Headline hook: {seed_headline or "(none yet)"}
- Story / body starter: {seed_body or "(none yet)"}

Generate exactly {count} alternative suggestions as a JSON array only (no markdown, no commentary).
Each item must be an object with:
- "headline": short Instagram hook (max ~12 words), brand-fit
- "body": 2–3 soft sentences for the post body (calm, specific, no hashtags)

Stay close to the seed idea. Vary angle and wording, keep the Ink in Blue feel.
Return ONLY valid JSON array.
""".strip()

        text, thread_id = await self._prompt(prompt, conversation_id=conversation_id)
        try:
            suggestions = _extract_json_array(text)
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"Could not parse Codex JSON: {exc}") from exc
        if not suggestions:
            raise RuntimeError("Codex returned no usable suggestions")
        return SuggestResult(suggestions=suggestions[:count], conversation_id=thread_id)

    async def generate_idea_slides(
        self,
        idea: str,
        slide_count: int = 5,
        *,
        conversation_id: str | None = None,
    ) -> IdeaSlidesResult:
        idea = (idea or "").strip()
        if not idea:
            raise ValueError("Describe today's post idea first")

        slide_count = max(3, min(int(slide_count or 5), 6))
        roles = IDEA_ROLES[:slide_count]

        prompt = f"""
You are a carousel strategist for {BRAND_VOICE}

The creator's idea for today's Instagram carousel:
\"\"\"{idea}\"\"\"

Create exactly {slide_count} slides as a JSON array only.
Each item must be an object with:
- "role": one of {json.dumps(roles)} (use in order; slide 1 must be the catching hook)
- "headline": short on-slide title / hook (max ~14 words)
- "body": 1–3 calm sentences for that slide (no hashtags, no emojis spam)

Rules:
- Slide 1 is the strongest hook / cover.
- Keep a gentle narrative arc: hook → tension/insight → permission → practice → wrap (adapt if fewer/more slides).
- Stay on the creator's idea. Ink in Blue tone only.
If this continues a prior conversation, refine from that context instead of ignoring it.
Return ONLY valid JSON array.
""".strip()

        text, thread_id = await self._prompt(prompt, conversation_id=conversation_id)
        try:
            data = _extract_json_payload(text)
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"Could not parse Codex JSON: {exc}") from exc

        if not isinstance(data, list):
            raise ValueError("Model did not return a slide array")

        slides: list[dict[str, str]] = []
        for idx, item in enumerate(data):
            if not isinstance(item, dict):
                continue
            headline = str(item.get("headline") or "").strip()
            body = str(item.get("body") or "").strip()
            role = str(item.get("role") or "").strip() or IDEA_ROLES[min(idx, len(IDEA_ROLES) - 1)]
            if headline and body:
                slides.append({"role": role, "headline": headline, "body": body})
            if len(slides) >= slide_count:
                break

        if len(slides) < 3:
            raise RuntimeError("Codex returned too few usable slides")
        return IdeaSlidesResult(slides=slides[:slide_count], conversation_id=thread_id)

    async def generate_caption(
        self,
        slides: list[dict[str, str]],
        tone: str = "gentle",
        brand_examples: list[dict[str, Any]] | None = None,
        *,
        conversation_id: str | None = None,
    ) -> CaptionResult:
        cleaned: list[dict[str, str]] = []
        for idx, slide in enumerate(slides or []):
            if not isinstance(slide, dict):
                continue
            headline = str(slide.get("headline") or "").strip()
            body = str(slide.get("body") or "").strip()
            if headline or body:
                cleaned.append(
                    {
                        "n": str(idx + 1),
                        "headline": headline or "(untitled)",
                        "body": body or "",
                    }
                )

        if not cleaned:
            raise ValueError("Add at least one slide with headline or body before generating a caption")

        tone = (tone or "gentle").strip().lower()
        tone_guide = {
            "gentle": "Gentle & Reflective — soft, calm, permission-giving",
            "inspiring": "Inspiring & Warm — encouraging without hype",
            "action": "Action-Oriented — clear invitation to take a 5-minute break",
            "poem": "Quiet Micro-Poem — sparse, lyrical, still brand-fit",
        }.get(tone, "Gentle & Reflective — soft, calm, permission-giving")

        examples = brand_examples or []
        example_block = "(none yet)"
        if examples:
            bits: list[str] = []
            for ex in examples[:4]:
                if not isinstance(ex, dict):
                    continue
                cap = str(ex.get("caption") or "").strip()
                tags = ex.get("hashtags") or []
                if isinstance(tags, list):
                    tag_str = " ".join(str(t).strip() for t in tags if str(t).strip())
                else:
                    tag_str = str(tags).strip()
                if cap:
                    bits.append(f"Caption:\n{cap}\nHashtags: {tag_str or '(none)'}")
            if bits:
                example_block = "\n\n---\n\n".join(bits)

        slide_lines = "\n".join(
            f"- Slide {s['n']}: {s['headline']} — {s['body']}" for s in cleaned
        )

        prompt = f"""
You write Instagram publish captions for {BRAND_VOICE}

This is NOT on-image text. This is the caption people read under the post when publishing.

Tone requested: {tone_guide}

Carousel / post slide context:
{slide_lines}

Past approved brand caption examples (match voice; do not copy verbatim):
{example_block}

If this continues a prior conversation about these slides, stay consistent with that discussion.
Return ONLY a JSON object with:
- "caption": Instagram caption. Max ~1800 characters. Light emoji OK (0–3 total). No hashtag block inside the caption. If you need line breaks, encode them as \\n inside the JSON string (never put raw newlines inside the string).
- "hashtags": array of 8–14 hashtag strings, each starting with #. Mix brand + mindful creativity + watercolor niche. No spaces inside tags.

Return ONLY valid JSON object on one logical JSON document.
""".strip()

        text, thread_id = await self._prompt(prompt, conversation_id=conversation_id)
        try:
            data = _extract_json_payload(text)
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"Could not parse Codex JSON: {exc}") from exc

        if not isinstance(data, dict):
            raise ValueError("Model did not return a caption object")

        caption = str(data.get("caption") or "").strip()
        raw_tags = data.get("hashtags") or []
        hashtags: list[str] = []
        if isinstance(raw_tags, list):
            for tag in raw_tags:
                t = str(tag or "").strip()
                if not t:
                    continue
                if not t.startswith("#"):
                    t = f"#{t.lstrip('#')}"
                t = re.sub(r"\s+", "", t)
                if t not in hashtags:
                    hashtags.append(t)

        if not caption:
            raise RuntimeError("Codex returned an empty caption")
        if not hashtags:
            raise RuntimeError("Codex returned no hashtags")

        return CaptionResult(
            caption=caption[:2200],
            hashtags=hashtags[:30],
            conversation_id=thread_id,
        )

    async def _prompt(
        self,
        text: str,
        *,
        conversation_id: str | None,
    ) -> tuple[str, str]:
        try:
            async with CodexAppServerClient() as client:
                return await client.prompt(text, conversation_id=conversation_id)
        except (CodexUnavailableError, CodexProtocolError):
            raise
        except Exception as exc:  # noqa: BLE001
            raise RuntimeError(f"Codex request failed: {exc}") from exc

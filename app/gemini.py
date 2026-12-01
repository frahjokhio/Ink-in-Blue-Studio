"""Gemini helpers for Ink in Blue Studio copy suggestions."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
from pathlib import Path
from typing import Any, Literal

import httpx

from app.env_utils import env_value
from app.gcp_credentials import get_vertex_credentials
from app.runtime import is_vercel

BRAND_VOICE = """
Brand: Ink in Blue (@inkinblue)
Voice: calm, warm, encouraging, watercolor / mindful creativity.
Themes: 5-minute art breaks, no talent required, slow moments, gentle pigments, busy people reclaiming creativity.
Avoid: hype, hard-sell urgency, corporate jargon, emojis packed into every line.
""".strip()

ROOT = Path(__file__).resolve().parent.parent
logger = logging.getLogger("ink_in_blue.gemini")

IDEA_ROLES = [
    "Hook / Cover",
    "Insight / Tension",
    "Permission Shift",
    "5-Min Exercise",
    "Wrap / Call to Action",
    "Extra Beat",
]

GeminiBackend = Literal["vertex", "api_key"]


def _env(name: str, default: str = "") -> str:
    # Prefer live .env values so model/key edits apply without a full process restart
    return env_value(name, default, root=ROOT)


def _truthy(value: str) -> bool:
    return value.strip().lower() in {"1", "true", "yes", "on"}


def resolve_gemini_backend() -> GeminiBackend:
    """Pick Vertex (ADC) vs AI Studio API-key transport."""
    if _truthy(_env("GOOGLE_GENAI_USE_VERTEXAI", "false")):
        return "vertex"
    if _env("GOOGLE_API_KEY"):
        return "api_key"
    raise RuntimeError(
        "Gemini is not configured. Set GOOGLE_GENAI_USE_VERTEXAI=true with "
        "GOOGLE_CLOUD_PROJECT (Vertex + ADC), or set GOOGLE_API_KEY for AI Studio."
    )


def _escape_invalid_json_control_chars(raw: str) -> str:
    """Escape raw control chars inside JSON strings (common model mistake)."""
    out: list[str] = []
    in_string = False
    escaped = False
    for ch in raw:
        if in_string:
            if escaped:
                out.append(ch)
                escaped = False
                continue
            if ch == "\\":
                out.append(ch)
                escaped = True
                continue
            if ch == '"':
                out.append(ch)
                in_string = False
                continue
            code = ord(ch)
            if ch == "\n":
                out.append("\\n")
                continue
            if ch == "\r":
                out.append("\\r")
                continue
            if ch == "\t":
                out.append("\\t")
                continue
            if code < 0x20:
                out.append(f"\\u{code:04x}")
                continue
            out.append(ch)
            continue

        out.append(ch)
        if ch == '"':
            in_string = True
    return "".join(out)


def _normalize_json_text(raw: str) -> str:
    """Fix common model JSON mistakes before parsing."""
    text = (raw or "").strip()
    text = text.replace("\ufeff", "")
    text = (
        text.replace("\u201c", '"')
        .replace("\u201d", '"')
        .replace("\u2018", "'")
        .replace("\u2019", "'")
    )
    # Trailing commas before } or ]
    text = re.sub(r",\s*([}\]])", r"\1", text)
    return text


def _loads_json_lenient(raw: str) -> Any:
    candidates = [raw, _normalize_json_text(raw), _escape_invalid_json_control_chars(raw)]
    normalized = _normalize_json_text(raw)
    candidates.append(_escape_invalid_json_control_chars(normalized))

    last_error: Exception | None = None
    seen: set[str] = set()
    for candidate in candidates:
        if not candidate or candidate in seen:
            continue
        seen.add(candidate)
        try:
            return json.loads(candidate)
        except json.JSONDecodeError as exc:
            last_error = exc
            continue
    if last_error:
        raise last_error
    raise ValueError("Could not parse JSON payload")


def _extract_json_payload(text: str) -> Any:
    text = (text or "").strip()
    if not text:
        raise ValueError("Empty model response")

    fence = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text, re.IGNORECASE)
    raw = fence.group(1).strip() if fence else text
    raw = _normalize_json_text(raw)

    if raw.lstrip().startswith("["):
        start = raw.find("[")
        end = raw.rfind("]")
        if start >= 0 and end > start:
            return _loads_json_lenient(raw[start : end + 1])
    if raw.lstrip().startswith("{"):
        start = raw.find("{")
        end = raw.rfind("}")
        if start >= 0 and end > start:
            return _loads_json_lenient(raw[start : end + 1])

    return _loads_json_lenient(raw)


def _extract_json_array(text: str) -> list[dict[str, str]]:
    data = _extract_json_payload(text)
    if not isinstance(data, list):
        raise ValueError("Model did not return a JSON array")

    suggestions: list[dict[str, str]] = []
    for item in data:
        if not isinstance(item, dict):
            continue
        headline = str(
            item.get("headline")
            or item.get("title")
            or item.get("hook")
            or ""
        ).strip()
        body = str(
            item.get("body")
            or item.get("description")
            or item.get("text")
            or ""
        ).strip()
        if headline and body:
            suggestions.append({"headline": headline, "body": body})
        elif headline:
            # Some model replies omit body; keep the hook usable.
            suggestions.append({"headline": headline, "body": headline})
    return suggestions


def _apply_vertex_env(project: str, location: str) -> None:
    """Expose Vertex settings to the process for ADC / Gen AI client discovery."""
    os.environ["GOOGLE_GENAI_USE_VERTEXAI"] = "true"
    os.environ["GOOGLE_CLOUD_PROJECT"] = project
    os.environ["GOOGLE_CLOUD_LOCATION"] = location
    # Help ADC quota attribution when set via Application Default Credentials.
    os.environ.setdefault("GOOGLE_CLOUD_QUOTA_PROJECT", project)


async def _gemini_text_vertex(
    prompt: str,
    *,
    model: str,
    temperature: float,
    max_tokens: int,
) -> str:
    project = _env("GOOGLE_CLOUD_PROJECT") or _env("GCP_PROJECT_ID") or "ink-in-blue-studio"
    location = _env("GOOGLE_CLOUD_LOCATION", "global")
    if not project:
        raise RuntimeError("GOOGLE_CLOUD_PROJECT is missing for Vertex AI mode")
    if not location:
        raise RuntimeError("GOOGLE_CLOUD_LOCATION is missing for Vertex AI mode")

    _apply_vertex_env(project, location)

    credentials = get_vertex_credentials()
    auth_mode = "WIF (Vercel OIDC)" if credentials is not None else "ADC"
    if is_vercel() and credentials is None:
        raise RuntimeError(
            "Vertex AI on Vercel requires Workload Identity Federation credentials."
        )

    logger.info(
        "Gemini request via Vertex AI (%s) project=%s location=%s model=%s",
        auth_mode,
        project,
        location,
        model,
    )

    try:
        from google import genai
        from google.genai import types
    except ImportError as exc:
        raise RuntimeError(
            "google-genai is not installed. Run: pip install google-genai"
        ) from exc

    client_kwargs: dict[str, Any] = {
        "vertexai": True,
        "project": project,
        "location": location,
    }
    if credentials is not None:
        client_kwargs["credentials"] = credentials
    client = genai.Client(**client_kwargs)
    last_error = ""
    for attempt in range(3):
        try:
            response = await client.aio.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=temperature,
                    max_output_tokens=max_tokens,
                    response_mime_type="application/json",
                ),
            )
        except Exception as exc:  # noqa: BLE001
            message = str(exc)
            last_error = message[:400]
            transient = any(
                token in message.lower()
                for token in ("503", "unavailable", "timeout", "temporarily", "deadline")
            )
            logger.warning(
                "Vertex Gemini attempt %s failed: %s",
                attempt + 1,
                last_error,
            )
            if transient and attempt < 2:
                await asyncio.sleep(1.2 * (attempt + 1))
                continue
            raise RuntimeError(f"Vertex Gemini error: {last_error}") from exc

        text = (getattr(response, "text", None) or "").strip()
        if text:
            return text
        last_error = "empty response text"
        if attempt < 2:
            await asyncio.sleep(1.0 * (attempt + 1))
            continue
        raise RuntimeError("Vertex Gemini returned an empty response")

    raise RuntimeError(f"Vertex Gemini failed after retries. {last_error}")


async def _gemini_text_api_key(
    prompt: str,
    *,
    model: str,
    temperature: float,
    max_tokens: int,
) -> str:
    api_key = _env("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GOOGLE_API_KEY is missing in .env")

    logger.info("Gemini request via AI Studio API key model=%s", model)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload: dict[str, Any] = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "maxOutputTokens": max_tokens,
            "responseMimeType": "application/json",
        },
    }

    result: dict[str, Any] | None = None
    last_error = ""
    async with httpx.AsyncClient(timeout=70.0) as client:
        for attempt in range(3):
            try:
                response = await client.post(url, params={"key": api_key}, json=payload)
            except httpx.TimeoutException as exc:
                last_error = "timeout"
                logger.warning("AI Studio Gemini attempt %s timed out", attempt + 1)
                await asyncio.sleep(1.0 * (attempt + 1))
                if attempt == 2:
                    raise RuntimeError(
                        "Gemini timed out. The model may be busy — try again in a moment."
                    ) from exc
                continue
            if response.status_code == 503:
                last_error = response.text[:300]
                logger.warning("AI Studio Gemini attempt %s got 503", attempt + 1)
                await asyncio.sleep(1.2 * (attempt + 1))
                continue
            if response.status_code >= 400:
                detail = response.text[:400]
                logger.error("AI Studio Gemini error %s: %s", response.status_code, detail)
                raise RuntimeError(f"Gemini error {response.status_code}: {detail}")
            result = response.json()
            break
        else:
            raise RuntimeError(f"Gemini busy (503). Try again shortly. {last_error}")

    try:
        return result["candidates"][0]["content"]["parts"][0]["text"]
    except (KeyError, IndexError, TypeError) as exc:
        raise RuntimeError("Unexpected Gemini response shape") from exc


async def _gemini_text(prompt: str, *, temperature: float = 0.85, max_tokens: int = 1600) -> str:
    model = _env("GOOGLE_MODEL", "gemini-3.8-flash")
    backend = resolve_gemini_backend()
    if backend == "vertex":
        return await _gemini_text_vertex(
            prompt,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
        )
    if backend == "api_key":
        return await _gemini_text_api_key(
            prompt,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
        )
    # Exhaustive guard for future backends
    raise RuntimeError(f"Unsupported Gemini backend: {backend}")


async def suggest_copy(headline: str, body: str = "", count: int = 4) -> list[dict[str, str]]:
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

    last_parse_error = ""
    suggestions: list[dict[str, str]] = []
    for attempt in range(2):
        text = await _gemini_text(
            prompt if attempt == 0 else f"{prompt}\n\nReturn strict JSON only. No trailing commas.",
            temperature=0.9 if attempt == 0 else 0.55,
            max_tokens=1200,
        )
        try:
            suggestions = _extract_json_array(text)
            if suggestions:
                break
            last_parse_error = "empty suggestions"
        except Exception as exc:  # noqa: BLE001
            last_parse_error = str(exc)
            suggestions = []
            continue

    if not suggestions:
        raise RuntimeError(f"Could not parse Gemini JSON: {last_parse_error or 'unknown'}")
    return suggestions[:count]


async def generate_idea_slides(idea: str, slide_count: int = 5) -> list[dict[str, str]]:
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
Return ONLY valid JSON array.
""".strip()

    last_parse_error = ""
    slides: list[dict[str, str]] = []
    for attempt in range(2):
        text = await _gemini_text(
            prompt if attempt == 0 else f"{prompt}\n\nReturn strict JSON only. No trailing commas.",
            temperature=0.85 if attempt == 0 else 0.5,
            max_tokens=1800,
        )
        try:
            data = _extract_json_payload(text)
        except Exception as exc:  # noqa: BLE001
            last_parse_error = str(exc)
            continue

        if not isinstance(data, list):
            last_parse_error = "Model did not return a slide array"
            continue

        slides = []
        for idx, item in enumerate(data):
            if not isinstance(item, dict):
                continue
            headline = str(
                item.get("headline") or item.get("title") or item.get("hook") or ""
            ).strip()
            body = str(
                item.get("body") or item.get("description") or item.get("text") or ""
            ).strip()
            role = str(item.get("role") or "").strip() or IDEA_ROLES[
                min(idx, len(IDEA_ROLES) - 1)
            ]
            if headline and body:
                slides.append({"role": role, "headline": headline, "body": body})
            elif headline:
                slides.append({"role": role, "headline": headline, "body": headline})
            if len(slides) >= slide_count:
                break

        if len(slides) >= 3:
            break
        last_parse_error = "Gemini returned too few usable slides"
        slides = []

    if len(slides) < 3:
        raise RuntimeError(f"Could not parse Gemini JSON: {last_parse_error or 'unknown'}")
    return slides[:slide_count]


async def generate_caption(
    slides: list[dict[str, str]],
    tone: str = "gentle",
    brand_examples: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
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

Return ONLY a JSON object with:
- "caption": Instagram caption (line breaks ok). Max ~1800 characters. Light emoji OK (0–3 total). No hashtag block inside the caption.
- "hashtags": array of 8–14 hashtag strings, each starting with #. Mix brand + mindful creativity + watercolor niche. No spaces inside tags.

Return ONLY valid JSON object.
""".strip()

    text = await _gemini_text(prompt, temperature=0.8, max_tokens=1400)
    try:
        data = _extract_json_payload(text)
    except Exception as exc:  # noqa: BLE001
        raise RuntimeError(f"Could not parse Gemini JSON: {exc}") from exc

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
        raise RuntimeError("Gemini returned an empty caption")
    if not hashtags:
        raise RuntimeError("Gemini returned no hashtags")

    return {"caption": caption[:2200], "hashtags": hashtags[:30]}

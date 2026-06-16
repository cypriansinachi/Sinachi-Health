from __future__ import annotations

import re
from typing import Any

from fastapi import HTTPException, status

from app.core.auth import extract_bearer_token
from app.core.config import Settings, get_settings


SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+")
DEFAULT_TTS_MAX_CHARS = 520


def verify_livekit_service_auth(
    authorization: str | None,
    *,
    settings: Settings | None = None,
) -> None:
    settings = settings or get_settings()
    secret = (settings.livekit_webhook_secret or "").strip()
    if not secret and settings.is_local():
        return
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="LIVEKIT_WEBHOOK_SECRET is required for transcript ingress.",
        )

    token = extract_bearer_token(authorization)
    if token != secret:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid LiveKit transcript authorization.",
        )


def transcript_to_message(transcript: str) -> str:
    return re.sub(r"\s+", " ", transcript).strip()


def extract_tts_text(response: dict[str, Any], *, max_chars: int = DEFAULT_TTS_MAX_CHARS) -> str:
    text = str(response.get("content") or response.get("response") or "").strip()
    if not text:
        return "Sorry, I could not prepare a Sinachi response. Please try again."
    return _truncate_for_voice(text, max_chars=max_chars)


def _truncate_for_voice(text: str, *, max_chars: int) -> str:
    cleaned = re.sub(r"\s+", " ", text).strip()
    if len(cleaned) <= max_chars:
        return cleaned

    sentences = SENTENCE_SPLIT_RE.split(cleaned)
    if len(sentences) > 1:
        spoken = sentences[0]
        for sentence in sentences[1:]:
            candidate = f"{spoken} {sentence}".strip()
            if len(candidate) > max_chars:
                break
            spoken = candidate
        return spoken

    return cleaned[: max_chars - 3].rstrip() + "..."

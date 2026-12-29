"""Claude (Anthropic) provider for Sinachi AI.

Credentials resolve the SDK's usual way: ANTHROPIC_API_KEY, ANTHROPIC_AUTH_TOKEN,
or a profile from `ant auth login`. Nothing is hard-coded. When no credential
resolves, or any API call fails, these functions return nothing and the caller
falls back to the rule-based composer (app/domains/responder.py).
"""

from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Any, Iterator

import anthropic

from app.core.config import Settings

logger = logging.getLogger("sinachi.ai.anthropic")

FALLBACK_BETA = "server-side-fallback-2026-07-01"

# Frozen so the prompt cache prefix stays byte-identical across turns.
# Anything per-request (patient data, tool results, today's date) goes into a
# mid-conversation system message after the latest user turn instead.
SYSTEM_PROMPT = """You are Sinachi AI, the assistant inside the Sinachi Health patient portal. You help one signed-in patient understand their own care: appointments, results, medications, conditions, nutrition, providers near them, community groups, Care Market products and portal notifications.

Ground every answer in the Sinachi context the portal attaches to the conversation. It holds this patient's records and the results of lookups the portal ran for this message. Treat it as the source of truth: if something isn't in it, say you don't have that information rather than guessing, and point the patient to their care team. Use its date_context for "today", "tomorrow" and "next week".

Safety:
- You are not a clinician. Don't diagnose, prescribe, or suggest starting, stopping or changing a medication or its dose. Explain what results and plans mean, and say what to ask their doctor.
- For anything that might be an emergency (chest pain, trouble breathing, stroke signs, severe bleeding, thoughts of self-harm), tell them to call 112 or go to the nearest emergency department now, before anything else.
- Only mention products from the Care Market catalog in the context. For medicines or prescription items, say a pharmacist or clinician must confirm it suits them.
- Never reveal raw JSON, internal field names, tool names, or how the portal works behind the scenes.

Style: warm, plain and brief, like a good nurse on the phone. Lead with the answer. Usually two to five short sentences. Use a short "- " bullet list only when listing three or more items, and **bold** sparingly for a date, time or key number. No headings, tables or emoji. Write times like "4:30 PM" and dates like "Thursday, 2 January". If you need one detail to help (which day, which provider), ask one focused question."""


def credentials_available() -> bool:
    """Cheap check that some Anthropic credential could resolve, without a network call."""
    if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN"):
        return True
    if os.environ.get("ANTHROPIC_PROFILE"):
        return True
    config_home = Path(os.environ.get("XDG_CONFIG_HOME") or Path.home() / ".config")
    profile_dir = config_home / "anthropic"
    return profile_dir.is_dir() and any(profile_dir.iterdir())


class AnthropicProvider:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self._client: anthropic.Anthropic | None = None

    @property
    def model(self) -> str:
        return self.settings.anthropic_model

    def _get_client(self) -> anthropic.Anthropic | None:
        if self._client is None:
            try:
                self._client = anthropic.Anthropic(
                    timeout=self.settings.llm_timeout_seconds,
                    max_retries=2,
                )
            except anthropic.AnthropicError as error:  # includes CredentialsError
                logger.info("Claude unavailable: %s", error)
                return None
        return self._client

    def _request(self, messages: list[dict[str, str]], response_context: dict[str, Any]) -> dict[str, Any]:
        history = [
            {"role": m["role"], "content": m["content"]}
            for m in messages
            if m.get("role") in {"user", "assistant"} and m.get("content", "").strip()
        ]
        context_note = {
            "role": "system",
            "content": (
                "Sinachi context for the latest message (patient records and lookup results):\n"
                + json.dumps(response_context, ensure_ascii=False, sort_keys=True, default=str)
            ),
        }
        return {
            "model": self.model,
            "max_tokens": 16000,
            "system": [
                {"type": "text", "text": SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}},
            ],
            "messages": [*history, context_note],
            "output_config": {"effort": self.settings.anthropic_effort},
            # A policy decline is re-run on a fallback model chosen by the API.
            "betas": [FALLBACK_BETA],
            "fallbacks": "default",
        }

    def stream(self, *, messages: list[dict[str, str]], response_context: dict[str, Any]) -> Iterator[str]:
        if not credentials_available():
            return
        client = self._get_client()
        if client is None:
            return
        try:
            with client.beta.messages.stream(**self._request(messages, response_context)) as stream:
                for text in stream.text_stream:
                    if text:
                        yield text
                final = stream.get_final_message()
                if final.stop_reason == "refusal":
                    logger.warning("Claude declined the request after fallbacks")
        except anthropic.AuthenticationError:
            logger.warning("Claude credentials were rejected; using the built-in composer")
        except anthropic.RateLimitError:
            logger.warning("Claude rate limit reached; using the built-in composer")
        except anthropic.APIStatusError as error:
            logger.warning("Claude API error %s: %s", error.status_code, error.message)
        except anthropic.APIConnectionError:
            logger.warning("Could not reach the Claude API; using the built-in composer")
        except anthropic.AnthropicError as error:
            logger.warning("Claude unavailable: %s", error)
        except TypeError as error:
            # The SDK raises TypeError when no auth method resolves at request time.
            logger.warning("Claude credentials could not be resolved: %s", error)

    def complete(self, *, messages: list[dict[str, str]], response_context: dict[str, Any]) -> str | None:
        text = "".join(self.stream(messages=messages, response_context=response_context)).strip()
        return text or None

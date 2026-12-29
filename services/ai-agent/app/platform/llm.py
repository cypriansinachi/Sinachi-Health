from __future__ import annotations

import json
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Any, Iterator

from app.core.config import Settings, get_settings
from app.platform.anthropic_llm import AnthropicProvider


@dataclass(frozen=True)
class LLMResult:
    content: str
    provider: str
    model: str


class LLMClient:
    """Chat client for Claude (default), OpenAI-compatible or Gemini, with a quiet local fallback path."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self._anthropic = AnthropicProvider(self.settings)

    def is_configured(self) -> bool:
        return self.settings.is_llm_configured()

    def complete(
        self,
        *,
        system: str,
        messages: list[dict[str, str]],
        response_context: dict[str, Any],
    ) -> LLMResult | None:
        provider = self._provider()
        if provider == "anthropic":
            content = self._anthropic.complete(messages=messages, response_context=response_context)
            if not content:
                return None
            return LLMResult(content=content, provider="anthropic", model=self._anthropic.model)
        if provider == "gemini":
            return self._complete_gemini(
                system=system,
                messages=messages,
                response_context=response_context,
            )
        if provider not in {"openai", "openai-compatible"}:
            return None
        if not self.settings.openai_api_key:
            return None

        payload = self._payload(
            system=system,
            messages=messages,
            response_context=response_context,
            stream=False,
        )
        url = self.settings.openai_base_url.rstrip("/") + "/chat/completions"
        request = self._request(url, payload)

        try:
            with urllib.request.urlopen(
                request,
                timeout=self.settings.llm_timeout_seconds,
            ) as response:
                data = json.loads(response.read().decode("utf-8"))
        except (TimeoutError, urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError):
            return None

        content = (
            data.get("choices", [{}])[0]
            .get("message", {})
            .get("content", "")
            .strip()
        )
        if not content:
            return None
        return LLMResult(
            content=content,
            provider=provider,
            model=self.settings.llm_model,
        )

    def stream_complete(
        self,
        *,
        system: str,
        messages: list[dict[str, str]],
        response_context: dict[str, Any],
    ) -> Iterator[str]:
        provider = self._provider()
        if provider == "anthropic":
            yield from self._anthropic.stream(messages=messages, response_context=response_context)
            return
        if provider == "gemini":
            yield from self._stream_gemini_complete(
                system=system,
                messages=messages,
                response_context=response_context,
            )
            return
        if provider not in {"openai", "openai-compatible"}:
            return
        if not self.settings.openai_api_key:
            return

        payload = self._payload(
            system=system,
            messages=messages,
            response_context=response_context,
            stream=True,
        )
        url = self.settings.openai_base_url.rstrip("/") + "/chat/completions"
        request = self._request(url, payload)

        try:
            with urllib.request.urlopen(
                request,
                timeout=self.settings.llm_timeout_seconds,
            ) as response:
                for raw_line in response:
                    line = raw_line.decode("utf-8").strip()
                    if not line or not line.startswith("data:"):
                        continue
                    event = line.removeprefix("data:").strip()
                    if event == "[DONE]":
                        break
                    try:
                        data = json.loads(event)
                    except json.JSONDecodeError:
                        continue
                    content = (
                        data.get("choices", [{}])[0]
                        .get("delta", {})
                        .get("content", "")
                    )
                    if content:
                        yield content
        except (TimeoutError, urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError):
            return

    def _complete_gemini(
        self,
        *,
        system: str,
        messages: list[dict[str, str]],
        response_context: dict[str, Any],
    ) -> LLMResult | None:
        if not self.settings.gemini_api_key:
            return None

        request = self._gemini_request(
            method="generateContent",
            payload=self._gemini_payload(
                system=system,
                messages=messages,
                response_context=response_context,
            ),
        )
        try:
            with urllib.request.urlopen(
                request,
                timeout=self.settings.llm_timeout_seconds,
            ) as response:
                data = json.loads(response.read().decode("utf-8"))
        except (TimeoutError, urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError):
            return None

        content = self._gemini_content(data).strip()
        if not content:
            return None
        return LLMResult(content=content, provider="gemini", model=self.settings.llm_model)

    def _stream_gemini_complete(
        self,
        *,
        system: str,
        messages: list[dict[str, str]],
        response_context: dict[str, Any],
    ) -> Iterator[str]:
        if not self.settings.gemini_api_key:
            return

        request = self._gemini_request(
            method="streamGenerateContent",
            payload=self._gemini_payload(
                system=system,
                messages=messages,
                response_context=response_context,
            ),
            stream=True,
        )
        try:
            with urllib.request.urlopen(
                request,
                timeout=self.settings.llm_timeout_seconds,
            ) as response:
                for raw_line in response:
                    line = raw_line.decode("utf-8").strip()
                    if not line or not line.startswith("data:"):
                        continue
                    event = line.removeprefix("data:").strip()
                    try:
                        data = json.loads(event)
                    except json.JSONDecodeError:
                        continue
                    content = self._gemini_content(data)
                    if content:
                        yield content
        except (TimeoutError, urllib.error.URLError, urllib.error.HTTPError, json.JSONDecodeError):
            return

    def _payload(
        self,
        *,
        system: str,
        messages: list[dict[str, str]],
        response_context: dict[str, Any],
        stream: bool,
    ) -> dict[str, Any]:
        return {
            "model": self.settings.llm_model,
            "temperature": self.settings.llm_temperature,
            "max_tokens": self.settings.llm_max_tokens,
            "stream": stream,
            "messages": [
                {"role": "system", "content": system},
                {
                    "role": "system",
                    "content": (
                        "Authoritative Sinachi context payload as JSON:\n"
                        + json.dumps(response_context, ensure_ascii=False)
                    ),
                },
                *messages,
            ],
        }

    def _request(self, url: str, payload: dict[str, Any]) -> urllib.request.Request:
        return urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {self.settings.openai_api_key}",
                "Content-Type": "application/json",
            },
            method="POST",
        )

    def _provider(self) -> str:
        return self.settings.effective_llm_provider()

    def _gemini_payload(
        self,
        *,
        system: str,
        messages: list[dict[str, str]],
        response_context: dict[str, Any],
    ) -> dict[str, Any]:
        system_text = (
            system
            + "\n\nAuthoritative Sinachi context payload as JSON:\n"
            + json.dumps(response_context, ensure_ascii=False)
        )
        contents = []
        for message in messages:
            content = message.get("content", "").strip()
            if not content:
                continue
            role = "model" if message.get("role") == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": content}]})

        return {
            "systemInstruction": {"parts": [{"text": system_text}]},
            "contents": contents,
            "generationConfig": {
                "temperature": self.settings.llm_temperature,
                "maxOutputTokens": self.settings.llm_max_tokens,
            },
        }

    def _gemini_request(
        self,
        *,
        method: str,
        payload: dict[str, Any],
        stream: bool = False,
    ) -> urllib.request.Request:
        model = urllib.parse.quote(self.settings.llm_model, safe="")
        base_url = self.settings.gemini_base_url.rstrip("/")
        query = urllib.parse.urlencode({"key": self.settings.gemini_api_key})
        if stream:
            query += "&alt=sse"
        url = f"{base_url}/models/{model}:{method}?{query}"
        return urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )

    @staticmethod
    def _gemini_content(data: dict[str, Any]) -> str:
        parts = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [])
        )
        return "".join(str(part.get("text") or "") for part in parts)

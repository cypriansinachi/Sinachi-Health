from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable


BASE_DIR = Path(__file__).resolve().parents[2]
DEFAULT_CORS_ORIGINS = "http://localhost:3000,http://localhost:3001"
LOCAL_ENVIRONMENTS = {"dev", "development", "local", "test", "testing"}
_DEFAULT_ENV_LOADED = False


def _csv(value: str | None, default: Iterable[str] = ()) -> tuple[str, ...]:
    source = value if value is not None else ",".join(default)
    return tuple(part.strip() for part in source.split(",") if part.strip())


def _int_env(name: str, default: int) -> int:
    value = os.getenv(name)
    if value is None or not value.strip():
        return default
    return int(value)


def _float_env(name: str, default: float) -> float:
    value = os.getenv(name)
    if value is None or not value.strip():
        return default
    return float(value)


def _first_env(*names: str, default: str | None = None) -> str | None:
    for name in names:
        value = os.getenv(name)
        if value is not None and value.strip():
            return value
    return default


def _default_data_path() -> Path:
    configured = os.getenv("AI_AGENT_DATA_PATH")
    if configured and configured.strip():
        return Path(configured)
    if os.getenv("VERCEL"):
        return Path("/tmp/sinachi-ai-agent/dummy-database.json")
    # Runtime writes (conversations, booking requests) go to a git-ignored copy seeded
    # from data/dummy-database.json, so local use never dirties the tracked seed.
    return BASE_DIR / "data" / "local-database.json"


def _strip_inline_comment(value: str) -> str:
    in_single_quote = False
    in_double_quote = False
    for index, char in enumerate(value):
        if char == "'" and not in_double_quote:
            in_single_quote = not in_single_quote
            continue
        if char == '"' and not in_single_quote:
            in_double_quote = not in_double_quote
            continue
        if (
            char == "#"
            and not in_single_quote
            and not in_double_quote
            and (index == 0 or value[index - 1].isspace())
        ):
            return value[:index].rstrip()
    return value


def _parse_env_value(value: str) -> str:
    value = _strip_inline_comment(value.strip())
    if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
        value = value[1:-1]
    return value


def load_env_file(path: str | Path, *, override: bool = False) -> None:
    env_path = Path(path)
    if not env_path.exists():
        return

    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export ") :].lstrip()
        if "=" not in line:
            continue
        key, raw_value = line.split("=", 1)
        key = key.strip()
        if not key or (key in os.environ and not override):
            continue
        os.environ[key] = _parse_env_value(raw_value)


def load_project_env(*, override: bool = False) -> None:
    global _DEFAULT_ENV_LOADED
    if _DEFAULT_ENV_LOADED:
        return
    load_env_file(BASE_DIR / ".env", override=override)
    load_env_file(BASE_DIR / ".env.local", override=True)
    _DEFAULT_ENV_LOADED = True


@dataclass(frozen=True)
class Settings:
    app_name: str = field(default_factory=lambda: os.getenv("AI_AGENT_APP_NAME", "Sinachi AI Agent"))
    environment: str = field(default_factory=lambda: os.getenv("AI_AGENT_ENV", "local"))
    auth_secret: str = field(
        default_factory=lambda: os.getenv("AI_AGENT_AUTH_SECRET", "sinachi-ai-local-secret"),
        repr=False,
    )
    cors_origins: tuple[str, ...] = field(
        default_factory=lambda: _csv(os.getenv("AI_AGENT_CORS_ORIGINS"), DEFAULT_CORS_ORIGINS.split(","))
    )
    data_path: Path = field(
        default_factory=_default_data_path
    )
    token_ttl_seconds: int = field(
        default_factory=lambda: _int_env("AI_AGENT_TOKEN_TTL_SECONDS", 28800)
    )
    timezone: str = field(
        default_factory=lambda: _first_env("AI_AGENT_TIMEZONE", "TZ", default="Africa/Lagos")
        or "Africa/Lagos"
    )

    # The Sinachi API gateway; when the web app forwards a session, appointments come from here.
    api_gateway_url: str = field(
        default_factory=lambda: _first_env("API_GATEWAY_URL", default="http://localhost:4000/api")
        or "http://localhost:4000/api"
    )

    # "auto" uses Claude when Anthropic credentials resolve, else the local composer.
    llm_provider: str = field(
        default_factory=lambda: _first_env("AI_AGENT_LLM_PROVIDER", "LLM_PROVIDER", default="auto")
        or "auto"
    )
    anthropic_model: str = field(
        default_factory=lambda: _first_env("AI_AGENT_ANTHROPIC_MODEL", default="claude-opus-5-6")
        or "claude-opus-5-6"
    )
    anthropic_effort: str = field(
        default_factory=lambda: _first_env("AI_AGENT_LLM_EFFORT", default="low") or "low"
    )
    llm_model: str = field(
        default_factory=lambda: _first_env("AI_AGENT_LLM_MODEL", "LLM_MODEL", default="gemini-2.5-pro")
        or "gemini-2.5-pro"
    )
    llm_temperature: float = field(
        default_factory=lambda: _float_env("AI_AGENT_LLM_TEMPERATURE", _float_env("LLM_TEMPERATURE", 0.2))
    )
    llm_max_tokens: int = field(
        default_factory=lambda: _int_env("AI_AGENT_LLM_MAX_TOKENS", _int_env("LLM_MAX_TOKENS", 900))
    )
    llm_timeout_seconds: float = field(
        default_factory=lambda: _float_env("AI_AGENT_LLM_TIMEOUT_SECONDS", 20.0)
    )
    openai_api_key: str | None = field(
        default_factory=lambda: _first_env("AI_AGENT_OPENAI_API_KEY", "GEMINI_API_KEY"),
        repr=False,
    )
    openai_base_url: str = field(
        default_factory=lambda: _first_env(
            "AI_AGENT_OPENAI_BASE_URL",
            "OPENAI_BASE_URL",
            default="https://api.openai.com/v1",
        )
        or "https://api.openai.com/v1"
    )
    gemini_api_key: str | None = field(
        default_factory=lambda: _first_env(
            "AI_AGENT_GEMINI_API_KEY",
            "GEMINI_API_KEY",
            "GOOGLE_API_KEY",
        ),
        repr=False,
    )
    gemini_base_url: str = field(
        default_factory=lambda: _first_env(
            "AI_AGENT_GEMINI_BASE_URL",
            "GEMINI_BASE_URL",
            default="https://generativelanguage.googleapis.com/v1beta",
        )
        or "https://generativelanguage.googleapis.com/v1beta"
    )

    livekit_url: str | None = field(
        default_factory=lambda: _first_env("AI_AGENT_LIVEKIT_URL", "LIVEKIT_URL")
    )
    livekit_api_key: str | None = field(
        default_factory=lambda: _first_env("AI_AGENT_LIVEKIT_API_KEY", "LIVEKIT_API_KEY"),
        repr=False,
    )
    livekit_api_secret: str | None = field(
        default_factory=lambda: _first_env("AI_AGENT_LIVEKIT_API_SECRET", "LIVEKIT_API_SECRET"),
        repr=False,
    )
    livekit_agent_name: str = field(
        default_factory=lambda: _first_env(
            "AI_AGENT_LIVEKIT_AGENT_NAME",
            "LIVEKIT_AGENT_NAME",
            default="sinachi-medical-agent",
        )
        or "sinachi-medical-agent"
    )
    livekit_token_ttl_seconds: int = field(
        default_factory=lambda: _int_env("AI_AGENT_LIVEKIT_TOKEN_TTL_SECONDS", _int_env("LIVEKIT_TOKEN_TTL_SECONDS", 3600))
    )
    livekit_webhook_secret: str | None = field(
        default_factory=lambda: _first_env("AI_AGENT_LIVEKIT_WEBHOOK_SECRET", "LIVEKIT_WEBHOOK_SECRET"),
        repr=False,
    )

    def is_local(self) -> bool:
        return self.environment.strip().lower() in LOCAL_ENVIRONMENTS

    def effective_llm_provider(self) -> str:
        """The provider actually used: resolves "auto" and provider aliases."""
        provider = self.llm_provider.strip().lower()
        if provider in {"google", "google-genai", "google_genai"}:
            return "gemini"
        if provider in {"claude", "anthropic"}:
            return "anthropic"
        if provider == "auto":
            from app.platform.anthropic_llm import credentials_available

            return "anthropic" if credentials_available() else "local"
        return provider

    def effective_llm_model(self) -> str:
        return self.anthropic_model if self.effective_llm_provider() == "anthropic" else self.llm_model

    def is_llm_configured(self) -> bool:
        provider = self.effective_llm_provider()
        if provider == "anthropic":
            return True
        if provider in {"openai", "openai-compatible"}:
            return bool(self.openai_api_key)
        if provider in {"gemini", "google", "google-genai", "google_genai"}:
            return bool(self.gemini_api_key)
        return False

    def is_livekit_configured(self) -> bool:
        return bool(self.livekit_url and self.livekit_api_key and self.livekit_api_secret)


def get_settings() -> Settings:
    load_project_env()
    return Settings()

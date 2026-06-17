#!/usr/bin/env python3
"""Sinachi LiveKit voice/video worker.

Run this beside the FastAPI service when LIVEKIT_* credentials are configured.
LiveKit provides room media, STT, TTS, interruptions, and optional camera input;
the Sinachi backend remains the source of clinical reasoning and persistence.
"""

from __future__ import annotations

import logging
import os
import socket
import sys
import time
import uuid
import asyncio
import inspect
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import aiohttp
import httpx
from livekit.agents import (
    Agent,
    AgentServer,
    AgentSession,
    JobContext,
    JobProcess,
    cli,
    inference,
    llm,
    room_io,
)
from livekit.agents.types import (
    APIConnectOptions,
    DEFAULT_API_CONNECT_OPTIONS,
    NOT_GIVEN,
    NotGivenOr,
)
from livekit.plugins import silero

PROJECT_ROOT = Path(__file__).resolve().parents[1]
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from app.core.config import load_project_env

load_project_env()


def _mirror_livekit_env() -> None:
    """Allow the worker to run with the same AI_AGENT_* env names as FastAPI."""
    aliases = {
        "LIVEKIT_URL": "AI_AGENT_LIVEKIT_URL",
        "LIVEKIT_API_KEY": "AI_AGENT_LIVEKIT_API_KEY",
        "LIVEKIT_API_SECRET": "AI_AGENT_LIVEKIT_API_SECRET",
        "LIVEKIT_AGENT_NAME": "AI_AGENT_LIVEKIT_AGENT_NAME",
        "LIVEKIT_WEBHOOK_SECRET": "AI_AGENT_LIVEKIT_WEBHOOK_SECRET",
    }
    for livekit_name, ai_agent_name in aliases.items():
        if os.getenv(livekit_name):
            continue
        value = os.getenv(ai_agent_name)
        if value:
            os.environ[livekit_name] = value


_mirror_livekit_env()

logger = logging.getLogger("sinachi-livekit-agent")


@dataclass(frozen=True)
class RoomSessionContext:
    user_id: str | None = None
    conversation_id: str | None = None
    session_id: str | None = None
    camera_enabled: bool = False


def _env_float(name: str, default: float) -> float:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        return float(raw)
    except ValueError:
        logger.warning("Ignoring invalid %s=%r; using %.2f", name, raw, default)
        return default


def _env_int(name: str, default: int) -> int:
    raw = os.getenv(name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        logger.warning("Ignoring invalid %s=%r; using %d", name, raw, default)
        return default


def _env_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name, "").strip().lower()
    if not raw:
        return default
    return raw in {"1", "true", "yes", "on"}


def _supported_kwargs(factory: Callable[..., Any], **kwargs: Any) -> dict[str, Any]:
    try:
        parameters = inspect.signature(factory).parameters
    except (TypeError, ValueError):
        return kwargs
    return {key: value for key, value in kwargs.items() if key in parameters}


def _resolve_backend_base() -> str:
    for name in (
        "SINACHI_AI_AGENT_BASE",
        "AI_AGENT_PUBLIC_BASE",
        "AI_AGENT_URL",
        "NEXT_PUBLIC_AI_AGENT_URL",
    ):
        value = os.getenv(name, "").strip()
        if value:
            return _strip_api_suffix(value)
    return "http://127.0.0.1:8010"


def _strip_api_suffix(value: str) -> str:
    normalized = value.rstrip("/")
    if normalized.endswith("/api"):
        return normalized[: -len("/api")]
    return normalized


def _livekit_host() -> str:
    value = os.getenv("LIVEKIT_URL", "").strip()
    if not value:
        return "unknown LiveKit host"
    parsed = urlparse(value)
    return parsed.netloc or value.removeprefix("wss://").removeprefix("ws://")


class FallbackResolver(aiohttp.abc.AbstractResolver):
    def __init__(self, fallback_ips: dict[str, list[str]]) -> None:
        self._fallback_ips = {host.lower(): ips for host, ips in fallback_ips.items()}

    async def resolve(
        self,
        host: str,
        port: int = 0,
        family: socket.AddressFamily = socket.AF_INET,
    ) -> list[dict[str, Any]]:
        loop = asyncio.get_running_loop()
        try:
            infos = await loop.run_in_executor(
                None,
                lambda: socket.getaddrinfo(host, port, family, socket.SOCK_STREAM),
            )
        except socket.gaierror:
            ips = self._fallback_ips.get(host.lower())
            if not ips:
                raise
            return [
                {
                    "hostname": host,
                    "host": ip,
                    "port": port,
                    "family": socket.AF_INET,
                    "proto": 0,
                    "flags": socket.AI_NUMERICHOST,
                }
                for ip in ips
            ]

        return [
            {
                "hostname": host,
                "host": sockaddr[0],
                "port": sockaddr[1],
                "family": resolved_family,
                "proto": proto,
                "flags": 0,
            }
            for resolved_family, _, proto, _, sockaddr in infos
        ]

    async def close(self) -> None:
        return None


def _inference_dns_overrides() -> dict[str, list[str]]:
    raw_ips = os.getenv("LIVEKIT_AGENT_GATEWAY_IPS", "").strip()
    if not raw_ips:
        return {}
    host = os.getenv("LIVEKIT_AGENT_GATEWAY_HOST", "agent-gateway.livekit.cloud").strip()
    ips = [part.strip() for part in raw_ips.split(",") if part.strip()]
    return {host: ips} if host and ips else {}


def _build_inference_http_session() -> aiohttp.ClientSession | None:
    overrides = _inference_dns_overrides()
    if not overrides:
        return None
    connector = aiohttp.TCPConnector(
        limit_per_host=50,
        keepalive_timeout=120,
        resolver=FallbackResolver(overrides),
    )
    logger.info("using LiveKit Inference DNS fallback for %s", ", ".join(overrides))
    return aiohttp.ClientSession(connector=connector)


def _log_room_connect_failure(exc: BaseException) -> None:
    message = str(exc)
    if "failed to retrieve region info" not in message and "failed to lookup address information" not in message:
        logger.error("LiveKit room connect failed: %s", message)
        return

    logger.error(
        "LiveKit dispatched the job, but the worker could not resolve the regional "
        "room endpoint for %s. Fix DNS on the worker host so *.production.livekit.cloud "
        "resolves, or run the worker on a network/host with public DNS such as 8.8.8.8. "
        "The worker must stay online after this starts.",
        _livekit_host(),
    )


def _latest_user_message(chat_ctx: llm.ChatContext) -> str:
    for item in reversed(chat_ctx.items):
        if isinstance(item, llm.ChatMessage) and item.role == "user":
            return (item.text_content or "").strip()
    return ""


def _participant_user_id(participant: Any, attributes: dict[str, Any]) -> str | None:
    for key in ("user_id", "userId", "sinachi_user_id"):
        value = str(attributes.get(key) or "").strip()
        if value:
            return value
    identity = str(getattr(participant, "identity", "") or "").strip()
    if identity.startswith("user-"):
        return identity.removeprefix("user-")
    return identity or None


def _participant_has_camera(participant: Any) -> bool:
    for publication in participant.track_publications.values():
        source = getattr(publication, "source", None)
        source_name = str(getattr(source, "name", source) or "").lower()
        if "camera" in source_name:
            return True
    return False


def _resolve_room_context(ctx: JobContext) -> RoomSessionContext:
    for participant in ctx.room.remote_participants.values():
        attributes = participant.attributes or {}
        return RoomSessionContext(
            user_id=_participant_user_id(participant, attributes),
            conversation_id=attributes.get("conversation_id"),
            session_id=attributes.get("session_id"),
            camera_enabled=_participant_has_camera(participant),
        )
    return RoomSessionContext()


class SinachiBackendLLM(llm.LLM):
    def __init__(
        self,
        *,
        api_base: str,
        service_secret: str,
        room_name: str,
        room_context_resolver: Callable[[], RoomSessionContext],
    ) -> None:
        super().__init__()
        self._api_base = api_base.rstrip("/")
        self._service_secret = service_secret
        self._room_name = room_name
        self._room_context_resolver = room_context_resolver

    @property
    def model(self) -> str:
        return "sinachi-backend-agent"

    @property
    def provider(self) -> str:
        return "sinachi"

    def chat(
        self,
        *,
        chat_ctx: llm.ChatContext,
        tools: list[llm.Tool] | None = None,
        conn_options: APIConnectOptions = DEFAULT_API_CONNECT_OPTIONS,
        parallel_tool_calls: NotGivenOr[bool] = NOT_GIVEN,
        tool_choice: NotGivenOr[llm.ToolChoice] = NOT_GIVEN,
        extra_kwargs: NotGivenOr[dict[str, Any]] = NOT_GIVEN,
    ) -> llm.LLMStream:
        return SinachiBackendLLMStream(
            self,
            chat_ctx=chat_ctx,
            tools=list(tools or []),
            conn_options=conn_options,
            api_base=self._api_base,
            service_secret=self._service_secret,
            room_name=self._room_name,
            room_context=self._room_context_resolver(),
            user_message=_latest_user_message(chat_ctx),
        )


class SinachiBackendLLMStream(llm.LLMStream):
    def __init__(
        self,
        parent: SinachiBackendLLM,
        *,
        chat_ctx: llm.ChatContext,
        tools: list[llm.Tool],
        conn_options: APIConnectOptions,
        api_base: str,
        service_secret: str,
        room_name: str,
        room_context: RoomSessionContext,
        user_message: str,
    ) -> None:
        super().__init__(parent, chat_ctx=chat_ctx, tools=tools, conn_options=conn_options)
        self._api_base = api_base
        self._service_secret = service_secret
        self._room_name = room_name
        self._room_context = room_context
        self._user_message = user_message

    async def _run(self) -> None:
        started = time.perf_counter()
        spoken = (
            await self._fetch_spoken_response()
            if self._user_message
            else "I did not catch that. Please try again."
        )
        elapsed_ms = (time.perf_counter() - started) * 1000
        logger.info(
            "Sinachi voice response room=%s elapsed_ms=%.1f chars=%d",
            self._room_name,
            elapsed_ms,
            len(spoken),
        )
        self._event_ch.send_nowait(
            llm.ChatChunk(
                id=f"sinachi-{uuid.uuid4().hex[:8]}",
                delta=llm.ChoiceDelta(content=spoken, role="assistant"),
            )
        )

    async def _fetch_spoken_response(self) -> str:
        headers = {"Content-Type": "application/json"}
        if self._service_secret:
            headers["Authorization"] = f"Bearer {self._service_secret}"

        payload: dict[str, Any] = {
            "roomName": self._room_name,
            "transcript": self._user_message,
            "isFinal": True,
            "sttEventId": f"{self._room_name}:{uuid.uuid4().hex}",
            "metadata": {
                "cameraEnabled": self._room_context.camera_enabled,
                "inputModality": "voice_video",
            },
        }
        if self._room_context.user_id:
            payload["userId"] = self._room_context.user_id
        if self._room_context.conversation_id:
            payload["conversationId"] = self._room_context.conversation_id
        if self._room_context.session_id:
            payload["sessionId"] = self._room_context.session_id

        timeout = httpx.Timeout(_env_float("SINACHI_TRANSCRIPT_TIMEOUT_SECONDS", 120.0))
        try:
            async with httpx.AsyncClient(timeout=timeout) as client:
                response = await client.post(
                    f"{self._api_base}/api/agent/livekit/transcript",
                    headers=headers,
                    json=payload,
                )
                response.raise_for_status()
                data = response.json()
        except httpx.HTTPError as exc:
            logger.error("Sinachi transcript request failed: %s", exc)
            return "Sorry, I could not reach Sinachi right now. Please try again."

        spoken = str(data.get("ttsText") or data.get("response") or "").strip()
        return spoken or "Sorry, Sinachi did not return a spoken response."


class SinachiVoiceVideoAgent(Agent):
    def __init__(self) -> None:
        super().__init__(
            instructions=(
                "You are Sinachi AI's voice and video interface. Keep spoken replies "
                "short, medically cautious, and grounded in the Sinachi backend. "
                "You can discuss appointments, care meetings, medical records, "
                "symptoms, conditions, nutrition, medications, and visit preparation. "
                "Never diagnose, prescribe, or change medication instructions."
            ),
        )

    async def on_enter(self) -> None:
        logger.info("Sinachi voice agent entered room; sending greeting")
        handle = self.session.say(
            "Hi, I am Sinachi AI. How can I help with your care today?",
            allow_interruptions=True,
        )
        await handle.wait_for_playout()
        logger.info("Sinachi greeting playout finished")


server = AgentServer()


def prewarm(proc: JobProcess) -> None:
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session(agent_name=os.getenv("LIVEKIT_AGENT_NAME", "sinachi-medical-agent"))
async def entrypoint(ctx: JobContext) -> None:
    ctx.log_context_fields = {"room": ctx.room.name}
    try:
        await ctx.connect()
    except Exception as exc:
        _log_room_connect_failure(exc)
        raise

    inference_http_session = _build_inference_http_session()
    logger.info("starting Sinachi AgentSession room=%s backend=%s", ctx.room.name, _resolve_backend_base())
    session = AgentSession(
        stt=_build_stt(inference_http_session),
        llm=SinachiBackendLLM(
            api_base=_resolve_backend_base(),
            service_secret=os.getenv("LIVEKIT_WEBHOOK_SECRET", ""),
            room_name=ctx.room.name,
            room_context_resolver=lambda: _resolve_room_context(ctx),
        ),
        tts=_build_tts(inference_http_session),
        vad=ctx.proc.userdata["vad"],
    )
    await session.start(
        agent=SinachiVoiceVideoAgent(),
        room=ctx.room,
        room_options=_room_options(),
    )


def _room_options() -> room_io.RoomOptions:
    return room_io.RoomOptions(
        audio_input=room_io.AudioInputOptions(
            **_supported_kwargs(
                room_io.AudioInputOptions,
                sample_rate=_env_int("LIVEKIT_AUDIO_SAMPLE_RATE", 48000),
                num_channels=_env_int("LIVEKIT_AUDIO_CHANNELS", 1),
                frame_size_ms=_env_int("LIVEKIT_AUDIO_FRAME_SIZE_MS", 20),
                auto_gain_control=_env_bool("LIVEKIT_AUDIO_AUTO_GAIN_CONTROL", True),
                pre_connect_audio=_env_bool("LIVEKIT_PRE_CONNECT_AUDIO", True),
            )
        ),
        audio_output=room_io.AudioOutputOptions(
            **_supported_kwargs(
                room_io.AudioOutputOptions,
                sample_rate=_env_int("LIVEKIT_AUDIO_SAMPLE_RATE", 48000),
                num_channels=_env_int("LIVEKIT_AUDIO_CHANNELS", 1),
            )
        ),
        video_input=_env_bool("LIVEKIT_ENABLE_VIDEO_INPUT", True),
    )


def _build_stt(http_session: aiohttp.ClientSession | None = None) -> Any:
    return inference.STT(
        os.getenv("LIVEKIT_STT_MODEL", "deepgram/nova-3"),
        **_supported_kwargs(
            inference.STT,
            language=os.getenv("LIVEKIT_STT_LANGUAGE", "en"),
            http_session=http_session,
        ),
    )


def _build_tts(http_session: aiohttp.ClientSession | None = None) -> Any:
    model = os.getenv("LIVEKIT_TTS_MODEL", "cartesia/sonic-3")
    voice = os.getenv("LIVEKIT_TTS_VOICE")
    kwargs = _supported_kwargs(inference.TTS, http_session=http_session)
    return inference.TTS(model, voice=voice, **kwargs) if voice else inference.TTS(model, **kwargs)


if __name__ == "__main__":
    cli.run_app(server)

#!/usr/bin/env python3
"""Sinachi LiveKit voice/video worker.

Run this beside the FastAPI service when LIVEKIT_* credentials are configured.
LiveKit provides room media, STT, TTS, interruptions, and optional camera input;
the Sinachi backend remains the source of clinical reasoning and persistence.
"""

from __future__ import annotations

import logging
import os
import sys
import time
import uuid
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Any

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
            turn_handling={
                "interruption": {
                    "enabled": True,
                    "mode": "vad",
                    "min_duration": _env_float("LIVEKIT_MIN_INTERRUPTION_DURATION", 0.45),
                    "min_words": _env_int("LIVEKIT_MIN_INTERRUPTION_WORDS", 1),
                    "resume_false_interruption": False,
                    "false_interruption_timeout": None,
                },
                "endpointing": {
                    "min_delay": _env_float("LIVEKIT_MIN_ENDPOINTING_DELAY", 0.5),
                    "max_delay": _env_float("LIVEKIT_MAX_ENDPOINTING_DELAY", 1.8),
                },
            },
        )

    async def on_enter(self) -> None:
        self.session.say(
            "Hi, I am Sinachi AI. How can I help with your care today?",
            allow_interruptions=True,
        )


server = AgentServer()


def prewarm(proc: JobProcess) -> None:
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session(agent_name=os.getenv("LIVEKIT_AGENT_NAME", "sinachi-medical-agent"))
async def entrypoint(ctx: JobContext) -> None:
    ctx.log_context_fields = {"room": ctx.room.name}
    await ctx.connect()

    session = AgentSession(
        stt=_build_stt(),
        llm=SinachiBackendLLM(
            api_base=os.getenv("SINACHI_AI_AGENT_BASE", "http://127.0.0.1:8010"),
            service_secret=os.getenv("LIVEKIT_WEBHOOK_SECRET", ""),
            room_name=ctx.room.name,
            room_context_resolver=lambda: _resolve_room_context(ctx),
        ),
        tts=_build_tts(),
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
            sample_rate=_env_int("LIVEKIT_AUDIO_SAMPLE_RATE", 48000),
            num_channels=_env_int("LIVEKIT_AUDIO_CHANNELS", 1),
            frame_size_ms=_env_int("LIVEKIT_AUDIO_FRAME_SIZE_MS", 20),
            auto_gain_control=_env_bool("LIVEKIT_AUDIO_AUTO_GAIN_CONTROL", True),
            pre_connect_audio=_env_bool("LIVEKIT_PRE_CONNECT_AUDIO", True),
        ),
        audio_output=room_io.AudioOutputOptions(
            sample_rate=_env_int("LIVEKIT_AUDIO_SAMPLE_RATE", 48000),
            num_channels=_env_int("LIVEKIT_AUDIO_CHANNELS", 1),
        ),
        video_input=_env_bool("LIVEKIT_ENABLE_VIDEO_INPUT", True),
    )


def _build_stt() -> Any:
    return inference.STT(
        os.getenv("LIVEKIT_STT_MODEL", "deepgram/nova-3"),
        language=os.getenv("LIVEKIT_STT_LANGUAGE", "en"),
    )


def _build_tts() -> Any:
    model = os.getenv("LIVEKIT_TTS_MODEL", "cartesia/sonic-3")
    voice = os.getenv("LIVEKIT_TTS_VOICE")
    return inference.TTS(model, voice=voice) if voice else inference.TTS(model)


if __name__ == "__main__":
    cli.run_app(server)

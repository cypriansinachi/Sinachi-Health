from __future__ import annotations

import asyncio
import json
import re
from dataclasses import dataclass
from datetime import timedelta
from typing import Any
from urllib.parse import urlencode
from uuid import uuid4

from app.core.config import Settings, get_settings

try:  # LiveKit is optional in local development until credentials are configured.
    from livekit import api as livekit_api
except Exception:  # pragma: no cover - exercised only when optional package is absent.
    livekit_api = None  # type: ignore[assignment]


ROOM_NAME_RE = re.compile(r"[^a-zA-Z0-9_-]+")
MAX_ROOM_NAME_LENGTH = 128


class LiveKitNotConfiguredError(RuntimeError):
    """Raised when LiveKit credentials or SDK support are unavailable."""


@dataclass(frozen=True)
class LiveKitSessionToken:
    token: str
    url: str
    room_name: str
    session_id: str
    conversation_id: str
    participant_identity: str
    agent_name: str
    mode: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "enabled": True,
            "token": self.token,
            "url": self.url,
            "roomName": self.room_name,
            "sessionId": self.session_id,
            "conversationId": self.conversation_id,
            "participantIdentity": self.participant_identity,
            "agentName": self.agent_name,
            "mode": self.mode,
            "joinUrl": build_livekit_meet_url(self.url, self.token),
        }


def normalize_room_name(value: str) -> str:
    cleaned = ROOM_NAME_RE.sub("-", value.strip()).strip("-_")
    if not cleaned:
        raise ValueError("room_name must contain alphanumeric characters")
    return cleaned[:MAX_ROOM_NAME_LENGTH]


def allocate_room_name(*, user_id: str, mode: str) -> str:
    return normalize_room_name(f"sinachi-{mode}-{user_id}-{uuid4().hex[:10]}")


def build_livekit_meet_url(livekit_url: str, token: str) -> str:
    return "https://meet.livekit.io/custom/?" + urlencode(
        {"liveKitUrl": livekit_url, "token": token}
    )


class LiveKitTokenService:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()

    def is_available(self) -> bool:
        return self.settings.is_livekit_configured() and livekit_api is not None

    def create_session_token(
        self,
        *,
        user_id: str,
        conversation_id: str | None = None,
        room_name: str | None = None,
        mode: str = "video",
        metadata: dict[str, Any] | None = None,
    ) -> LiveKitSessionToken:
        if not self.settings.is_livekit_configured():
            raise LiveKitNotConfiguredError(
                "LiveKit is not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY, "
                "and LIVEKIT_API_SECRET (or AI_AGENT_* equivalents)."
            )
        if livekit_api is None:
            raise LiveKitNotConfiguredError(
                "The livekit-api package is not installed for services/ai-agent."
            )

        clean_mode = "voice" if mode == "voice" else "video"
        resolved_room = (
            normalize_room_name(room_name)
            if room_name
            else allocate_room_name(user_id=user_id, mode=clean_mode)
        )
        session_id = f"lk_{uuid4().hex[:12]}"
        resolved_conversation_id = conversation_id or f"conv_{uuid4().hex[:10]}"
        participant_identity = f"user-{user_id}"
        grants = livekit_api.VideoGrants(
            room_join=True,
            room=resolved_room,
            can_publish=True,
            can_subscribe=True,
            can_publish_data=True,
        )
        attributes = {
            "user_id": user_id,
            "conversation_id": resolved_conversation_id,
            "session_id": session_id,
            "sinachi_mode": clean_mode,
            **{str(key): str(value) for key, value in (metadata or {}).items()},
        }
        builder = (
            livekit_api.AccessToken(
                str(self.settings.livekit_api_key).strip(),
                str(self.settings.livekit_api_secret).strip(),
            )
            .with_identity(participant_identity)
            .with_name("Sinachi Patient")
            .with_grants(grants)
            .with_ttl(timedelta(seconds=self.settings.livekit_token_ttl_seconds))
        )
        builder = _with_attributes(builder, attributes)
        builder = _with_agent_dispatch(
            builder,
            room_name=resolved_room,
            agent_name=self.settings.livekit_agent_name,
        )
        _dispatch_agent(
            self.settings,
            room_name=resolved_room,
            agent_name=self.settings.livekit_agent_name,
        )
        return LiveKitSessionToken(
            token=builder.to_jwt(),
            url=str(self.settings.livekit_url).strip(),
            room_name=resolved_room,
            session_id=session_id,
            conversation_id=resolved_conversation_id,
            participant_identity=participant_identity,
            agent_name=self.settings.livekit_agent_name,
            mode=clean_mode,
        )


def _with_attributes(builder: Any, attributes: dict[str, str]) -> Any:
    if hasattr(builder, "with_attributes"):
        return builder.with_attributes(attributes)
    if hasattr(builder, "with_metadata"):
        return builder.with_metadata(json.dumps(attributes))
    return builder


def _with_agent_dispatch(builder: Any, *, room_name: str, agent_name: str) -> Any:
    if not hasattr(builder, "with_room_config"):
        return builder
    try:
        from livekit.protocol.agent_dispatch import RoomAgentDispatch
        from livekit.protocol.room import RoomConfiguration

        return builder.with_room_config(
            RoomConfiguration(
                name=room_name,
                agents=[RoomAgentDispatch(agent_name=agent_name)],
            )
        )
    except Exception:
        return builder


def _dispatch_agent(settings: Settings, *, room_name: str, agent_name: str) -> None:
    if livekit_api is None or not settings.is_livekit_configured():
        return

    async def dispatch_request() -> None:
        from livekit.protocol.agent_dispatch import CreateAgentDispatchRequest

        http_url = str(settings.livekit_url).replace("wss://", "https://").replace(
            "ws://",
            "http://",
        )
        client = livekit_api.LiveKitAPI(
            http_url,
            str(settings.livekit_api_key).strip(),
            str(settings.livekit_api_secret).strip(),
        )
        try:
            existing_dispatches = await client.agent_dispatch.list_dispatch(room_name)
            if any(
                item.agent_name == agent_name
                and not getattr(item.state, "deleted_at", None)
                for item in existing_dispatches
            ):
                return
            await client.agent_dispatch.create_dispatch(
                CreateAgentDispatchRequest(agent_name=agent_name, room=room_name)
            )
        finally:
            await client.aclose()

    try:
        asyncio.run(dispatch_request())
    except Exception:
        return

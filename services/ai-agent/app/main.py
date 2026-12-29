from __future__ import annotations

import json
from typing import Annotated, Any

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi import Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.core.auth import create_token, require_claims
from app.core.config import get_settings
from app.domains.clinical_agent import ClinicalAgent, title_from_message
from app.integrations.livekit.token_service import (
    LiveKitDispatchError,
    LiveKitNotConfiguredError,
    LiveKitTokenService,
)
from app.integrations.livekit.transcript import (
    extract_tts_text,
    transcript_to_message,
    verify_livekit_service_auth,
)
from app.platform import gateway
from app.platform.storage import JsonDataStore

settings = get_settings()
store = JsonDataStore(settings)
agent = ClinicalAgent(settings)
livekit_tokens = LiveKitTokenService(settings)

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Single FastAPI backend for Sinachi Health AI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins) or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def forward_gateway_session(request, call_next):
    """Expose the portal's gateway session (if any) to the data layer for this request."""
    token = request.headers.get(gateway.SESSION_HEADER)
    reset = gateway.gateway_token.set(token if token and token.count(".") == 2 else None)
    try:
        return await call_next(request)
    finally:
        gateway.gateway_token.reset(reset)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3)
    password: str = Field(min_length=4)


class AgentMessageRequest(BaseModel):
    message: str = Field(min_length=1)
    conversationId: str | None = None


class LiveKitSessionRequest(BaseModel):
    conversationId: str | None = None
    roomName: str | None = None
    mode: str = Field(default="video", pattern="^(voice|video)$")


class LiveKitTranscriptRequest(BaseModel):
    roomName: str = Field(min_length=1)
    transcript: str = Field(min_length=1)
    isFinal: bool = True
    userId: str | None = None
    conversationId: str | None = None
    sessionId: str | None = None
    sttEventId: str | None = None
    metadata: dict[str, Any] | None = None


def current_user(claims: Annotated[dict[str, Any], Depends(require_claims)]) -> dict[str, Any]:
    user = store.find_user_by_id(str(claims.get("sub", "")))
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return public_user(user)


def public_user(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "avatarLabel": user["avatarLabel"],
        "workspaces": user["workspaces"],
    }


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "sinachi-ai-agent",
        "backend": "fastapi",
        "storage": "json-file",
        "llm": {
            "provider": settings.effective_llm_provider(),
            "model": settings.effective_llm_model(),
            "configured": settings.is_llm_configured(),
        },
        "livekit": {
            "configured": settings.is_livekit_configured(),
            "available": livekit_tokens.is_available(),
            "agentName": settings.livekit_agent_name,
        },
        "dataPath": str(settings.data_path),
        "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
    }


@app.get("/api/agent/capabilities")
def agent_capabilities() -> dict[str, Any]:
    return {
        "capabilities": agent.capabilities,
        "llm": {
            "provider": settings.effective_llm_provider(),
            "model": settings.effective_llm_model(),
            "configured": settings.is_llm_configured(),
        },
        "livekit": {
            "configured": settings.is_livekit_configured(),
            "available": livekit_tokens.is_available(),
            "agentName": settings.livekit_agent_name,
        },
    }


@app.post("/api/auth/login")
def login(request: LoginRequest) -> dict[str, Any]:
    user = store.find_user_by_email(request.email)
    if not user or user["password"] != request.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    safe_user = public_user(user)
    token = create_token(
        {
            "sub": safe_user["id"],
            "email": safe_user["email"],
            "name": safe_user["name"],
            "workspaces": safe_user["workspaces"],
        },
        settings,
    )
    return {"token": token, "user": safe_user}


@app.get("/api/auth/me")
def me(user: Annotated[dict[str, Any], Depends(current_user)]) -> dict[str, Any]:
    return user


@app.get("/api/agent/context")
def agent_context(user: Annotated[dict[str, Any], Depends(current_user)]) -> dict[str, Any]:
    return store.patient_context_for_user(user["id"])


@app.get("/api/agent/conversations")
def conversations(user: Annotated[dict[str, Any], Depends(current_user)]) -> list[dict[str, Any]]:
    return store.list_conversations(user["id"])


@app.post("/api/agent/message")
def agent_message(
    request: AgentMessageRequest,
    user: Annotated[dict[str, Any], Depends(current_user)],
) -> dict[str, Any]:
    context = store.patient_context_for_user(user["id"])
    history = store.conversation_messages(
        user_id=user["id"],
        conversation_id=request.conversationId,
    )
    turn = agent.create_turn(
        request.message,
        context,
        history=history,
        store=store,
        user_id=user["id"],
    )
    conversation = store.append_turn(
        user_id=user["id"],
        conversation_id=request.conversationId,
        user_message=turn.user_message,
        assistant_message=turn.assistant_message,
        title=title_from_message(request.message),
    )
    updated_context = store.patient_context_for_user(user["id"])
    return {
        "conversationId": conversation["id"],
        "userMessage": turn.user_message,
        "assistantMessage": turn.assistant_message,
        "suggestions": turn.suggestions,
        "toolResults": turn.tool_results,
        "diagnostics": turn.diagnostics,
        "contextSummary": {
            "patientName": updated_context["patient"]["name"],
            "latestAppointment": _safe_first(updated_context["appointments"], "summary"),
            "topInsight": _safe_first(updated_context["insights"], "label"),
        },
    }


@app.post("/api/agent/message/stream")
def agent_message_stream(
    request: AgentMessageRequest,
    user: Annotated[dict[str, Any], Depends(current_user)],
) -> StreamingResponse:
    def events():
        context = store.patient_context_for_user(user["id"])
        history = store.conversation_messages(
            user_id=user["id"],
            conversation_id=request.conversationId,
        )
        prepared = agent.prepare_turn(
            request.message,
            context,
            history=history,
            store=store,
            user_id=user["id"],
        )
        yield _json_line(
            {
                "type": "start",
                "conversationId": request.conversationId,
                "userMessage": prepared.user_message,
            }
        )

        chunks: list[str] = []
        for chunk in agent.stream_synthesis(prepared):
            chunks.append(chunk)
            yield _json_line({"type": "delta", "content": chunk})

        content = "".join(chunks).strip()
        streamed_llm = bool(content)
        if not content:
            content = prepared.fallback_content
            for chunk in _fallback_chunks(content):
                yield _json_line({"type": "delta", "content": chunk})

        diagnostics = {
            "mode": "llm" if streamed_llm else "local-agent",
            "provider": settings.effective_llm_provider() if streamed_llm else "local",
            "model": settings.effective_llm_model() if streamed_llm else "context-fallback",
            "tools": [tool["name"] for tool in prepared.tool_results],
            "llmConfigured": agent.llm.is_configured(),
            "streamed": True,
        }
        assistant_message = agent.assistant_message(content, diagnostics, prepared.tool_results)
        conversation = store.append_turn(
            user_id=user["id"],
            conversation_id=request.conversationId,
            user_message=prepared.user_message,
            assistant_message=assistant_message,
            title=title_from_message(request.message),
        )
        updated_context = store.patient_context_for_user(user["id"])
        yield _json_line(
            {
                "type": "done",
                "conversationId": conversation["id"],
                "userMessage": prepared.user_message,
                "assistantMessage": assistant_message,
                "suggestions": prepared.suggestions,
                "toolResults": prepared.tool_results,
                "diagnostics": diagnostics,
                "contextSummary": {
                    "patientName": updated_context["patient"]["name"],
                    "latestAppointment": _safe_first(updated_context["appointments"], "summary"),
                    "topInsight": _safe_first(updated_context["insights"], "label"),
                },
            }
        )

    return StreamingResponse(events(), media_type="application/x-ndjson")


@app.post("/api/agent/livekit/token")
def create_livekit_token(
    request: LiveKitSessionRequest,
    user: Annotated[dict[str, Any], Depends(current_user)],
) -> dict[str, Any]:
    try:
        token = livekit_tokens.create_session_token(
            user_id=user["id"],
            conversation_id=request.conversationId,
            room_name=request.roomName,
            mode=request.mode,
            metadata={"patient_name": user["name"]},
        )
    except LiveKitNotConfiguredError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except LiveKitDispatchError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    session = store.upsert_livekit_session(
        {
            "roomName": token.room_name,
            "sessionId": token.session_id,
            "conversationId": token.conversation_id,
            "userId": user["id"],
            "mode": token.mode,
            "agentName": token.agent_name,
        }
    )
    return {**token.to_dict(), "session": session}


@app.delete("/api/agent/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: str,
    user: Annotated[dict[str, Any], Depends(current_user)],
) -> dict[str, Any]:
    deleted = store.delete_conversation(user_id=user["id"], conversation_id=conversation_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found",
        )
    return {"deleted": True, "conversationId": conversation_id}


@app.post("/api/agent/livekit/transcript")
def livekit_transcript(
    request: LiveKitTranscriptRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    verify_livekit_service_auth(authorization, settings=settings)
    if not request.isFinal:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only final transcripts are accepted.",
        )

    transcript = transcript_to_message(request.transcript)
    if not transcript:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transcript must not be empty.",
        )

    session = store.find_livekit_session(request.roomName)
    user_id = request.userId or (session or {}).get("userId")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="userId is required when the room is not known.",
        )

    context = store.patient_context_for_user(str(user_id))
    conversation_id = request.conversationId or (session or {}).get("conversationId")
    history = store.conversation_messages(
        user_id=str(user_id),
        conversation_id=conversation_id,
    )
    turn = agent.create_turn(
        transcript,
        context,
        history=history,
        store=store,
        user_id=str(user_id),
        input_modality="voice_video",
    )
    conversation = store.append_turn(
        user_id=str(user_id),
        conversation_id=conversation_id,
        user_message=turn.user_message,
        assistant_message=turn.assistant_message,
        title=title_from_message(transcript),
    )
    payload = {
        "conversationId": conversation["id"],
        "sessionId": request.sessionId or (session or {}).get("sessionId"),
        "roomName": request.roomName,
        "response": turn.assistant_message["content"],
        "content": turn.assistant_message["content"],
        "ttsText": extract_tts_text({"content": turn.assistant_message["content"]}),
        "toolResults": turn.tool_results,
        "diagnostics": {
            **turn.diagnostics,
            "sttEventId": request.sttEventId,
            "metadata": request.metadata or {},
        },
    }
    return payload


def _safe_first(records: list[dict[str, Any]], key: str) -> str | None:
    if not records:
        return None
    value = records[0].get(key)
    return str(value) if value is not None else None


def _json_line(payload: dict[str, Any]) -> str:
    return json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"


def _fallback_chunks(content: str) -> list[str]:
    words = content.split(" ")
    chunks: list[str] = []
    current = ""
    for word in words:
        next_value = f"{current} {word}".strip()
        if len(next_value) < 28:
            current = next_value
            continue
        if current:
            chunks.append(current + " ")
        current = word
    if current:
        chunks.append(current)
    return chunks

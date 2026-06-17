from __future__ import annotations

import json
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any
from uuid import uuid4

from fastapi import HTTPException, status

from app.core.config import BASE_DIR, Settings, get_settings


class JsonDataStore:
    """Small JSON-file repository used by the Sinachi AI service."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.path: Path = self.settings.data_path
        self.seed_path: Path = BASE_DIR / "data" / "dummy-database.json"
        self._lock = Lock()
        self._cache: dict[str, Any] | None = None

    def find_user_by_email(self, email: str) -> dict[str, Any] | None:
        db = self.read()
        return next(
            (user for user in db["users"] if user["email"].lower() == email.lower()),
            None,
        )

    def find_user_by_id(self, user_id: str) -> dict[str, Any] | None:
        db = self.read()
        return next((user for user in db["users"] if user["id"] == user_id), None)

    def patient_context_for_user(self, user_id: str) -> dict[str, Any]:
        db = self.read()
        patient = next(
            (record for record in db["patients"] if record["userId"] == user_id),
            None,
        )
        if not patient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient context not found for this user",
            )

        patient_id = patient["id"]
        return {
            "patient": patient,
            "appointments": _sort_appointments_for_timeline(
                [
                    record
                    for record in db["appointments"]
                    if record["patientId"] == patient_id
                ],
            ),
            "diagnoses": [
                record for record in db["diagnoses"] if record["patientId"] == patient_id
            ],
            "insights": [
                record for record in db["insights"] if record["patientId"] == patient_id
            ],
            "medications": [
                record for record in db.get("medications", []) if record["patientId"] == patient_id
            ],
            "nutrition": next(
                (
                    record
                    for record in db.get("nutritionProfiles", [])
                    if record["patientId"] == patient_id
                ),
                None,
            ),
            "providers": db.get("providers", []),
            "medicalRecords": [
                record
                for record in db.get("medicalRecords", [])
                if record["patientId"] == patient_id
            ],
            "ncdPrograms": [
                record
                for record in db.get("ncdPrograms", [])
                if not record.get("patientIds") or patient_id in record.get("patientIds", [])
            ],
            "supportGroups": db.get("supportGroups", []),
            "marketplaceProducts": db.get("marketplaceProducts", []),
            "marketplaceOrders": [
                record
                for record in db.get("marketplaceOrders", [])
                if record.get("userId") == user_id
            ],
            "notifications": _sort_notifications(
                [
                    record
                    for record in db.get("notifications", [])
                    if record.get("userId") == user_id
                ],
            ),
        }

    def list_conversations(self, user_id: str) -> list[dict[str, Any]]:
        db = self.read()
        conversations = [
            record for record in db["conversations"] if record["userId"] == user_id
        ]
        return sorted(conversations, key=lambda record: record["updatedAt"], reverse=True)

    def conversation_messages(
        self,
        *,
        user_id: str,
        conversation_id: str | None,
        limit: int = 12,
    ) -> list[dict[str, Any]]:
        if not conversation_id:
            return []
        db = self.read()
        conversation = next(
            (
                record
                for record in db["conversations"]
                if record["id"] == conversation_id and record["userId"] == user_id
            ),
            None,
        )
        if not conversation:
            return []
        return conversation.get("messages", [])[-limit:]

    def delete_conversation(self, *, user_id: str, conversation_id: str) -> bool:
        db = self.read()
        conversations = db["conversations"]
        remaining = [
            record
            for record in conversations
            if not (record["id"] == conversation_id and record["userId"] == user_id)
        ]
        if len(remaining) == len(conversations):
            return False
        db["conversations"] = remaining
        self.write(db)
        return True

    def create_appointment_request(
        self,
        *,
        user_id: str,
        specialist: str,
        department: str,
        date: str,
        summary: str,
    ) -> dict[str, Any]:
        db = self.read()
        patient = next(
            (record for record in db["patients"] if record["userId"] == user_id),
            None,
        )
        if not patient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Patient context not found for this user",
            )

        appointment = {
            "id": f"appt_{uuid4().hex[:10]}",
            "patientId": patient["id"],
            "specialist": specialist,
            "department": department,
            "date": date,
            "status": "Requested by Sinachi AI",
            "summary": summary,
            "source": "sinachi-ai-agent",
            "createdAt": datetime.now(timezone.utc).isoformat(),
        }
        db["appointments"].append(appointment)
        self.write(db)
        return deepcopy(appointment)

    def upsert_livekit_session(self, session: dict[str, Any]) -> dict[str, Any]:
        db = self.read()
        sessions = db.setdefault("livekitSessions", [])
        existing = next(
            (record for record in sessions if record["roomName"] == session["roomName"]),
            None,
        )
        now = datetime.now(timezone.utc).isoformat()
        if existing:
            existing.update(session)
            existing["updatedAt"] = now
            result = existing
        else:
            result = {
                **session,
                "createdAt": now,
                "updatedAt": now,
            }
            sessions.append(result)
        self.write(db)
        return deepcopy(result)

    def find_livekit_session(self, room_name: str) -> dict[str, Any] | None:
        db = self.read()
        session = next(
            (
                record
                for record in db.get("livekitSessions", [])
                if record.get("roomName") == room_name
            ),
            None,
        )
        return deepcopy(session) if session else None

    def append_turn(
        self,
        *,
        user_id: str,
        conversation_id: str | None,
        user_message: dict[str, Any],
        assistant_message: dict[str, Any],
        title: str,
    ) -> dict[str, Any]:
        from datetime import datetime, timezone
        from uuid import uuid4

        db = self.read()
        now = datetime.now(timezone.utc).isoformat()
        conversation = next(
            (
                record
                for record in db["conversations"]
                if record["id"] == conversation_id and record["userId"] == user_id
            ),
            None,
        )
        if conversation is None:
            conversation = {
                "id": conversation_id or f"conv_{uuid4().hex[:10]}",
                "userId": user_id,
                "title": title,
                "createdAt": now,
                "updatedAt": now,
                "messages": [],
            }
            db["conversations"].append(conversation)

        conversation["messages"].extend([user_message, assistant_message])
        conversation["updatedAt"] = now
        conversation["title"] = conversation.get("title") or title
        self.write(db)
        return deepcopy(conversation)

    def read(self) -> dict[str, Any]:
        with self._lock:
            if self._cache is None:
                self._ensure_data_file()
                self._cache = json.loads(self.path.read_text(encoding="utf-8"))
                self._ensure_defaults(self._cache)
            return deepcopy(self._cache)

    def write(self, data: dict[str, Any]) -> None:
        with self._lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            self.path.write_text(json.dumps(data, indent=2), encoding="utf-8")
            self._cache = deepcopy(data)

    def _ensure_data_file(self) -> None:
        if self.path.exists():
            return
        if not self.seed_path.exists():
            return
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(self.seed_path.read_text(encoding="utf-8"), encoding="utf-8")

    @staticmethod
    def _ensure_defaults(data: dict[str, Any]) -> None:
        data.setdefault("users", [])
        data.setdefault("patients", [])
        data.setdefault("appointments", [])
        data.setdefault("diagnoses", [])
        data.setdefault("insights", [])
        data.setdefault("medications", [])
        data.setdefault("nutritionProfiles", [])
        data.setdefault("providers", [])
        data.setdefault("medicalRecords", [])
        data.setdefault("ncdPrograms", [])
        data.setdefault("supportGroups", [])
        data.setdefault("marketplaceProducts", [])
        data.setdefault("marketplaceOrders", [])
        data.setdefault("notifications", [])
        data.setdefault("conversations", [])
        data.setdefault("livekitSessions", [])
        _sanitize_saved_conversations(data)


def _sort_appointments_for_timeline(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    now = datetime.now(timezone.utc)

    def sort_key(record: dict[str, Any]) -> tuple[int, float]:
        scheduled_at = _parse_appointment_datetime(record.get("date"))
        if scheduled_at is None:
            return (2, 0)
        if scheduled_at >= now:
            return (0, scheduled_at.timestamp())
        return (1, -scheduled_at.timestamp())

    return sorted(records, key=sort_key)


def _parse_appointment_datetime(value: Any) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def _sort_notifications(records: list[dict[str, Any]]) -> list[dict[str, Any]]:
    def sort_key(record: dict[str, Any]) -> float:
        created_at = _parse_appointment_datetime(record.get("createdAt"))
        if created_at is None:
            return 0
        return created_at.timestamp()

    return sorted(records, key=sort_key, reverse=True)


def _sanitize_saved_conversations(data: dict[str, Any]) -> None:
    for conversation in data.get("conversations", []):
        for message in conversation.get("messages", []):
            if message.get("role") != "assistant":
                continue
            content = message.get("content")
            if isinstance(content, str):
                message["content"] = _sanitize_saved_ai_content(content)


def _sanitize_saved_ai_content(content: str) -> str:
    replacements = {
        (
            "I am running in local context mode because a live LLM response is not "
            "available. Here is what I can safely summarize from your Sinachi record:"
        ): "Here is what I can safely summarize from your Sinachi care record:",
        "local context mode": "care guidance mode",
        "local record": "care record",
        "local records": "care records",
        "dummy database": "care record",
        "JSON database": "care record",
        "JSON file": "care record",
    }
    sanitized = content
    for source, target in replacements.items():
        sanitized = sanitized.replace(source, target)
    return sanitized

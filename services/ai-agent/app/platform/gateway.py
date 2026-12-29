"""Read and write appointments through the Sinachi API gateway (services/api-gateway).

The web app forwards the signed-in user's gateway JWT in the `X-Sinachi-Session` header.
When it is present, the AI sees the same appointments as the portal, and bookings it makes
appear on the portal board. Any failure returns None so callers fall back to local data.
"""

from __future__ import annotations

import json
from contextvars import ContextVar
from datetime import datetime, timezone
from typing import Any
from urllib import error, request
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.core.config import get_settings

SESSION_HEADER = "x-sinachi-session"
gateway_token: ContextVar[str | None] = ContextVar("gateway_token", default=None)

_STATUS = {
    "requested": "Requested",
    "upcoming": "Confirmed",
    "in_progress": "In progress",
    "completed": "Completed",
    "cancelled": "Cancelled",
}


def _call(method: str, path: str, token: str, body: dict[str, Any] | None = None) -> Any | None:
    settings = get_settings()
    data = json.dumps(body).encode() if body is not None else None
    req = request.Request(
        f"{settings.api_gateway_url.rstrip('/')}{path}",
        data=data,
        method=method,
        headers={"authorization": f"Bearer {token}", "content-type": "application/json"},
    )
    try:
        with request.urlopen(req, timeout=4) as res:  # noqa: S310 - URL comes from settings
            return json.loads(res.read() or b"null")
    except (error.URLError, TimeoutError, ValueError, OSError):
        return None


def _zone(name: str) -> ZoneInfo | timezone:
    try:
        return ZoneInfo(name)
    except ZoneInfoNotFoundError:
        return timezone.utc


def _to_ai_appointment(record: dict[str, Any], patient_id: str) -> dict[str, Any]:
    tz = _zone(get_settings().timezone)
    hour, minute = (int(p) for p in str(record.get("time") or "09:00").split(":")[:2])
    year, month, day = (int(p) for p in str(record["date"]).split("-"))
    scheduled = datetime(year, month, day, hour, minute, tzinfo=tz).astimezone(timezone.utc)
    counterpart = record.get("counterpart") or {}
    return {
        "id": record["id"],
        "patientId": patient_id,
        "title": record.get("title"),
        "specialist": counterpart.get("name"),
        "department": counterpart.get("subtitle"),
        "date": scheduled.isoformat().replace("+00:00", "Z"),
        "time": record.get("time"),
        "durationMins": record.get("durationMinutes"),
        "mode": "video" if record.get("mode") == "video" else "in-person",
        "location": record.get("location"),
        "status": _STATUS.get(str(record.get("status")), str(record.get("status") or "Scheduled")),
        "summary": record.get("description"),
        "prep": record.get("prepNote"),
        "source": "api-gateway",
    }


def patient_appointments(patient_id: str) -> list[dict[str, Any]] | None:
    """The signed-in patient's appointments, cancelled ones left out; None when unavailable."""
    token = gateway_token.get()
    if not token:
        return None
    rows = _call("GET", "/appointments?mode=patient", token)
    if not isinstance(rows, list):
        return None
    return [_to_ai_appointment(r, patient_id) for r in rows if r.get("status") != "cancelled"]


def request_appointment(
    *, patient_id: str, specialist: str, department: str, when: datetime, summary: str
) -> dict[str, Any] | None:
    token = gateway_token.get()
    if not token:
        return None
    local = when.astimezone(_zone(get_settings().timezone))
    created = _call(
        "POST",
        "/appointments?mode=patient",
        token,
        {
            "title": f"{department} consultation" if department else "Consultation",
            "description": summary,
            "mode": "in_person",
            "date": local.strftime("%Y-%m-%d"),
            "time": local.strftime("%H:%M"),
            "durationMinutes": 30,
            "counterpart": {"name": specialist, "subtitle": department},
            "careSetting": "Clinic",
        },
    )
    if not isinstance(created, dict) or "id" not in created:
        return None
    record = _to_ai_appointment(created, patient_id)
    return {**record, "status": "Requested by Sinachi AI"}

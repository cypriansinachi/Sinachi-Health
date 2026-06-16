from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import datetime, time, timedelta, timezone
from typing import Any, Iterator
from uuid import uuid4

from app.core.config import Settings, get_settings
from app.platform.llm import LLMClient


URGENT_TERMS = {
    "chest pain",
    "can't breathe",
    "cannot breathe",
    "shortness of breath",
    "severe headache",
    "stroke",
    "fainting",
    "confusion",
    "suicidal",
    "bleeding heavily",
    "seizure",
    "one-sided weakness",
}

APPOINTMENT_TERMS = {"appointment", "meeting", "schedule", "book", "visit", "consult"}
CONDITION_TERMS = {
    "condition",
    "diagnosis",
    "diagnoses",
    "symptom",
    "pain",
    "fatigue",
    "tired",
    "fever",
    "mri",
    "result",
    "risk",
    "brain",
    "knee",
}
FOOD_TERMS = {"food", "meal", "diet", "nutrition", "eat", "breakfast", "lunch", "dinner"}
MEDICATION_TERMS = {"medication", "medicine", "drug", "dose", "dosage", "prescription", "pill"}

DATE_RE = re.compile(r"\b(20\d{2}-\d{2}-\d{2})(?:[ T](\d{1,2})(?::(\d{2}))?)?\b")
TIME_RE = re.compile(r"\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b", re.I)


@dataclass(frozen=True)
class AgentTurn:
    user_message: dict[str, Any]
    assistant_message: dict[str, Any]
    suggestions: list[str]
    tool_results: list[dict[str, Any]]
    diagnostics: dict[str, Any]


@dataclass(frozen=True)
class PreparedAgentTurn:
    user_message: dict[str, Any]
    tool_results: list[dict[str, Any]]
    synthesis_context: dict[str, Any]
    llm_messages: list[dict[str, str]]
    fallback_content: str
    suggestions: list[str]


class ClinicalAgent:
    """Tool-using Sinachi medical concierge with optional LLM synthesis."""

    capabilities = [
        "appointments_and_care_meetings",
        "medical_record_explanation",
        "condition_and_symptom_guidance",
        "food_and_nutrition_guidance",
        "medication_safety_questions",
        "visit_preparation",
        "livekit_voice_video_sessions",
    ]

    def __init__(
        self,
        settings: Settings | None = None,
        llm_client: LLMClient | None = None,
    ) -> None:
        self.settings = settings or get_settings()
        self.llm = llm_client or LLMClient(self.settings)

    def create_turn(
        self,
        message: str,
        context: dict[str, Any],
        *,
        history: list[dict[str, Any]] | None = None,
        store: Any | None = None,
        user_id: str | None = None,
        input_modality: str = "text",
    ) -> AgentTurn:
        prepared = self.prepare_turn(
            message,
            context,
            history=history,
            store=store,
            user_id=user_id,
            input_modality=input_modality,
        )
        llm_result = self.llm.complete(
            system=self._system_prompt(),
            messages=prepared.llm_messages,
            response_context=prepared.synthesis_context,
        )

        content = llm_result.content if llm_result else prepared.fallback_content
        diagnostics = {
            "mode": "llm" if llm_result else "local-agent",
            "provider": llm_result.provider if llm_result else "local",
            "model": llm_result.model if llm_result else "context-fallback",
            "tools": [tool["name"] for tool in prepared.tool_results],
            "llmConfigured": self.llm.is_configured(),
        }
        assistant_message = self.assistant_message(content, diagnostics)
        return AgentTurn(
            user_message=prepared.user_message,
            assistant_message=assistant_message,
            suggestions=prepared.suggestions,
            tool_results=prepared.tool_results,
            diagnostics=diagnostics,
        )

    def prepare_turn(
        self,
        message: str,
        context: dict[str, Any],
        *,
        history: list[dict[str, Any]] | None = None,
        store: Any | None = None,
        user_id: str | None = None,
        input_modality: str = "text",
    ) -> PreparedAgentTurn:
        user_message = {
            "id": f"msg_{uuid4().hex[:10]}",
            "role": "user",
            "content": message,
            "createdAt": _now(),
        }
        tool_results = self._run_tools(message, context, store=store, user_id=user_id)
        synthesis_context = {
            "patient": _public_patient_context(context),
            "tools": tool_results,
            "capabilities": self.capabilities,
            "input_modality": input_modality,
            "medical_safety_policy": {
                "not_a_doctor": True,
                "no_diagnosis_or_dosage_changes": True,
                "urgent_red_flags_escalate": True,
            },
        }
        return PreparedAgentTurn(
            user_message=user_message,
            tool_results=tool_results,
            synthesis_context=synthesis_context,
            llm_messages=self._llm_messages(message, history or []),
            fallback_content=self._fallback_response(tool_results, context),
            suggestions=self._suggestions(message, tool_results),
        )

    def stream_synthesis(self, prepared: PreparedAgentTurn) -> Iterator[str]:
        yield from self.llm.stream_complete(
            system=self._system_prompt(),
            messages=prepared.llm_messages,
            response_context=prepared.synthesis_context,
        )

    @staticmethod
    def assistant_message(content: str, diagnostics: dict[str, Any]) -> dict[str, Any]:
        return {
            "id": f"msg_{uuid4().hex[:10]}",
            "role": "assistant",
            "content": content,
            "createdAt": _now(),
            "metadata": diagnostics,
        }

    def _run_tools(
        self,
        message: str,
        context: dict[str, Any],
        *,
        store: Any | None,
        user_id: str | None,
    ) -> list[dict[str, Any]]:
        return [
            self._patient_summary_tool(context),
            self._appointments_tool(message, context, store=store, user_id=user_id),
            self._clinical_summary_tool(context),
            self._nutrition_tool(context),
            self._medication_tool(context),
            self._care_navigation_tool(context),
        ]

    def _patient_summary_tool(self, context: dict[str, Any]) -> dict[str, Any]:
        patient = context["patient"]
        return {
            "name": "patient_summary",
            "summary": (
                f"{patient['name']} is a {patient['age']}-year-old {patient['sex']} "
                f"patient with {len(context['appointments'])} appointment(s), "
                f"{len(context['diagnoses'])} diagnostic note(s), and "
                f"{len(context['insights'])} active insight(s) in Sinachi."
            ),
            "data": {
                "name": patient["name"],
                "age": patient["age"],
                "sex": patient["sex"],
                "bloodType": patient["bloodType"],
                "careTeam": patient.get("careTeam", []),
            },
        }

    def _appointments_tool(
        self,
        message: str,
        context: dict[str, Any],
        *,
        store: Any | None,
        user_id: str | None,
    ) -> dict[str, Any]:
        appointments = context["appointments"]
        next_appointment = appointments[0] if appointments else None
        data = {
            "nextAppointment": next_appointment,
            "appointments": appointments,
            "requestedAppointment": None,
        }
        if next_appointment:
            summary = (
                f"Next appointment is {next_appointment['department']} with "
                f"{next_appointment['specialist']} on {next_appointment['date']}."
            )
        else:
            summary = "No appointments are currently stored for this patient."
        return {"name": "appointments", "summary": summary, "data": data}

    def _clinical_summary_tool(self, context: dict[str, Any]) -> dict[str, Any]:
        diagnoses = context["diagnoses"]
        insights = context["insights"]
        return {
            "name": "clinical_summary",
            "summary": (
                "Retrieved diagnostic notes and AI insights. Explain trends carefully, "
                "avoid diagnosing, and recommend clinician follow-up for uncertainty."
            ),
            "data": {
                "diagnoses": diagnoses,
                "insights": insights,
            },
        }

    def _nutrition_tool(self, context: dict[str, Any]) -> dict[str, Any]:
        nutrition = context.get("nutrition") or {}
        return {
            "name": "nutrition_guidance",
            "summary": (
                "Use the nutrition profile to suggest practical meals and hydration. "
                "Avoid disease-specific diet prescriptions unless a clinician has set them."
            ),
            "data": {
                "profile": nutrition,
                "safeDefaults": [
                    "prioritize hydration through the day",
                    "pair carbohydrates with protein or fiber for steadier energy",
                    "reduce late caffeine if fatigue or sleep disruption is present",
                    "seek dietitian guidance for diabetes, kidney disease, pregnancy, or allergies",
                ],
            },
        }

    def _medication_tool(self, context: dict[str, Any]) -> dict[str, Any]:
        return {
            "name": "medication_safety",
            "summary": (
                "Medication questions require clinician/pharmacist confirmation. "
                "Do not change dose, stop, combine, or start medication from AI advice alone."
            ),
            "data": {"medications": context.get("medications", [])},
        }

    def _urgent_safety_tool(self, message: str) -> dict[str, Any]:
        matched = [term for term in URGENT_TERMS if term in message.lower()]
        return {
            "name": "urgent_safety",
            "summary": (
                "Potential urgent red flag detected. Advise immediate emergency care "
                "or local emergency number instead of routine AI guidance."
            ),
            "data": {"matchedTerms": matched},
        }

    def _care_navigation_tool(self, context: dict[str, Any]) -> dict[str, Any]:
        return {
            "name": "care_navigation",
            "summary": (
                "General medical concierge mode. Offer concrete options across records, "
                "appointments, conditions, symptoms, medications, nutrition, and visit prep."
            ),
            "data": {
                "availableTopics": [
                    "appointments",
                    "care meetings",
                    "diagnostic results",
                    "medical conditions",
                    "symptoms",
                    "food and nutrition",
                    "medications",
                    "questions for doctors",
                ],
                "careTeam": context["patient"].get("careTeam", []),
            },
        }

    def _maybe_create_appointment_request(
        self,
        message: str,
        context: dict[str, Any],
        *,
        store: Any | None,
        user_id: str | None,
    ) -> dict[str, Any] | None:
        normalized = message.lower()
        booking_intent = any(term in normalized for term in {"schedule", "book", "set up"})
        if not booking_intent:
            return None
        if store is None or not user_id:
            return {
                "status": "needs_runtime",
                "summary": "Appointment requests need an authenticated Sinachi runtime.",
            }

        requested_at = _extract_requested_datetime(message)
        if requested_at is None:
            return {
                "status": "needs_details",
                "summary": (
                    "I can request an appointment, but I need a date or time window. "
                    "Try: schedule neurology on 2026-06-21 at 10am."
                ),
            }

        department = _infer_department(message)
        specialist = _infer_specialist(message, context, department)
        return store.create_appointment_request(
            user_id=user_id,
            specialist=specialist,
            department=department,
            date=requested_at.isoformat().replace("+00:00", "Z"),
            summary=f"AI-requested care meeting: {' '.join(message.split())[:180]}",
        )

    def _fallback_response(
        self,
        tool_results: list[dict[str, Any]],
        context: dict[str, Any],
    ) -> str:
        patient = context["patient"]
        lines = [
            (
                f"{patient['name']}, I am running in local context mode because a live "
                "LLM response is not available. Here is what I can safely summarize from "
                "your Sinachi record:"
            )
        ]
        for tool in tool_results:
            if tool["name"] == "patient_summary":
                continue
            lines.append(f"- {tool['summary']}")
        lines.append(
            "I can explain records and prepare questions, but I cannot diagnose you or "
            "change medication. For new, severe, or worsening symptoms, contact a clinician."
        )
        return "\n".join(lines)

    def _suggestions(self, message: str, tool_results: list[dict[str, Any]]) -> list[str]:
        return [
            "Summarize my care record",
            "Help me prepare questions for my next visit",
            "Start a voice/video care session",
        ]

    @staticmethod
    def _llm_messages(message: str, history: list[dict[str, Any]]) -> list[dict[str, str]]:
        llm_messages: list[dict[str, str]] = []
        for item in history[-8:]:
            role = item.get("role")
            content = str(item.get("content") or "").strip()
            if role in {"user", "assistant"} and content:
                llm_messages.append({"role": role, "content": content})
        llm_messages.append({"role": "user", "content": message})
        return llm_messages

    @staticmethod
    def _system_prompt() -> str:
        return (
            "You are Sinachi AI, a clinical concierge for a healthcare portal. "
            "Use the supplied tool/context payload as the source of truth. You can help "
            "with appointments, meetings, medical-record explanations, symptoms, medical "
            "conditions, food and nutrition, medication safety questions, and visit prep. "
            "Be warm, concise, practical, and medically cautious. Do not diagnose, do not "
            "prescribe, and do not recommend medication dosage changes. For urgent red "
            "flags, tell the user to seek emergency care immediately. If details are "
            "missing, ask a targeted follow-up question. Do not reveal raw JSON."
        )


def _public_patient_context(context: dict[str, Any]) -> dict[str, Any]:
    patient = context["patient"]
    return {
        "patient": {
            "name": patient["name"],
            "age": patient["age"],
            "sex": patient["sex"],
            "bloodType": patient["bloodType"],
            "careTeam": patient.get("careTeam", []),
        },
        "appointmentCount": len(context["appointments"]),
        "diagnosisCount": len(context["diagnoses"]),
        "insightCount": len(context["insights"]),
        "medicationCount": len(context.get("medications", [])),
        "hasNutritionProfile": bool(context.get("nutrition")),
    }


def _extract_requested_datetime(message: str) -> datetime | None:
    now = datetime.now(timezone.utc)
    date_match = DATE_RE.search(message)
    if date_match:
        date_part = date_match.group(1)
        extracted_time = _extract_time(message)
        hour = int(date_match.group(2) or (extracted_time.hour if extracted_time else "9"))
        minute = int(date_match.group(3) or (extracted_time.minute if extracted_time else "0"))
        try:
            return datetime.fromisoformat(date_part).replace(
                hour=hour,
                minute=minute,
                tzinfo=timezone.utc,
            )
        except ValueError:
            return None

    normalized = message.lower()
    if "tomorrow" in normalized:
        day = now.date() + timedelta(days=1)
    elif "today" in normalized:
        day = now.date()
    elif "next week" in normalized:
        day = now.date() + timedelta(days=7)
    else:
        return None

    requested_time = _extract_time(message) or time(hour=9, minute=0)
    return datetime.combine(day, requested_time, tzinfo=timezone.utc)


def _extract_time(message: str) -> time | None:
    match = TIME_RE.search(message)
    if not match:
        return None
    hour = int(match.group(1))
    minute = int(match.group(2) or "0")
    suffix = match.group(3).lower()
    if suffix == "pm" and hour < 12:
        hour += 12
    if suffix == "am" and hour == 12:
        hour = 0
    if hour > 23 or minute > 59:
        return None
    return time(hour=hour, minute=minute)


def _infer_department(message: str) -> str:
    normalized = message.lower()
    mapping = {
        "neuro": "Neurology",
        "brain": "Neurology",
        "physio": "Physiotherapy",
        "knee": "Physiotherapy",
        "heart": "Cardiology",
        "cardio": "Cardiology",
        "food": "Nutrition",
        "diet": "Nutrition",
        "nutrition": "Nutrition",
        "lab": "Diagnostics",
        "test": "Diagnostics",
        "pharmacy": "Pharmacy",
        "medicine": "Pharmacy",
    }
    for key, value in mapping.items():
        if key in normalized:
            return value
    return "Primary Care"


def _infer_specialist(message: str, context: dict[str, Any], department: str) -> str:
    normalized = message.lower()
    for appointment in context.get("appointments", []):
        specialist = str(appointment.get("specialist") or "")
        if specialist and specialist.lower() in normalized:
            return specialist
        if appointment.get("department") == department:
            return str(appointment.get("specialist") or "Sinachi Care Team")
    if department == "Nutrition":
        return "Sinachi Dietitian"
    if department == "Diagnostics":
        return "Sinachi Diagnostics"
    if department == "Pharmacy":
        return "Sinachi Pharmacy"
    return "Sinachi Care Team"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def title_from_message(message: str) -> str:
    cleaned = " ".join(message.strip().split())
    return f"{cleaned[:39]}..." if len(cleaned) > 42 else cleaned

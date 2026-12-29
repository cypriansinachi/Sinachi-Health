from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import datetime, time, timedelta, timezone
from typing import Any, Iterator
from uuid import uuid4
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.core.config import Settings, get_settings
from app.domains.responder import compose_reply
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
MARKETPLACE_TERMS = {
    "apparatus",
    "buy",
    "cart",
    "checkout",
    "device",
    "fruit",
    "healthy",
    "market",
    "marketplace",
    "medicine",
    "order",
    "pay",
    "payment",
    "pharmacy",
    "product",
    "shop",
    "store",
    "supplement",
}
# Product cards only appear when the user is actually shopping.
SHOPPING_TERMS = {"buy", "shop", "order", "cart", "checkout", "market", "store", "purchase", "product"}
PROVIDER_TERMS = {"doctor", "hospital", "provider", "pharmacy", "diagnostic", "lab", "specialist"}
RECORD_TERMS = {"record", "records", "lab", "result", "diagnostic", "imaging", "mri", "report"}
NCD_TERMS = {"ncd", "diabetes", "hypertension", "blood pressure", "chronic", "glucose", "heart"}
COMMUNITY_TERMS = {"tribe", "community", "support group", "class", "event", "coach"}
NOTIFICATION_TERMS = {
    "alert",
    "alerts",
    "anything new",
    "notification",
    "notifications",
    "reminder",
    "reminders",
    "unread",
    "updates",
    "what's new",
}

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
    urgent: bool = False


class ClinicalAgent:
    """Tool-using Sinachi medical concierge with optional LLM synthesis."""

    capabilities = [
        "appointments_and_care_meetings",
        "medical_record_explanation",
        "condition_and_symptom_guidance",
        "food_and_nutrition_guidance",
        "medication_safety_questions",
        "provider_and_facility_discovery",
        "ncd_care_programs",
        "community_health_support",
        "care_marketplace_product_guidance",
        "flutterwave_checkout_handoff",
        "portal_notification_summary",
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
        llm_result = None
        if not prepared.urgent:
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
        assistant_message = self.assistant_message(content, diagnostics, prepared.tool_results)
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
        fallback_content, suggestions = compose_reply(message, context, tool_results, self.settings.timezone)
        synthesis_context = {
            "patient": _public_patient_context(context),
            "tools": tool_results,
            "capabilities": self.capabilities,
            "input_modality": input_modality,
            "date_context": _date_context(self.settings.timezone),
            "medical_safety_policy": {
                "not_a_doctor": True,
                "no_diagnosis_or_dosage_changes": True,
                "urgent_red_flags_escalate": True,
                "prescription_products_need_clinician_or_pharmacist_approval": True,
            },
        }
        return PreparedAgentTurn(
            user_message=user_message,
            tool_results=tool_results,
            synthesis_context=synthesis_context,
            llm_messages=self._llm_messages(message, history or []),
            fallback_content=fallback_content,
            suggestions=suggestions,
            urgent=any(tool.get("name") == "urgent_safety" for tool in tool_results),
        )

    def stream_synthesis(self, prepared: PreparedAgentTurn) -> Iterator[str]:
        # Red flags always get the fixed emergency reply, never a generated one.
        if prepared.urgent:
            return
        yield from self.llm.stream_complete(
            system=self._system_prompt(),
            messages=prepared.llm_messages,
            response_context=prepared.synthesis_context,
        )

    @staticmethod
    def assistant_message(
        content: str,
        diagnostics: dict[str, Any],
        tool_results: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        metadata: dict[str, Any] = dict(diagnostics)
        products = _products_from_tool_results(tool_results or [])
        if products:
            metadata["productSuggestions"] = products[:4]
        return {
            "id": f"msg_{uuid4().hex[:10]}",
            "role": "assistant",
            "content": content,
            "createdAt": _now(),
            "metadata": metadata,
        }

    def _run_tools(
        self,
        message: str,
        context: dict[str, Any],
        *,
        store: Any | None,
        user_id: str | None,
    ) -> list[dict[str, Any]]:
        tools = [
            self._patient_summary_tool(context),
            self._appointments_tool(message, context, store=store, user_id=user_id),
            self._clinical_summary_tool(context),
            self._nutrition_tool(context),
            self._medication_tool(context),
            self._provider_directory_tool(message, context),
            self._medical_records_tool(message, context),
            self._ncd_programs_tool(message, context),
            self._community_tool(message, context),
            self._marketplace_tool(message, context),
            self._notifications_tool(message, context),
            self._care_navigation_tool(context),
        ]
        if any(term in message.lower() for term in URGENT_TERMS):
            tools.insert(0, self._urgent_safety_tool(message))
        return tools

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
        requested_appointment = self._maybe_create_appointment_request(
            message,
            context,
            store=store,
            user_id=user_id,
        )
        appointments = list(context["appointments"])
        if isinstance(requested_appointment, dict) and requested_appointment.get("id"):
            appointments.append(requested_appointment)

        upcoming, past = _partition_appointments(appointments)
        next_appointment = upcoming[0] if upcoming else None
        data = {
            "nextAppointment": next_appointment,
            "appointments": _sort_appointments_for_context(appointments),
            "upcomingAppointments": upcoming,
            "pastAppointments": past,
            "requestedAppointment": requested_appointment,
            "dateContext": _date_context(self.settings.timezone),
        }
        if isinstance(requested_appointment, dict) and requested_appointment.get("id"):
            summary = (
                f"Appointment request recorded for {requested_appointment['department']} "
                f"with {requested_appointment['specialist']} on "
                f"{_format_datetime(requested_appointment.get('date'), self.settings.timezone)}. "
                f"Status: {requested_appointment.get('status', 'Requested')}."
            )
        elif isinstance(requested_appointment, dict) and requested_appointment.get("summary"):
            summary = str(requested_appointment["summary"])
        elif next_appointment:
            summary = (
                f"Next appointment is {next_appointment['department']} with "
                f"{next_appointment['specialist']} on "
                f"{_format_datetime(next_appointment.get('date'), self.settings.timezone)} "
                f"({next_appointment.get('status', 'Scheduled')})."
            )
        elif past:
            latest = past[0]
            summary = (
                "No upcoming appointments are currently stored. Most recent appointment "
                f"was {latest.get('department', 'Care')} with "
                f"{latest.get('specialist', 'Sinachi Care Team')} on "
                f"{_format_datetime(latest.get('date'), self.settings.timezone)}."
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
                "appointments, conditions, symptoms, medications, nutrition, providers, "
                "care programs, support groups, and health shopping."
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
                    "provider search",
                    "NCD care programs",
                    "Sinachi Tribe support groups",
                    "Sinachi Care Market products",
                    "questions for doctors",
                ],
                "careTeam": context["patient"].get("careTeam", []),
            },
        }

    def _provider_directory_tool(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        providers = context.get("providers", [])
        normalized = message.lower()
        matched = any(term in normalized for term in PROVIDER_TERMS)
        ranked = _rank_records(normalized, providers, ("name", "type", "specialty", "city", "tags"))
        return {
            "name": "provider_directory",
            "summary": (
                "Provider directory includes doctors, hospitals, pharmacies, and diagnostics. "
                "Use it for navigation and booking guidance, not emergency triage."
            ),
            "data": {
                "intentMatched": matched,
                "providers": ranked[:4] if matched else providers[:3],
                "total": len(providers),
            },
        }

    def _medical_records_tool(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        records = context.get("medicalRecords", [])
        normalized = message.lower()
        matched = any(term in normalized for term in RECORD_TERMS)
        ranked = _rank_records(normalized, records, ("title", "category", "summary", "status"))
        return {
            "name": "medical_records",
            "summary": (
                "Retrieved structured medical records. Explain results in plain language, "
                "include dates/statuses, and defer interpretation uncertainty to clinicians."
            ),
            "data": {
                "intentMatched": matched,
                "records": ranked[:5] if matched else records[:3],
                "total": len(records),
            },
        }

    def _ncd_programs_tool(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        programs = context.get("ncdPrograms", [])
        normalized = message.lower()
        matched = any(term in normalized for term in NCD_TERMS)
        ranked = _rank_records(normalized, programs, ("name", "condition", "coach", "focus"))
        return {
            "name": "ncd_care_programs",
            "summary": (
                "NCD programs provide lifestyle tracking, nurse coaching, clinician review, "
                "and adherence nudges for chronic-care prevention and management."
            ),
            "data": {
                "intentMatched": matched,
                "programs": ranked[:4] if matched else programs[:3],
                "total": len(programs),
            },
        }

    def _community_tool(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        groups = context.get("supportGroups", [])
        normalized = message.lower()
        matched = any(term in normalized for term in COMMUNITY_TERMS)
        ranked = _rank_records(normalized, groups, ("name", "topic", "host", "tags"))
        return {
            "name": "community_support",
            "summary": (
                "Sinachi Tribe lists moderated patient education groups and wellness sessions. "
                "Keep advice supportive and direct medical decisions back to the care team."
            ),
            "data": {
                "intentMatched": matched,
                "groups": ranked[:4] if matched else groups[:3],
                "total": len(groups),
            },
        }

    def _marketplace_tool(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        products = context.get("marketplaceProducts", [])
        normalized = message.lower()
        matched = any(re.search(rf"\b{term}", normalized) for term in SHOPPING_TERMS)
        ranked = _rank_records(
            normalized,
            products,
            ("name", "category", "description", "seller", "tags", "careGoals"),
        )
        selected = ranked[:4] if matched else []
        if matched and selected:
            names = ", ".join(str(product.get("name")) for product in selected[:4])
            summary = (
                f"Found {len(selected)} Sinachi Care Market product option(s): {names}. "
                "Each returned product can be checked out from the chat with Flutterwave."
            )
        elif matched and products:
            summary = (
                f"Sinachi Care Market has {len(products)} product(s), but no close match "
                "was found for the request. Offer featured products and ask what the user needs."
            )
        elif matched:
            summary = "Sinachi Care Market currently has no catalog products available."
        else:
            summary = (
                "Sinachi Care Market can recommend catalog products with prices and checkout. "
                "For medicines or prescription-only items, require pharmacist or clinician confirmation."
            )
        return {
            "name": "marketplace_recommendations",
            "summary": summary,
            "data": {
                "intentMatched": matched,
                "currency": "NGN",
                "products": [_public_product(product) for product in selected],
                "featuredProducts": [_public_product(product) for product in products[:3]],
                "productCount": len(products),
                "payment": {
                    "provider": "Flutterwave",
                    "status": "checkout_link_created_by_client_when_user_pays",
                },
            },
        }

    def _notifications_tool(self, message: str, context: dict[str, Any]) -> dict[str, Any]:
        notifications = context.get("notifications", [])
        normalized = message.lower()
        matched = any(term in normalized for term in NOTIFICATION_TERMS)
        unread = [notification for notification in notifications if not notification.get("read")]
        selected = unread if unread else notifications[:3]
        if matched and unread:
            summary = (
                f"You have {len(unread)} unread portal notification(s). "
                f"Latest: {unread[0].get('title', 'Notification')}."
            )
        elif matched and notifications:
            summary = (
                "There are no unread portal notifications. "
                f"Latest update: {notifications[0].get('title', 'Notification')}."
            )
        elif matched:
            summary = "There are no portal notifications stored right now."
        else:
            summary = (
                f"Portal notifications available: {len(notifications)} total, "
                f"{len(unread)} unread."
            )
        return {
            "name": "portal_notifications",
            "summary": summary,
            "data": {
                "intentMatched": matched,
                "unreadCount": len(unread),
                "total": len(notifications),
                "notifications": [_public_notification(item) for item in selected[:5]],
                "latestNotifications": [_public_notification(item) for item in notifications[:3]],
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

        requested_at = _extract_requested_datetime(
            message,
            timezone_name=self.settings.timezone,
        )
        if requested_at is None:
            return {
                "status": "needs_details",
                "summary": (
                    "I can request an appointment, but I need a date or time window. "
                    "Try: schedule neurology tomorrow at 10am."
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
        notification_tool = next(
            (
                tool
                for tool in tool_results
                if tool.get("name") == "portal_notifications"
                and tool.get("data", {}).get("intentMatched")
            ),
            None,
        )
        if notification_tool:
            data = notification_tool.get("data", {})
            notifications = data.get("notifications") or []
            if notifications:
                lines = [
                    f"{patient['name']}, you have {data.get('unreadCount', 0)} unread "
                    f"notification(s) out of {data.get('total', len(notifications))} total:"
                ]
                for item in notifications[:5]:
                    status = "Unread" if not item.get("read") else "Read"
                    lines.append(f"- {item.get('title')} ({status}): {item.get('body')}")
                return "\n".join(lines)
            return f"{patient['name']}, you do not have any portal notifications stored right now."

        lines = [f"{patient['name']}, here is what I found in your Sinachi care record:"]
        for tool in tool_results:
            if tool["name"] == "patient_summary":
                continue
            if tool["name"] == "marketplace_recommendations":
                data = tool.get("data", {})
                products = data.get("products") or data.get("featuredProducts") or []
                if data.get("intentMatched") and products:
                    product_names = ", ".join(str(product.get("name")) for product in products[:3])
                    lines.append(
                        "- Care Market options found: "
                        f"{product_names}. You can start checkout from the product cards in this chat."
                    )
                    continue
            if tool["name"] == "portal_notifications":
                data = tool.get("data", {})
                if not data.get("intentMatched"):
                    continue
                notifications = data.get("notifications") or []
                if notifications:
                    lines.append(
                        "- Notifications: "
                        + "; ".join(
                            f"{item.get('title')}: {item.get('body')}"
                            for item in notifications[:3]
                        )
                    )
                    continue
            lines.append(f"- {tool['summary']}")
        lines.append(
            "I can explain records and prepare questions, but I cannot diagnose you or "
            "change medication. For new, severe, or worsening symptoms, contact a clinician."
        )
        return "\n".join(lines)

    def _suggestions(self, message: str, tool_results: list[dict[str, Any]]) -> list[str]:
        if any(
            tool.get("name") == "portal_notifications"
            and tool.get("data", {}).get("intentMatched")
            for tool in tool_results
        ):
            return [
                "Show only unread notifications",
                "Help me act on my latest notification",
                "Summarize my upcoming care updates",
            ]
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
            "conditions, food and nutrition, medication safety questions, provider search, "
            "NCD care programs, support groups, health products, portal notifications, "
            "and visit prep. "
            "Be warm, concise, practical, and medically cautious. Do not diagnose, do not "
            "prescribe, and do not recommend medication dosage changes. When discussing "
            "products, use only the supplied Sinachi Care Market catalog; for prescription "
            "or medication products, tell the user a clinician or pharmacist must confirm "
            "fit before use. If marketplace productCount is greater than zero, do not say "
            "there are no products; offer the returned products or ask a focused follow-up. "
            "Use date_context as the current date and time for today, tomorrow, next week, "
            "upcoming appointments, and appointment requests. For urgent red "
            "flags, tell the user to seek emergency care immediately. If details are "
            "missing, ask a targeted follow-up question. Do not reveal raw JSON or "
            "implementation details such as dummy, seed, local mode, or fallback mode."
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
        "providerCount": len(context.get("providers", [])),
        "medicalRecordCount": len(context.get("medicalRecords", [])),
        "ncdProgramCount": len(context.get("ncdPrograms", [])),
        "supportGroupCount": len(context.get("supportGroups", [])),
        "marketplaceProductCount": len(context.get("marketplaceProducts", [])),
        "notificationCount": len(context.get("notifications", [])),
        "unreadNotificationCount": len(
            [notification for notification in context.get("notifications", []) if not notification.get("read")]
        ),
    }


def _date_context(timezone_name: str) -> dict[str, str]:
    tz = _zoneinfo(timezone_name)
    now = datetime.now(tz)
    return {
        "now": now.isoformat(),
        "today": now.date().isoformat(),
        "tomorrow": (now.date() + timedelta(days=1)).isoformat(),
        "timezone": getattr(tz, "key", "UTC"),
    }


def _zoneinfo(timezone_name: str) -> ZoneInfo | timezone:
    try:
        return ZoneInfo(timezone_name)
    except ZoneInfoNotFoundError:
        return timezone.utc


def _partition_appointments(
    appointments: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    now = datetime.now(timezone.utc)
    upcoming: list[dict[str, Any]] = []
    past: list[dict[str, Any]] = []
    for appointment in appointments:
        scheduled_at = _parse_datetime(appointment.get("date"))
        if scheduled_at is None or scheduled_at >= now:
            upcoming.append(appointment)
        else:
            past.append(appointment)
    return _sort_appointments_for_context(upcoming), _sort_appointments_for_context(past, past=True)


def _sort_appointments_for_context(
    appointments: list[dict[str, Any]],
    *,
    past: bool = False,
) -> list[dict[str, Any]]:
    def sort_key(appointment: dict[str, Any]) -> float:
        scheduled_at = _parse_datetime(appointment.get("date"))
        if scheduled_at is None:
            return float("inf")
        timestamp = scheduled_at.timestamp()
        return -timestamp if past else timestamp

    return sorted(appointments, key=sort_key)


def _parse_datetime(value: Any) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def _format_datetime(value: Any, timezone_name: str) -> str:
    parsed = _parse_datetime(value)
    if parsed is None:
        return "the requested time"
    local_value = parsed.astimezone(_zoneinfo(timezone_name))
    formatted = local_value.strftime("%b %d, %Y at %I:%M %p")
    formatted = formatted.replace(" 0", " ").replace(" at 0", " at ")
    return f"{formatted} {getattr(local_value.tzinfo, 'key', 'UTC')}"


def _rank_records(
    normalized_message: str,
    records: list[dict[str, Any]],
    fields: tuple[str, ...],
) -> list[dict[str, Any]]:
    if not normalized_message.strip():
        return list(records)

    query_tokens = {
        token
        for token in re.split(r"[^a-z0-9]+", normalized_message.lower())
        if len(token) > 2
    }
    if not query_tokens:
        return list(records)

    def score(record: dict[str, Any]) -> int:
        haystack_parts: list[str] = []
        for field in fields:
            value = record.get(field)
            if isinstance(value, list):
                haystack_parts.extend(str(item) for item in value)
            elif value is not None:
                haystack_parts.append(str(value))
        haystack = " ".join(haystack_parts).lower()
        return sum(3 if token in haystack else 0 for token in query_tokens)

    return sorted(records, key=score, reverse=True)


def _public_product(product: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": product.get("id"),
        "name": product.get("name"),
        "category": product.get("category"),
        "price": product.get("price"),
        "currency": product.get("currency", "NGN"),
        "image": product.get("image"),
        "description": product.get("description"),
        "seller": product.get("seller"),
        "requiresPrescription": bool(product.get("requiresPrescription")),
        "tags": product.get("tags", [])[:4],
    }


def _public_notification(notification: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": notification.get("id"),
        "title": notification.get("title"),
        "body": notification.get("body"),
        "createdAt": notification.get("createdAt"),
        "tone": notification.get("tone", "system"),
        "read": bool(notification.get("read")),
    }


def _products_from_tool_results(tool_results: list[dict[str, Any]]) -> list[dict[str, Any]]:
    marketplace = next(
        (tool for tool in tool_results if tool.get("name") == "marketplace_recommendations"),
        None,
    )
    data = marketplace.get("data", {}) if marketplace else {}
    if not data.get("intentMatched"):
        return []
    products = data.get("products") or data.get("featuredProducts")
    return products if isinstance(products, list) else []


def _extract_requested_datetime(message: str, *, timezone_name: str) -> datetime | None:
    tz = _zoneinfo(timezone_name)
    now = datetime.now(tz)
    date_match = DATE_RE.search(message)
    if date_match:
        date_part = date_match.group(1)
        extracted_time = _extract_time(message)
        hour = int(date_match.group(2) or (extracted_time.hour if extracted_time else "9"))
        minute = int(date_match.group(3) or (extracted_time.minute if extracted_time else "0"))
        try:
            requested_at = datetime.fromisoformat(date_part).replace(
                hour=hour,
                minute=minute,
                tzinfo=tz,
            )
            return requested_at.astimezone(timezone.utc)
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
    return datetime.combine(day, requested_time, tzinfo=tz).astimezone(timezone.utc)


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

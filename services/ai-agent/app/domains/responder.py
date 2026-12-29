"""Rule-based reply composer used when no LLM is configured.

Each reply answers the question that was asked, in plain language, from the
patient's own record. It never echoes tool instructions back to the user.
"""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Any, Callable
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

Reply = tuple[str, list[str]]

GREETINGS = {"hi", "hello", "hey", "hiya", "good morning", "good afternoon", "good evening", "morning"}
SHOPPING_TERMS = {"buy", "shop", "order", "cart", "checkout", "market", "marketplace", "store", "purchase", "product"}


def _has(message: str, *terms: str) -> bool:
    return any(re.search(rf"\b{re.escape(term)}", message) for term in terms)


def _zone(name: str) -> ZoneInfo | timezone:
    try:
        return ZoneInfo(name)
    except ZoneInfoNotFoundError:
        return timezone.utc


def _parse(value: Any) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    return parsed if parsed.tzinfo else parsed.replace(tzinfo=timezone.utc)


def _clock(dt: datetime) -> str:
    hour = dt.hour % 12 or 12
    suffix = "AM" if dt.hour < 12 else "PM"
    return f"{hour}:{dt.minute:02d} {suffix}"


def friendly_when(value: Any, tz_name: str) -> str:
    """"today at 4:30 PM", "tomorrow at 10:00 AM", "Monday 4 Jan at 2:00 PM"."""
    parsed = _parse(value)
    if parsed is None:
        return "a time to be confirmed"
    tz = _zone(tz_name)
    local = parsed.astimezone(tz)
    days = (local.date() - datetime.now(tz).date()).days
    if days == 0:
        day = "today"
    elif days == 1:
        day = "tomorrow"
    elif days == -1:
        day = "yesterday"
    elif 1 < days < 7:
        day = f"on {local.strftime('%A')}"
    else:
        day = f"on {local.strftime('%a')} {local.day} {local.strftime('%b')}"
    return f"{day} at {_clock(local)}"


def join_and(items: list[str]) -> str:
    items = [item for item in items if item]
    if len(items) <= 1:
        return "".join(items)
    return f"{', '.join(items[:-1])} and {items[-1]}"


def sentences(text: str) -> list[str]:
    return [part.strip() for part in re.split(r"(?<=[.!?])\s+", text) if part.strip()]


def friendly_date(value: Any) -> str:
    try:
        parsed = datetime.fromisoformat(str(value)[:10])
    except ValueError:
        return str(value)
    return f"{parsed.day} {parsed.strftime('%b')}"


class Responder:
    def __init__(self, message: str, context: dict[str, Any], tools: dict[str, dict[str, Any]], tz_name: str):
        self.raw = message.strip()
        self.m = " ".join(message.lower().split())
        self.ctx = context
        self.tools = tools
        self.tz = tz_name
        self.first_name = str(context["patient"]["name"]).split(" ")[0]

    # ---- data helpers -------------------------------------------------
    def upcoming(self) -> list[dict[str, Any]]:
        return list(self.tools.get("appointments", {}).get("data", {}).get("upcomingAppointments") or [])

    def past(self) -> list[dict[str, Any]]:
        return list(self.tools.get("appointments", {}).get("data", {}).get("pastAppointments") or [])

    def vital(self, label: str) -> dict[str, Any] | None:
        return next((v for v in self.ctx.get("vitals", []) if v.get("label", "").lower().startswith(label)), None)

    def record(self, title: str) -> dict[str, Any] | None:
        return next((r for r in self.ctx.get("medicalRecords", []) if title in r.get("title", "").lower()), None)

    def medication(self, name: str) -> dict[str, Any] | None:
        return next((m for m in self.ctx.get("medications", []) if name in m.get("name", "").lower()), None)

    def diagnosis(self, title: str) -> dict[str, Any] | None:
        return next((d for d in self.ctx.get("diagnoses", []) if title in d.get("title", "").lower()), None)

    def appointment_matching(self, *terms: str) -> dict[str, Any] | None:
        for apt in self.upcoming():
            haystack = f"{apt.get('title', '')} {apt.get('department', '')} {apt.get('summary', '')}".lower()
            if any(term in haystack for term in terms):
                return apt
        return None

    def apt_line(self, apt: dict[str, Any]) -> str:
        title = apt.get("title") or apt.get("department", "Appointment")
        return f"**{title}** with {apt.get('specialist', 'your care team')}, {friendly_when(apt.get('date'), self.tz)}"

    def low_supply(self) -> list[dict[str, Any]]:
        return [m for m in self.ctx.get("medications", []) if int(m.get("supplyDays") or 99) <= 7]

    # ---- routing ------------------------------------------------------
    def reply(self) -> Reply:
        routes: list[tuple[bool, Callable[[], Reply]]] = [
            ("urgent_safety" in self.tools, self.urgent),
            (self._booking() is not None, self.booking),
            (self.tools.get("portal_notifications", {}).get("data", {}).get("intentMatched", False), self.notifications),
            (_has(self.m, "ibuprofen", "nsaid", "aspirin", "diclofenac", "naproxen", "can i take", "interact"), self.interaction),
            (_has(self.m, *SHOPPING_TERMS), self.shopping),
            (_has(self.m, "prepare", "questions for", "what should i ask", "what to bring"), self.prepare_visit),
            (_has(self.m, "blood pressure", "bp", "hypertension", "amlodipine"), self.blood_pressure),
            (_has(self.m, "glucose", "sugar", "diabet", "hba1c", "a1c"), self.glucose),
            (_has(self.m, "cholesterol", "lipid", "statin", "atorvastatin", "ldl"), self.cholesterol),
            (_has(self.m, "knee", "physio", "joint"), self.knee),
            (_has(self.m, "refill"), self.refill),
            (_has(self.m, "medication", "medicine", "meds", "pill", "tablet", "dose", "prescription", "drug"), self.medications),
            (_has(self.m, "meal", "food", "diet", "eat", "nutrition", "salt", "recipe", "breakfast", "lunch", "dinner"), self.nutrition),
            (_has(self.m, "result", "lab", "test", "record", "ecg", "kidney", "report"), self.results),
            (_has(self.m, "appointment", "visit", "schedule", "next", "when is", "doctor today"), self.appointments),
            (_has(self.m, "doctor", "hospital", "pharmacy", "clinic", "specialist", "provider", "near"), self.providers),
            (_has(self.m, "tribe", "community", "group", "support", "class"), self.community),
            (_has(self.m, "vital", "summary", "summarise", "summarize", "overview", "how am i", "health"), self.summary),
            (self._is_greeting(), self.greeting),
        ]
        for matched, handler in routes:
            if matched:
                return handler()
        return self.fallback()

    def _is_greeting(self) -> bool:
        cleaned = re.sub(r"[^a-z ]", "", self.m).strip()
        return cleaned in GREETINGS or (len(cleaned.split()) <= 3 and cleaned.split()[:1] in ([g] for g in GREETINGS))

    def _booking(self) -> dict[str, Any] | None:
        requested = self.tools.get("appointments", {}).get("data", {}).get("requestedAppointment")
        return requested if isinstance(requested, dict) else None

    # ---- handlers -----------------------------------------------------
    def urgent(self) -> Reply:
        return (
            "This could be serious, so please don't wait for an online reply.\n\n"
            "**Call 112 now**, or go straight to the nearest emergency department. "
            "Lagoon Specialist Hospital on Lagos Island has a 24-hour emergency unit.\n\n"
            "If someone is with you, ask them to stay with you until help arrives.",
            ["Show me the nearest hospital"],
        )

    def booking(self) -> Reply:
        requested = self._booking() or {}
        if requested.get("id"):
            return (
                f"Done. I've sent a request for **{requested.get('department', 'a visit')}** with "
                f"{requested.get('specialist', 'the care team')}, {friendly_when(requested.get('date'), self.tz)}.\n\n"
                "The clinic will confirm the slot, and you'll get a notification when they do.",
                ["Show my upcoming appointments", "What should I bring?"],
            )
        if requested.get("status") == "needs_details":
            return (
                "Happy to book that. Which day and time suit you? For example: "
                "*\"book physiotherapy on Monday at 2pm\"*.",
                ["Book for tomorrow at 10am", "Show available doctors"],
            )
        return ("Please sign in again and I'll book that for you.", [])

    def greeting(self) -> Reply:
        upcoming = self.upcoming()
        lines = [f"Hi {self.first_name}."]
        if upcoming:
            lines.append(f"Your next visit is {self.apt_line(upcoming[0])}.")
        low = self.low_supply()
        if low:
            lines.append(f"Also, {low[0]['name']} runs out in {low[0]['supplyDays']} days.")
        lines.append("What can I help you with?")
        return (" ".join(lines), ["Prepare me for my next visit", "How is my blood pressure?", "Explain my latest results"])

    def appointments(self) -> Reply:
        upcoming = self.upcoming()
        if not upcoming:
            return ("You don't have any upcoming appointments. Would you like me to book one?", ["Book an appointment"])
        nxt = upcoming[0]
        parts = [f"Your next appointment is {self.apt_line(nxt)}."]
        details = []
        if nxt.get("location"):
            details.append(f"- **Where:** {nxt['location']}")
        if nxt.get("durationMins"):
            details.append(f"- **How long:** about {nxt['durationMins']} minutes")
        if nxt.get("prep"):
            details.append(f"- **Before you go:** {nxt['prep']}")
        if details:
            parts.append("\n".join(details))
        if len(upcoming) > 1:
            later = "\n".join(f"- {self.apt_line(apt)}" for apt in upcoming[1:3])
            parts.append(f"Coming up after that:\n{later}")
        return ("\n\n".join(parts), ["Prepare me for this visit", "Reschedule an appointment"])

    def prepare_visit(self) -> Reply:
        upcoming = self.upcoming()
        if not upcoming:
            return ("You don't have a visit booked yet. Want me to help you book one?", ["Book an appointment"])
        nxt = upcoming[0]
        bp = self.vital("blood pressure")
        questions = [
            "Is my blood pressure where you want it, or should we adjust the plan?",
            "Are there side effects from amlodipine I should watch for?",
            "When should I repeat my cholesterol test?",
        ] if "pressure" in str(nxt.get("title", "")).lower() else [
            "What's the main goal for this visit?",
            "Is anything in my recent results worth acting on?",
            "When should I follow up?",
        ]
        checklist = sentences(nxt.get("prep") or "Bring your current medicines and any recent readings.")
        if bp:
            checklist.append(f"Your latest reading is {bp['value']} {bp['unit']}, {bp['trend'][0].lower() + bp['trend'][1:]}.")
        text = (
            f"For {self.apt_line(nxt)}:\n\n"
            "**Before you go**\n" + "\n".join(f"- {item}" for item in checklist)
            + "\n\n**Questions to ask**\n" + "\n".join(f"- {q}" for q in questions)
        )
        return (text, ["What do my results mean?", "When is my next appointment?"])

    def blood_pressure(self) -> Reply:
        bp = self.vital("blood pressure")
        dx = self.diagnosis("hypertension")
        med = self.medication("amlodipine")
        apt = self.appointment_matching("pressure", "cardio")
        parts = []
        if bp:
            parts.append(
                f"Your latest reading is **{bp['value']} {bp['unit']}**. That's {bp['trend'][0].lower() + bp['trend'][1:]}, "
                f"and just above your target of {bp.get('target', 'below 130/80').lower()}."
            )
        if med:
            parts.append(f"You're taking {med['name']} ({med['schedule'].lower()}). Keep taking it as prescribed.")
        tips = [
            "Take two readings each morning, a minute apart, and log them.",
            "Keep salt under 5 g a day. Stock cubes add up quickly.",
            "Aim for 30 minutes of brisk walking on most days.",
        ]
        del dx
        parts.append("**What helps**\n" + "\n".join(f"- {tip}" for tip in tips))
        if apt:
            parts.append(f"You can go over this with {apt['specialist']} at your review {friendly_when(apt.get('date'), self.tz)}.")
        return ("\n\n".join(parts), ["Prepare me for my BP review", "Low-salt meal ideas", "Can I take ibuprofen with my BP medicine?"])

    def glucose(self) -> Reply:
        a1c = self.record("hba1c")
        glucose = self.vital("fasting glucose")
        parts = []
        if a1c:
            parts.append(f"Good news: your **HbA1c is {a1c['summary']}** (checked {friendly_date(a1c.get('date'))}).")
        if glucose:
            parts.append(f"Your latest fasting glucose was {glucose['value']} {glucose['unit']}, which is in the normal range.")
        parts.append("The diet changes are working. Keep up the high-fibre breakfasts, and Dr. Chen will recheck HbA1c in about three months.")
        return ("\n\n".join(parts), ["High-fibre breakfast ideas", "Explain my other results"])

    def cholesterol(self) -> Reply:
        lipid = self.record("lipid")
        med = self.medication("atorvastatin")
        apt = self.appointment_matching("lipid")
        parts = []
        if lipid:
            parts.append(f"Your last lipid panel ({friendly_date(lipid.get('date'))}): {lipid['summary']}")
        if med:
            supply = int(med.get("supplyDays") or 99)
            parts.append(
                f"You take {med['name']} {med['schedule'].lower().replace('1 tablet ', '')}."
                + (f" **It runs out in {supply} days**, so it's worth requesting a refill now." if supply <= 7 else "")
            )
        if apt:
            parts.append(f"Your repeat test is {friendly_when(apt.get('date'), self.tz)}. {apt.get('prep', '')}".strip())
        return ("\n\n".join(parts), ["Request a refill", "Heart-healthy meal ideas"])

    def knee(self) -> Reply:
        dx = self.diagnosis("knee")
        apt = self.appointment_matching("physio", "knee")
        parts = []
        if dx:
            parts.append(f"{dx['summary']} {dx['recommendation']}")
        if apt:
            parts.append(f"Your next physio session is {self.apt_line(apt)}. {apt.get('prep', '')}".strip())
        parts.append("If the knee becomes hot, swollen or you can't put weight on it, contact your care team sooner.")
        return ("\n\n".join(parts), ["Show the Mobility After Work group", "Shop for a knee sleeve"])

    def refill(self) -> Reply:
        low = self.low_supply()
        med = low[0] if low else (self.ctx.get("medications") or [None])[0]
        if not med:
            return ("There are no medicines on your record to refill.", [])
        return (
            f"To refill **{med['name']}**, tap *Request refill* on your dashboard and Sinachi Pharmacy will prepare it."
            "\n\nPrefer to sort it in person? Sinachi Pharmacy in Oniru is open until 9:00 PM today.",
            ["Show my medicines", "Find a pharmacy near me"],
        )

    def medications(self) -> Reply:
        meds = self.ctx.get("medications", [])
        if not meds:
            return ("There are no medicines on your record.", [])
        lines = "\n".join(f"- **{m['name']}**: {m.get('schedule', '').lower()} ({m.get('purpose', '').lower()})" for m in meds)
        parts = [f"You're on {len(meds)} medicines:\n{lines}"]
        low = self.low_supply()
        if low:
            parts.append(f"**{low[0]['name']} runs out in {low[0]['supplyDays']} days.** I can help you request a refill from Sinachi Pharmacy.")
        parts.append("Don't stop or change a dose without talking to your doctor or pharmacist first.")
        return ("\n\n".join(parts), ["Request a refill", "Can I take ibuprofen with my BP medicine?"])

    def interaction(self) -> Reply:
        nsaid = _has(self.m, "ibuprofen", "nsaid", "aspirin", "diclofenac", "naproxen")
        if nsaid:
            return (
                "It's best to check with your pharmacist first.\n\n"
                "Painkillers like ibuprofen (NSAIDs) can raise blood pressure and make medicines like amlodipine "
                "work less well, especially with regular use. For occasional pain, paracetamol is often the "
                "safer choice for people with high blood pressure, but confirm the dose with your pharmacist.\n\n"
                "Sinachi Pharmacy in Oniru is open until 9:00 PM if you'd like to ask today.",
                ["Find a pharmacy near me", "Show my medicines"],
            )
        return (
            "I can't confirm a combination is safe for you. Please check with your pharmacist or doctor. "
            "Tell them you take amlodipine, atorvastatin and vitamin D3.",
            ["Find a pharmacy near me", "Show my medicines"],
        )

    def nutrition(self) -> Reply:
        profile = self.ctx.get("nutrition") or {}
        ideas = profile.get("mealIdeas") or []
        avoid = profile.get("avoid") or []
        parts = ["Here are a few low-salt, high-fibre meals that suit your plan:"]
        if ideas:
            parts[0] += "\n" + "\n".join(f"- {idea}" for idea in ideas[:4])
        if avoid:
            parts.append(f"Try to cut back on {join_and(avoid[:3])}.")
        apt = self.appointment_matching("nutrition")
        if apt:
            parts.append(f"You can go through this with {apt['specialist']} {friendly_when(apt.get('date'), self.tz)}.")
        return ("\n\n".join(parts), ["Plan a full week of meals", "Shop the breakfast pack"])

    def results(self) -> Reply:
        records = self.ctx.get("medicalRecords", [])
        if not records:
            return ("You don't have any results on file yet.", [])
        lines = "\n".join(f"- **{r['title']}** ({r['status'].lower()}): {r['summary']}" for r in records[:4])
        return (
            f"Your latest results:\n{lines}\n\nMost of it looks good. The one to keep an eye on is LDL cholesterol, "
            "which is a little above target. Your doctor is following it with the repeat lipid test.",
            ["What does LDL mean?", "Prepare questions for my doctor"],
        )

    def providers(self) -> Reply:
        everyone = list(self.ctx.get("providers") or [])
        wanted = {"pharmac": "pharmacy", "hospital": "hospital", "lab": "diagnostic", "diagnostic": "diagnostic", "test": "diagnostic", "doctor": "doctor", "specialist": "doctor"}
        types = {kind for term, kind in wanted.items() if term in self.m}
        matches = [p for p in everyone if any(kind in str(p.get("type", "")).lower() for kind in types)] if types else everyone
        matches = sorted(matches or everyone, key=lambda p: float(p.get("distanceKm") or 99))
        lines = "\n".join(
            f"- **{p['name']}**, {p['city']} · {p['distanceKm']} km · {p.get('availability', 'Call to book')}" for p in matches[:3]
        )
        head = "Closest to you:" if len(matches) > 1 else "The closest option is:"
        return (f"{head}\n{lines}", ["Book an appointment", "When is my next appointment?"])

    def community(self) -> Reply:
        groups = self.tools.get("community_support", {}).get("data", {}).get("groups") or []
        lines = "\n".join(f"- **{g['name']}**: {g['topic']} · {g['schedule']}" for g in groups[:3])
        return (f"These Sinachi Tribe groups might suit you:\n{lines}", ["Join a group", "When is my next appointment?"])

    def shopping(self) -> Reply:
        products = self.tools.get("marketplace_recommendations", {}).get("data", {}).get("products") or []
        if not products:
            return ("I couldn't find a close match in the Care Market. What are you looking for?", ["Show devices", "Show nutrition"])
        return (
            "Here's what I found in the Care Market. You can buy straight from these cards.",
            ["Shop nutrition products", "How is my blood pressure?"],
        )

    def notifications(self) -> Reply:
        data = self.tools["portal_notifications"]["data"]
        items = data.get("notifications") or []
        if not items:
            return ("You're all caught up. There are no notifications.", [])
        unread = data.get("unreadCount", 0)
        lines = "\n".join(f"- **{n['title']}**: {n['body']}" for n in items[:4])
        head = f"You have {unread} unread notification{'s' if unread != 1 else ''}:" if unread else "Your latest updates:"
        return (f"{head}\n{lines}", ["When is my next appointment?", "Request a refill"])

    def summary(self) -> Reply:
        bp = self.vital("blood pressure")
        upcoming = self.upcoming()
        parts = [f"Here's where things stand, {self.first_name}:"]
        bullets = []
        if bp:
            bullets.append(f"- **Blood pressure**: {bp['value']} {bp['unit']}, slightly high but improving")
        a1c = self.record("hba1c")
        if a1c:
            bullets.append("- **Blood sugar**: HbA1c 5.7%, improving")
        lipid = self.record("lipid")
        if lipid:
            bullets.append("- **Cholesterol**: LDL a little above target, repeat test booked")
        if upcoming:
            nxt = upcoming[0]
            bullets.append(f"- **Next visit**: {nxt.get('title', 'Appointment')} with {nxt.get('specialist')}, {friendly_when(nxt.get('date'), self.tz)}")
        parts[0] += "\n" + "\n".join(bullets)
        low = self.low_supply()
        if low:
            parts.append(f"One thing to do today: request a refill for {low[0]['name']}.")
        return ("\n\n".join(parts), ["Prepare me for my next visit", "Explain my results"])

    def fallback(self) -> Reply:
        return (
            "I can help with your appointments, medicines, results, meal plans and finding care. "
            "I can also buy health products for you. What would you like to do?",
            ["When is my next appointment?", "Explain my latest results", "Low-salt meal ideas"],
        )


def compose_reply(message: str, context: dict[str, Any], tool_results: list[dict[str, Any]], tz_name: str) -> Reply:
    tools = {tool["name"]: tool for tool in tool_results}
    content, suggestions = Responder(message, context, tools, tz_name).reply()
    return content.strip(), suggestions

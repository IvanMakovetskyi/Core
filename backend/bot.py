"""Private Telegram command handlers. No network calls inside a workspace edit."""

import calendar
import hashlib
import re
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from .models import Capture, Log, Reminder, Task, now

COMMANDS = {
    "start": "Open the ORBIT menu",
    "today": "Today's tasks and overdue items",
    "tasks": "Browse open and completed tasks",
    "task": "Add a task",
    "note": "Save a Quicknote",
    "notes": "Recent Quicknotes",
    "remind": "Set a Ring",
    "rings": "Review upcoming reminders",
    "help": "Examples and supported formats",
    "cancel": "Cancel a prompt",
}
ALIASES = {
    "menu": "start",
    "reminder": "remind",
    "reminders": "rings",
    "ring": "remind",
    "quicknote": "note",
    "addtask": "task",
    "addnote": "note",
}
PROMPTS = {
    "note": "Send the text for your Quicknote.",
    "task": "Send the task title.",
    "remind": "Send a time followed by the reminder, e.g. 20m Stretch, 18:30 Read or 2027-01-18 09:00 Call Alex.",
}
HELP = "Use /task Read, /note Idea or /remind 15m Stretch. Durations accept m, h or d. A clock time uses your ORBIT time zone. Use /tasks followed by a category or search text to filter. Plain text saves a Quicknote. /cancel ends a prompt."
MENU = [
    [("Today", "today"), ("Tasks", "tasks"), ("Rings", "rings")],
    [("+ Task", "task"), ("+ Ring", "remind")],
    [("+ Quicknote", "note"), ("Quicknotes", "notes")],
    [("Help", "help")],
]


def reply(text, buttons=None):
    rows = MENU if buttons is None else buttons
    return {
        "text": text[:3900],
        "reply_markup": {
            "inline_keyboard": [
                [{"text": title, "callback_data": action} for title, action in row]
                for row in rows
            ]
        },
    }


def instant(value):
    return (
        value.astimezone(UTC).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    )


def parse_reminder(body, stamp, zone):
    relative = re.fullmatch(
        r"([1-9]\d{0,4})\s*(m(?:in(?:ute)?s?)?|h(?:ours?)?|d(?:ays?)?)\s+(.+)",
        body,
        re.IGNORECASE | re.DOTALL,
    )
    if relative:
        n, unit, title = relative.groups()
        return stamp + timedelta(
            minutes=int(n) * {"m": 1, "h": 60, "d": 1440}[unit[0].lower()]
        ), title.strip()
    absolute = re.fullmatch(
        r"(?:(\d{4}-\d\d-\d\d|tomorrow|today)\s+)?(\d{1,2}:\d{2})\s+(.+)",
        body,
        re.IGNORECASE | re.DOTALL,
    )
    if not absolute:
        raise ValueError
    date, clock, title = absolute.groups()
    local = stamp.astimezone(zone)
    day = local.date()
    if date and date.lower() == "tomorrow":
        day += timedelta(days=1)
    elif date and date.lower() != "today":
        day = datetime.strptime(date, "%Y-%m-%d").date()
    at = datetime.combine(day, datetime.strptime(clock, "%H:%M").time(), zone)
    if not date and at <= local:
        at += timedelta(days=1)
    if at <= local or at.astimezone(UTC).astimezone(zone) != at:
        raise ValueError
    return at, title.strip()


def page(title, items, action, index, controls):
    size = 7
    last = max(0, (len(items) - 1) // size)
    index = min(last, max(index, 0))
    body = "\n\n".join(items[index * size : (index + 1) * size]) or "Nothing here yet."
    nav = []
    if index:
        nav.append(("‹ Previous", f"{action}:{index - 1}"))
    if index < last:
        nav.append(("Next ›", f"{action}:{index + 1}"))
    return reply(
        f"{title} · {len(items)} · {index + 1}/{last + 1}\n\n{body}",
        ([nav] if nav else []) + controls + [[("Menu", "start")]],
    )


def occurrence(r):
    return hashlib.sha256(f"{r.id}:{r.at}".encode()).hexdigest()[:24]


def ring_buttons(r):
    key = occurrence(r)
    return [
        [("Acknowledge", "ack:" + key), ("Snooze 10 min", "snooze:" + key)],
        [("All Rings", "rings")],
    ]


def respond(data, action, key, stamp, zone):
    r = next((r for r in data.reminders if not r.done and occurrence(r) == key), None)
    if not r:
        return reply("This occurrence has already changed.")
    snooze = action == "snooze"
    if snooze:
        r.at = instant(max(stamp, datetime.fromisoformat(r.at)) + timedelta(minutes=10))
    elif r.repeat == "Once":
        r.done = True
    else:
        base = datetime.fromisoformat(r.anchor).astimezone(zone)
        nxt = base
        while True:
            if r.repeat == "Monthly":
                year, month = divmod(nxt.year * 12 + nxt.month, 12)
                nxt = base.replace(
                    year=year,
                    month=month + 1,
                    day=min(base.day, calendar.monthrange(year, month + 1)[1]),
                )
            else:
                nxt += timedelta(days=7 if r.repeat == "Weekly" else 1)
            if nxt > stamp and (r.repeat != "Weekdays" or nxt.weekday() < 5):
                break
        r.anchor = r.at = instant(nxt)
    r.notified = False
    r.updated = now()
    detail = "Snoozed 10 min" if snooze else "Acknowledged"
    data.history.insert(0, Log(title=r.title, detail=detail + " · Telegram"))
    return reply(detail + " · " + r.title)


def visible(task, zone):
    date = (
        task.done
        if task.done and task.done != "undated"
        else task.scheduled or task.deadline
    )
    if date and date.endswith("Z"):
        date = datetime.fromisoformat(date).astimezone(zone).date().isoformat()
    return not date or date >= "2026-10-01"


def task_line(t, zone):
    done = t.done
    if done and done.endswith("Z"):
        done = datetime.fromisoformat(done).astimezone(zone).date().isoformat()
    dates = " · ".join(
        v
        for v in [
            t.category,
            t.timePrefix.strip(),
            "⏳ " + t.scheduled if t.scheduled else "",
            "📅 " + t.deadline if t.deadline else "",
            "✅ " + done if done and done != "undated" else "",
        ]
        if v
    )
    return ("✓ " if t.done else "○ ") + t.title[:350] + ("\n" + dates if dates else "")


def receive(data, update, admin, state=None):
    if state is None:
        state = {}
    callback = update.get("callback_query", {})
    msg = callback.get("message") if callback else update.get("message")
    if (
        not msg
        or msg.get("chat", {}).get("type") != "private"
        or msg["chat"].get("id") != admin
        or (callback or msg).get("from", {}).get("id") != admin
    ):
        return None
    zone = ZoneInfo(data.settings.tz)
    stamp = datetime.now(UTC) if callback else datetime.fromtimestamp(msg["date"], UTC)
    today = stamp.astimezone(zone).date().isoformat()
    text = (msg.get("text") or msg.get("caption") or "").strip()
    body = ""
    number = 0
    if callback:
        command, _, arg = callback.get("data", "").partition(":")
        if command in ("ack", "snooze"):
            return respond(data, command, arg, stamp, zone)
        number = int(arg) if arg.isdigit() and len(arg) < 8 else 0
    elif text.startswith("/"):
        parts = text.split(maxsplit=1)
        command = parts[0][1:].split("@")[0].lower()
        command = ALIASES.get(command, command)
        if len(parts) > 1:
            body = parts[1].strip()
    elif text:
        command = state.get("prompt", "note")
        body = text
    else:
        return reply("Send text or add a caption to the attachment.")
    state.pop("prompt", None)
    if command == "start":
        return reply(
            "ORBIT · " + data.settings.name + "\nChoose an action or send a Quicknote."
        )
    if command == "help":
        return reply(HELP)
    if command == "cancel":
        return reply("Prompt cancelled.")
    if command in PROMPTS and not body:
        state["prompt"] = command
        return reply(PROMPTS[command], [[("Cancel", "cancel")]])
    if command in ("tasks", "today", "completed", "search"):
        if command != "search":
            state["search"] = body[:120]
        query = state.get("search", "").casefold()
        rows = [
            t
            for t in data.tasks
            if query in (t.category + " " + t.title).casefold() and visible(t, zone)
        ]
        if command == "today":
            rows = [
                t
                for t in rows
                if not t.done
                and (t.scheduled == today or (t.deadline and t.deadline <= today))
            ]
        elif not query:
            rows = [t for t in rows if bool(t.done) == (command == "completed")]
        rows.sort(
            key=lambda t: t.done or t.scheduled or t.deadline or "z",
            reverse=command == "completed",
        )
        return page(
            "Matches"
            if query
            else {"tasks": "Open", "completed": "Completed", "today": "Today"}[command],
            [task_line(t, zone) for t in rows],
            "search" if query else command,
            number,
            [[("Open", "tasks"), ("Completed", "completed"), ("Today", "today")]],
        )
    if command == "notes":
        return page(
            "Quicknotes",
            [n.title[:400] for n in data.captures if n.state != "Archived"],
            command,
            number,
            [[("+ Quicknote", "note")]],
        )
    if command == "rings":
        rings = sorted((r for r in data.reminders if not r.done), key=lambda r: r.at)
        return page(
            "Rings · " + data.settings.tz,
            [
                datetime.fromisoformat(r.at).astimezone(zone).strftime("%b %d · %H:%M")
                + " · "
                + r.title[:300]
                for r in rings
            ],
            command,
            number,
            [[("+ Ring", "remind")]],
        )
    key = f"telegram_{update['update_id']}"
    if any(row.id == key for row in data.tasks + data.captures + data.reminders):
        return None
    attrs = {"id": key, "created": instant(stamp)}
    if command == "remind":
        try:
            when, title = parse_reminder(body, stamp, zone)
        except (ValueError, OverflowError):
            state["prompt"] = "remind"
            return reply(
                "Choose a valid future time. " + PROMPTS["remind"],
                [[("Cancel", "cancel")]],
            )
        at = instant(when)
        data.reminders.insert(0, Reminder(**attrs, title=title, at=at, anchor=at))
        return reply(
            "Ring saved · "
            + when.astimezone(zone).strftime("%b %d · %H:%M %Z")
            + "\n"
            + title
        )
    if command == "task":
        data.tasks.insert(0, Task(**attrs, title=body))
        return reply("Task saved\n" + task_line(data.tasks[0], zone))
    if command == "note":
        data.captures.insert(
            0,
            Capture(
                **attrs,
                title=body,
                source="Telegram",
                kind="Link" if body.startswith(("https://", "http://")) else "Text",
            ),
        )
        return reply("Quicknote saved.")
    return reply("Unknown command. " + HELP)

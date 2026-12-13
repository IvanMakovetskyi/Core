"""Read only explicitly mapped front matter. Never read journal text into the workspace."""

import re
from datetime import datetime

import yaml

from .models import Habit
from .vault import Report


def parse(path, raw):
    header = re.match(r"^\ufeff?---\r?\n(.*?)\r?\n---(?:\r?\n|$)", raw, re.DOTALL)
    if not header:
        raise ValueError("Missing front matter")
    # BaseLoader leaves 12:30, booleans and ISO dates as strings.
    values = yaml.load(header[1], Loader=yaml.BaseLoader)
    if not isinstance(values, dict):
        raise ValueError("Invalid front matter")

    def text(key):
        value = values.get(key) or ""
        if not isinstance(value, str):
            raise ValueError("Expected text")
        return value.strip()

    def flag(key):
        return {"true": True, "false": False, "": None}.get(text(key).lower())

    def number(key):
        value = text(key)
        return float(value.replace(",", ".")) if value else None

    events = values.get("day-events") or []
    return Habit(
        id=text("date") or datetime.strptime(path.stem, "%m-%d-%Y").date().isoformat(),
        morning=flag("Morning Routine"),
        silence=flag("Silence"),
        walking=flag("Walking"),
        desire=flag("Desire"),
        teeth=flag("Teeth-Brush"),
        shower=flag("Shower"),
        sleep=number("sleep-hours"),
        perception=number("Self-Perception"),
        productivity=number("Productivity"),
        mafia=number("Mafia"),
        wake=text("wake-up"),
        bedtime=text("fall-asleep"),
        word=text("day-word"),
        events=events if isinstance(events, list) else [events],
    )


def diary(files, data, state):
    root = files.root / "Daily/Diary"
    if not root.exists():
        root = files.root / "Daily/Dairy"
    files.check(root)
    if not root.is_dir():
        raise ValueError("Missing diary")
    report = Report()
    rows = {r.id: r for r in data.habits}
    seen = set()
    for path in sorted(root.rglob("*.md")):
        try:
            row = parse(path, files.read(path))
        except (ValueError, yaml.YAMLError):
            report.conflicts.append("Check front matter · " + path.name)
            continue
        if row.id in seen:
            report.conflicts.append("Duplicate date · " + path.name)
            continue
        seen.add(row.id)
        if row == rows.get(row.id):
            report.unchanged += 1
        else:
            rows[row.id] = row
            report.pulled += 1
    data.habits = [rows[k] for k in sorted(rows)]
    return report

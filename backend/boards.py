"""Three-way reconciliation of Kanban cards without annotating untouched Markdown."""

import re
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from .models import Task, now
from .project_filter import excluded
from .vault import Report

CARD = re.compile(r"^([ \t]*[-*+] \[)([ xX])(\]\s*)(.*)$")
DATE = re.compile(r"(⏳|📅|✅)\ufe0f?\s*(\d{4}-\d{2}-\d{2})")
BLOCK = re.compile(r"\s+\^([\w-]+)\s*$")
STATES = {
    "inbox": "Inbox",
    "next": "Next",
    "later": "Later",
    "waiting": "Waiting",
    "scheduled": "Scheduled",
}
AREAS = {
    "Health": "Body",
    "Money": "Money",
    "Education": "Mind",
    "Personal Growth": "Mind",
    "Car": "Home",
    "Mafia": "People",
    "Documents": "Home",
    "Other": "Home",
}


@dataclass
class Card:
    path: Path
    index: int
    prefix: str
    block: str
    fields: dict


def parse(path, lines):
    column = "Inbox"
    fenced = False
    for i, line in enumerate(lines):
        if line.startswith("%% kanban:settings"):
            break
        if line.startswith(("\x60\x60\x60", "~~~")):
            fenced = not fenced
        if fenced:
            continue
        if line.startswith("## "):
            column = line[3:].strip()
        match = CARD.match(line)
        if not match:
            continue
        prefix, tick, _, content = match.groups()
        block = BLOCK.search(content)
        dates = dict(DATE.findall(content))
        title = DATE.sub("", BLOCK.sub("", content)).strip()
        if not title:
            continue
        done = dates.get("✅", "undated") if tick != " " else None
        scheduled = dates.get("⏳", "")
        status = "Completed" if done else STATES.get(column.lower(), "Next")
        if scheduled and status in ("Inbox", "Next"):
            status = "Scheduled"
        fields = {
            "category": path.stem,
            "column": column,
            "title": title,
            "done": done,
            "scheduled": scheduled,
            "deadline": dates.get("📅", ""),
            "status": status,
        }
        yield Card(path, i, prefix, block[1] if block else "", fields)


def project(task, tz):
    done = task.done
    if done and done.endswith("Z"):
        done = datetime.fromisoformat(done).astimezone(ZoneInfo(tz)).date().isoformat()
    return {
        "title": task.timePrefix + task.title,
        "category": task.category or "Other",
        "column": task.column,
        "done": done,
        "scheduled": task.scheduled,
        "deadline": task.deadline,
        "status": task.status,
    }


def match_cards(cards, previous):
    # First reserve exact copies (including repeated titles), then unique matches.
    matches = {}
    remaining = set(previous)
    for keys in [
        ("block",),
        ("category", "title", "done", "scheduled", "deadline"),
        ("category", "title"),
        ("title",),
        ("category", "index"),
    ]:

        def signature(row, keys=keys):
            return tuple(row[k] for k in keys)

        old = defaultdict(list)
        fresh = defaultdict(list)
        for key in sorted(remaining, key=lambda k: previous[k]["index"]):
            old[signature(previous[key])].append(key)
        for i, card in enumerate(cards):
            if i not in matches:
                fresh[
                    signature({**card.fields, "block": card.block, "index": card.index})
                ].append(i)
        for value, indices in fresh.items():
            ids = old[value]
            if not ids or (keys == ("block",) and not value[0]):
                continue
            if len(keys) < 3 and (len(indices) != 1 or len(ids) != 1):
                continue
            for i, key in zip(indices, ids, strict=False):
                if (
                    cards[i].block
                    and previous[key]["block"]
                    and cards[i].block != previous[key]["block"]
                ):
                    continue
                matches[i] = key
                remaining.remove(key)
    return matches, remaining


def line_for(fields, block, prefix):
    text = prefix + ("x" if fields["done"] else " ") + "] " + fields["title"]
    for icon, key in (("⏳", "scheduled"), ("📅", "deadline"), ("✅", "done")):
        if fields[key] and fields[key] != "undated":
            text += " " + icon + " " + fields[key]
    return text + (" ^" + block if block else "")


def insert(lines, column, text):
    marker = next(
        (i for i, line in enumerate(lines) if line.startswith("%% kanban:settings")),
        len(lines),
    )
    at = next(
        (
            i
            for i, line in enumerate(lines[:marker])
            if line.strip().lower() == "## " + column.lower()
        ),
        None,
    )
    if at is None:
        lines[marker:marker] = ["", "## " + column, "", text, ""]
        return column
    lines[at + 1 : at + 1] = ["", text]
    return lines[at][3:].strip()


def boards(files, data, state):
    root = files.root / "Daily/Goals/Kanban"
    files.check(root)
    if not root.is_dir():
        raise ValueError("Missing boards")
    report = Report()
    previous = state.setdefault("cards", {})
    docs = {}
    endings = {}
    for path in sorted(root.glob("*.md")):
        if path.stem.casefold() == "template":
            continue
        raw = files.read(path)
        endings[path] = "\r\n" if "\r\n" in raw else "\n"
        docs[path] = raw.split(endings[path])
    paths = {p.stem: p for p in docs}
    cards = [
        c
        for p, lines in docs.items()
        for c in parse(p, lines)
        if not excluded(state, title=c.fields["title"])
    ]
    matches, missing = match_cards(cards, previous)
    records = {t.id: t for t in data.tasks if not t.sourcePath}
    # A file may have been written just before a lost database connection.
    # Recover only app-created block IDs belonging to unpublished records.
    unpublished = {
        "orbit-" + key.replace("_", "-"): key for key in records if key not in previous
    }
    tz = data.settings.tz
    additions = []
    for key in missing:
        report.conflicts.append(
            "Missing card · "
            + previous[key]["category"]
            + " · "
            + previous[key]["title"]
        )
    for i, card in enumerate(cards):
        key = matches.get(i)
        fields = card.fields
        if not key and card.block in unpublished:
            key = unpublished.pop(card.block)
            task = records[key]
            expected = project(task, tz)
            if all(
                fields[k] == expected[k]
                for k in ("title", "category", "scheduled", "done", "deadline")
            ):
                task.column = fields["column"]
                task.category = fields["category"]
                fields["status"] = task.status
                previous[key] = {**fields, "block": card.block, "index": card.index}
                report.unchanged += 1
            else:
                report.conflicts.append("Unmatched app card · " + fields["title"])
            continue
        if not key:
            task = Task(**fields, area=AREAS.get(fields["category"], "Craft"))
            data.tasks.append(task)
            key = task.id
            report.pulled += 1
        else:
            task = records.get(key)
            if not task:
                report.conflicts.append("Removed in ORBIT · " + fields["title"])
                continue
            old = previous[key]
            if not task.column and old["block"] == "orbit-" + task.id.replace("_", "-"):
                task.column = old["column"]
                task.category = task.category or old["category"]
            current = project(task, tz)
            # Next and Inbox can both carry a schedule. Do not let a
            # derived status overwrite an explicit choice on the next poll.
            if (
                fields["column"] == old["column"]
                and fields["scheduled"] == old["scheduled"]
                and fields["done"] == old["done"]
            ):
                fields["status"] = old["status"]
            old_fields = {k: old[k] for k in current}
            local_changed = current != old_fields
            remote_changed = fields != old_fields
            if current == fields:
                report.unchanged += 1
            elif local_changed and remote_changed:
                report.conflicts.append("Both edited · " + fields["title"])
                continue
            elif remote_changed:
                applied = fields.copy()
                if fields["done"] == current["done"]:
                    applied["done"] = task.done
                updated = Task.model_validate(
                    {**task.model_dump(), **applied, "timePrefix": "", "updated": now()}
                )
                data.tasks[data.tasks.index(task)] = updated
                report.pulled += 1
            else:
                target = paths.get(current["category"])
                lines = docs[card.path]
                moving = card.path != target or current["status"] != old["status"]
                if (
                    not target
                    or "\n" in task.title
                    or "\r" in task.title
                    or DATE.search(task.title)
                    or (
                        moving
                        and (
                            card.prefix[0].isspace()
                            or (
                                card.index + 1 < len(lines)
                                and lines[card.index + 1].startswith((" ", "\t"))
                            )
                        )
                    )
                ):
                    report.conflicts.append(
                        "Check category or card formatting · " + task.title
                    )
                    continue
                text = line_for(current, card.block, card.prefix)
                if moving:
                    lines[card.index] = None
                    additions.append((task, current, target, text, card.block))
                    continue
                fields = current
                lines[card.index] = text
                report.pushed += 1
        previous[key] = {**fields, "block": card.block, "index": card.index}
    for task in records.values():
        if task.id in previous or task.id not in unpublished.values():
            continue
        fields = project(task, tz)
        target = paths.get(fields["category"])
        if not target or re.search(r"[\r\n]", task.title) or DATE.search(task.title):
            report.conflicts.append("Check category or title · " + task.title)
            continue
        block = "orbit-" + task.id.replace("_", "-")
        additions.append((task, fields, target, line_for(fields, block, "- ["), block))
    for path, lines in docs.items():
        docs[path] = [line for line in lines if line is not None]
    for task, fields, path, text, block in additions:
        status = fields["status"]
        column = {"Completed": "Archive", "Scheduled": "Next"}.get(status, status)
        task.column = fields["column"] = insert(docs[path], column, text)
        task.category = fields["category"]
        previous[task.id] = {**fields, "block": block, "index": -1}
        report.pushed += 1
    if report.pushed:
        for path, lines in docs.items():
            files.stage(path, endings[path].join(lines))
    return report

"""Write one explicit planner edit without reconciling unrelated vault changes."""

import re

from . import db
from .boards import BLOCK, CARD, DATE, insert, line_for, parse, project
from .models import PREFIX
from .vault import Files


def schedule_line(line, task):
    """Keep tags, indentation, deadline, block ID and other Markdown in place."""
    match = CARD.match(line)
    if not match:
        raise ValueError("Missing task")
    body = match[4]
    body = task.timePrefix + PREFIX.sub("", body, count=1)
    scheduled = [m for m in DATE.finditer(body) if m[1] == "⏳"]
    if len(scheduled) > 1:
        raise ValueError("Ambiguous schedule")
    if scheduled:
        m = scheduled[0]
        if task.scheduled:
            body = body[: m.start(2)] + task.scheduled + body[m.end(2) :]
        else:
            body = body[: m.start()].rstrip() + body[m.end() :]
    elif task.scheduled:
        block = BLOCK.search(body)
        at = block.start() if block else len(body.rstrip())
        body = body[:at] + " ⏳ " + task.scheduled + body[at:]
    return line[: match.start(4)] + body


def stage_time(files, state, task, tz):
    if task.done:
        raise ValueError("Archived task")
    registry = (
        state.get("documents", {}).get(task.sourcePath, {})
        if task.sourcePath
        else state.setdefault("cards", {})
    )
    old = registry.get(task.id)
    current = project(task, tz)
    if task.sourcePath:
        if not old:
            raise ValueError("Unknown source")
        path = files.root / task.sourcePath
    else:
        root = files.root / "Daily/Goals/Kanban"
        files.check(root)
        category = old["category"] if old else current["category"]
        path = next(
            (
                p
                for p in root.glob("*.md")
                if p.stem == category and p.stem.casefold() != "template"
            ),
            None,
        )
        if not path:
            raise ValueError("Board unavailable")
    raw = files.read(path)
    eol = "\r\n" if "\r\n" in raw else "\n"
    lines = raw.split(eol)
    cards = list(parse(path, lines))
    if not old:
        block = "orbit-" + task.id.replace("_", "-")
        if (
            any(c.block == block for c in cards)
            or re.search(r"[\r\n]", task.title)
            or DATE.search(task.title)
            or BLOCK.search(task.title)
        ):
            raise ValueError("Check app task")
        column = "Next" if task.status == "Scheduled" else task.status
        current["column"] = insert(lines, column, line_for(current, block, "- ["))
        registry[task.id] = {**current, "index": -1, "block": block}
    else:
        # A line number alone cannot safely identify a renamed or moved card.
        keys = ("title", "done", "scheduled", "deadline", "column")
        matches = [
            c
            for c in cards
            if c.block == old["block"] and all(c.fields[k] == old[k] for k in keys)
        ]
        if len(matches) != 1:
            raise ValueError("Card changed or ambiguous")
        card = matches[0]
        lines[card.index] = schedule_line(lines[card.index], task)
        updated = next(c for c in parse(path, lines) if c.index == card.index)
        if updated.fields["scheduled"] != task.scheduled or PREFIX.sub(
            "", updated.fields["title"]
        ) != PREFIX.sub("", old["title"]):
            raise ValueError("Unsupported formatting")
        old.update(
            title=updated.fields["title"],
            scheduled=task.scheduled,
            index=card.index,
            status=task.status,
        )
    files.stage(path, eol.join(lines))


def push_time(conn, task, tz):
    state = db.state(conn, "tasks")
    try:
        files = Files(db.Config().orbit_vault)
        stage_time(files, state, task, tz)
        files.commit()
    except (OSError, ValueError, StopIteration):
        return "pending"
    db.remember(conn, "tasks", state)
    return "synced"

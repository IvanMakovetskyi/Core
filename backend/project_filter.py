"""Exclude selected vault projects without changing their Markdown files."""

import re


def excluded(state, path="", title=""):
    # Match a complete project directory or a standalone project navigation card.
    if not path:
        match = re.fullmatch(r"\[\[(Projects/[^\]|]+)(?:\|[^\]]*)?\]\]", title, re.I)
        if not match:
            return False
        path = match[1]
    return any(
        path.casefold().startswith(f"projects/{name.casefold()}/")
        for name in state.get("excludedProjects", [])
    )


def exclude_projects(data, state, names):
    state["excludedProjects"] = sorted(
        set(state.get("excludedProjects", [])) | set(names)
    )
    removed = {t.id for t in data.tasks if excluded(state, t.sourcePath, t.title)}
    if (
        any(
            removed.intersection(t.dependencies)
            for t in data.tasks
            if t.id not in removed
        )
        or any(r.condition in removed for r in data.reminders)
        or any(e.task in removed for e in data.events + data.sessions)
        or (data.timer and data.timer.task in removed)
    ):
        raise ValueError("Resolve linked records before removing tasks")
    data.tasks = [t for t in data.tasks if t.id not in removed]
    for key in removed:
        state.get("cards", {}).pop(key, None)
    state["documents"] = {
        name: rows
        for name, rows in state.get("documents", {}).items()
        if not excluded(state, path=name)
    }
    return removed

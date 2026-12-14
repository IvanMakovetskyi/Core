"""Synchronize checkboxes in regular vault notes without moving or appending lines."""

import re

from .boards import DATE, line_for, match_cards, parse, project
from .models import Task, now
from .project_filter import excluded

EXCLUDED = {"template", "templates", "tamplates", "kanban"}


def documents(files, data, state, report):
    registry = state.setdefault("documents", {})
    existing = {t.id: i for i, t in enumerate(data.tasks)}
    scanned = set()
    for path in sorted(files.root.rglob("*.md")):
        relative = path.relative_to(files.root)
        if any(
            part.startswith(".") or part.casefold() in EXCLUDED
            for part in relative.parts
        ):
            continue
        if path.stem.lower() == "template" or path.is_symlink():
            continue
        name = relative.as_posix()
        if excluded(state, path=name):
            continue
        scanned.add(name)
        raw = files.read(path)
        if name not in registry and not re.search(
            r"^[ \t]*[-*+] \[[ xX]\]", raw, re.MULTILINE
        ):
            continue
        eol = "\r\n" if "\r\n" in raw else "\n"
        lines = raw.split(eol)
        cards = list(parse(path, lines))
        previous = registry.setdefault(name, {})
        category = (
            relative.parts[1]
            if len(relative.parts) > 2 and relative.parts[0] == "Projects"
            else path.stem
        )
        for card in cards:
            card.fields["category"] = category
        matches, missing = match_cards(cards, previous)
        if missing:
            report.conflicts.append(f"{name} · {len(missing)} missing tasks")
        dirty = False
        for i, card in enumerate(cards):
            key = matches.get(i)
            fields = card.fields
            if not key:
                task = Task(**fields, sourcePath=name)
                data.tasks.append(task)
                key = task.id
                report.pulled += 1
            elif key not in existing:
                report.conflicts.append("Removed in ORBIT · " + name)
                continue
            else:
                task = data.tasks[existing[key]]
                old = previous[key]
                current = project(task, data.settings.tz)
                # A plain checkbox only records the open/closed state.
                common = ("title", "done", "scheduled", "deadline")

                def projection(row, keys=common):
                    return tuple(row[k] for k in keys)

                if projection(fields) == projection(current):
                    report.unchanged += 1
                elif projection(current) == projection(old):
                    if fields["done"] == old["done"]:
                        fields["done"] = task.done
                        fields["status"] = task.status
                    data.tasks[existing[key]] = Task.model_validate(
                        {
                            **task.model_dump(),
                            **fields,
                            "timePrefix": "",
                            "updated": now(),
                        }
                    )
                    fields = project(data.tasks[existing[key]], data.settings.tz)
                    report.pulled += 1
                elif (
                    projection(fields) == projection(old)
                    and relative.parts[0] not in ("Notes", "Daily")
                    and not re.search(r"[\r\n]", task.title)
                    and not DATE.search(task.title)
                ):
                    lines[card.index] = line_for(current, card.block, card.prefix)
                    fields = current
                    dirty = True
                    report.pushed += 1
                else:
                    report.conflicts.append("Check both copies · " + name)
                    continue
            previous[key] = {**fields, "index": card.index, "block": card.block}
        if dirty:
            files.stage(path, eol.join(lines))
    for name in registry.keys() - scanned:
        report.conflicts.append("Missing document · " + name)

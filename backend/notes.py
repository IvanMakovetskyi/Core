"""Sync Markdown bodies and titles. Preserve arbitrary YAML and file names."""

import hashlib
import re

from .models import Note, now
from .vault import Report


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def split(raw, path):
    # Keep the original front matter opaque, including comments, quotes and ordering.
    prefix = re.match(r"^\ufeff?(?:---\r?\n.*?\r?\n---(?:\r?\n|$))?", raw, re.DOTALL)[0]
    body = raw[len(prefix) :].replace("\r\n", "\n")
    heading = re.match(r"^# ([^\n]+)(?:\n\n?|\Z)", body)
    if heading and heading[1].strip():
        return prefix, heading[1].strip(), body[heading.end() :], True
    return prefix, path.stem, body, False


def signature(title, body):
    return digest(title + "\0" + body)


def notes(files, data, state):
    root = files.root / "Notes"
    files.check(root)
    root.mkdir(exist_ok=True)
    report = Report()
    previous = state.setdefault("notes", {})
    records = {n.id: n for n in data.notes}
    paths = {p.relative_to(root).as_posix(): p for p in root.rglob("*.md")}
    by_path = {v["path"]: k for k, v in previous.items()}
    missing = set(by_path) - set(paths)
    for name, path in paths.items():
        raw = files.read(path)
        prefix, title, body, heading = split(raw, path)
        disk = signature(title, body)
        key = by_path.get(name)
        if not key:
            candidates = [
                p for p in missing if previous[by_path[p]]["raw"] == digest(raw)
            ]
            if len(candidates) == 1:
                key = by_path[candidates[0]]
                missing.remove(candidates[0])
        if not key:
            # Reconcile identical copies on first contact or after an
            # interrupted file commit without creating a second copy.
            candidates = [
                n.id
                for n in records.values()
                if n.id not in previous and (n.title, n.body) == (title, body)
            ]
            if len(candidates) == 1:
                previous[candidates[0]] = {
                    "path": name,
                    "content": disk,
                    "raw": digest(raw),
                }
                report.unchanged += 1
                continue
            note = Note(
                title=title, body=body, source="Obsidian", collection=path.parent.name
            )
            data.notes.append(note)
            key = note.id
            report.pulled += 1
        else:
            note = records.get(key)
            if not note:
                report.conflicts.append("Removed in ORBIT · " + name)
                continue
            old = previous[key]["content"]
            current = signature(note.title, note.body)
            if disk == current:
                report.unchanged += 1
            elif old == current:
                note.title, note.body, note.updated = title, body, now()
                report.pulled += 1
            elif old == disk:
                eol = "\r\n" if "\r\n" in raw else "\n"
                include_title = (
                    heading
                    or note.title != path.stem
                    or note.body.startswith(("# ", "---"))
                )
                text = ("# " + note.title + "\n\n" if include_title else "") + note.body
                raw = prefix + text.replace("\n", eol)
                if split(raw, path)[1:3] != (note.title, note.body):
                    report.conflicts.append("Check Markdown heading · " + name)
                    continue
                files.stage(path, raw)
                report.pushed += 1
                disk = current
            else:
                report.conflicts.append("Both edited · " + name)
                continue
        previous[key] = {"path": name, "content": disk, "raw": digest(raw)}
    for name in missing:
        report.conflicts.append("Missing note · " + name)
    for key, note in records.items():
        if key in previous:
            continue
        stem = (
            re.sub(r'[<>:"/\\|?*\x00-\x1f]', "-", note.title)[:96].strip(" .") or "Note"
        )
        if re.fullmatch(r"(?i)(con|prn|aux|nul|com\d|lpt\d)(\..*)?", stem):
            stem = "_" + stem
        path = root / (stem + ".md")
        if path.exists() or path in files.pending:
            path = root / (stem + "-" + key[:12] + ".md")
        if (
            path.exists()
            or path in files.pending
            or "\n" in note.title
            or "\r" in note.title
        ):
            report.conflicts.append("Check file name · " + note.title)
            continue
        raw = "# " + note.title + "\n\n" + note.body
        files.read(path)
        files.stage(path, raw)
        previous[key] = {
            "path": path.name,
            "content": signature(note.title, note.body),
            "raw": digest(raw),
        }
        report.pushed += 1
    return report

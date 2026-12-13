"""Filesystem and transaction boundary shared by the desktop sync commands."""

import os
from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import uuid4

from . import db
from .models import Model, now


class Report(Model):
    pulled: int = 0
    pushed: int = 0
    unchanged: int = 0
    conflicts: list[str] = []


class Files:
    def __init__(self, root: Path, backup=Path(".local/vault-history")):
        self.root = root.resolve(strict=True)
        self.backup = backup / uuid4().hex
        self.original = {}
        self.pending = {}

    def check(self, path):
        if (
            not path.resolve().is_relative_to(self.root)
            or path.resolve() != path.absolute()
        ):
            raise ValueError("Path outside sync root or linked file")

    def read(self, path):
        self.check(path)
        content = path.read_bytes() if path.exists() else None
        self.original[path] = content
        return (content or b"").decode("utf-8")

    def stage(self, path, content):
        self.check(path)
        if content.encode() != self.original[path]:
            self.pending[path] = content.encode()

    def commit(self):
        for path, content in self.pending.items():
            self.check(path)
            old = self.original[path]
            if old is not None:
                backup = self.backup / path.relative_to(self.root)
                backup.parent.mkdir(parents=True, exist_ok=True)
                backup.write_bytes(old)
            with NamedTemporaryFile(dir=path.parent, delete=False, suffix=".tmp") as f:
                tmp = Path(f.name)
                f.write(content)
            try:
                if old is None:
                    os.link(tmp, path)
                elif path.read_bytes() == old:
                    tmp.replace(path)
                else:
                    raise ValueError("File changed while syncing. Retry.")
            finally:
                tmp.unlink(missing_ok=True)


def run(kind):
    from .boards import boards
    from .diary import diary
    from .notes import notes
    from .vault_tasks import documents

    handlers = {"tasks": boards, "notes": notes, "habits": diary}
    config = db.Config()
    files = Files(config.orbit_vault)
    with db.engine().begin() as conn:
        revision, data = db.read(conn, lock=True)
        before = data.model_dump()
        state = db.state(conn, kind)
        report = handlers[kind](files, data, state)
        if kind == "tasks":
            documents(files, data, state, report)
            data.place_tasks()
        if before != data.model_dump():
            db.write(conn, revision, data)
        state.update(lastSync=now(), report=report.model_dump())
        db.remember(conn, kind, state)
        files.commit()
        return report

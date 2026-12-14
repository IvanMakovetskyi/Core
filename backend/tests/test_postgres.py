"""Opt-in PostgreSQL integration test. DDL uses a rolled-back, unique schema."""

import importlib
import os
from datetime import datetime
from uuid import uuid4

import pytest
from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy import select, text

from backend import db
from backend.models import Reminder, Task, Workspace


@pytest.mark.skipif(not os.getenv("ORBIT_TEST_POSTGRES"), reason="needs PostgreSQL")
def test_migration_and_delivery_query():
    migration = importlib.import_module("backend.migrations.versions.002_records")
    stamp = "2026-12-12T10:00:00.000Z"
    task = Task(title="Test", subtasks=[{"title": "child", "done": False}])
    data = Workspace(
        tasks=[task],
        reminders=[
            Reminder(title="Due", at=stamp, anchor=stamp, condition=task.id),
            Reminder(title="Orphan", at=stamp, anchor=stamp, condition="missing"),
            Reminder(title="Closed", at=stamp, anchor=stamp, done=True),
            Reminder(title="Future", at="2026-12-12T11:00:00.000Z", anchor=stamp),
        ],
    )
    with db.engine().connect() as conn:
        name = "orbit_test_" + uuid4().hex
        conn.execute(text(f"CREATE SCHEMA {name}"))
        conn.execute(text(f"SET LOCAL search_path TO {name}"))
        with Operations.context(MigrationContext.configure(conn)):
            importlib.import_module(
                "backend.migrations.versions.001_workspace"
            ).upgrade()
            conn.execute(
                db.workspace.insert().values(id=1, revision=7, data=data.model_dump())
            )
            migration.upgrade()
            assert db.read(conn) == (7, data)
            assert not db.COLLECTIONS.intersection(
                conn.scalar(select(db.workspace.c.data))
            )
            instant = datetime.fromisoformat(stamp)
            assert db.due_reminders(conn, instant) == data.reminders[:1]
            task.done = "undated"
            task.status = "Completed"
            assert db.write(conn, 6, data) is None
            assert db.read(conn)[1] != data
            assert db.write(conn, 7, data) == 8
            assert not db.due_reminders(conn, instant)
            data.tasks.clear()
            data.reminders.pop()
            assert db.write(conn, 8, data) == 9
            assert db.read(conn)[1] == data
            assert not conn.execute(select(db.records.subtasks)).all()
            migration.downgrade()
            assert conn.scalar(select(db.workspace.c.data)) == data.model_dump()
        conn.rollback()

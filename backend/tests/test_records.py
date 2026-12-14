from datetime import date, datetime

from backend import records_v2 as records
from backend.models import Reminder, Task, Workspace


def test_relational_roundtrip():
    stamp = "2026-12-14T03:00:00.000Z"
    items = [
        Task(
            title="22:00 - 00:20 Plan",
            scheduled="2026-12-13",
            subtasks=[
                {"title": "Draft", "done": True},
                {"title": "Review", "done": False},
            ],
            notes=["a"],
            dependencies=["b"],
            done=stamp,
            status="Completed",
        ),
        Task(title="From vault", done="2026-10-01", status="Completed"),
        Task(title="Checked", done="undated", status="Completed"),
        Task(title="Pending"),
    ]
    data = Workspace(
        tasks=items,
        reminders=[
            Reminder(title="Wake", at=stamp, anchor=stamp, condition=items[0].id)
        ],
    )
    payload = data.model_dump(include={"tasks", "reminders"})
    rows = records.encode(payload)
    assert rows[records.tasks][0]["scheduled"] == date(2026, 12, 13)
    assert rows[records.reminders][0]["at"] == datetime.fromisoformat(stamp)
    assert rows[records.subtasks][1]["position"] == 1
    assert records.decode(rows) == payload

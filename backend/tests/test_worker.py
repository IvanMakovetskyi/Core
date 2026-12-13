import pytest
from pydantic import ValidationError

from backend.models import Workspace
from backend.worker import due, receive


def test_admin_only_and_dedup():
    d = Workspace()
    msg = {"chat": {"id": 10, "type": "private"}, "from": {"id": 10}, "date": 100}
    for i, body in enumerate(["hello", "/task coffee", "/remind 5m tea"]):
        update = {"update_id": i, "message": {**msg, "text": body}}
        receive(d, update, 9)
        assert not d.reminders
        for _ in range(2):
            receive(d, update, 10)
    assert len(d.tasks) == len(d.captures) == len(d.reminders) == 1
    r = d.reminders[0]
    assert r.at == "1970-01-01T00:06:40.000Z"
    assert list(due(d, {})) == [r]
    assert not list(due(d, {r.id: r.at}))
    r.condition = "missing"
    assert not list(due(d, {}))


def test_boundary():
    with pytest.raises(ValidationError):
        Workspace(settings={"telegram_bot_token": "x"})
    with pytest.raises(ValidationError):
        Workspace(tasks=[{"title": "x", "scheduled": "2026-02-30"}])
    with pytest.raises(ValidationError):
        Workspace(settings={"tz": "missing"})


def test_menu_prompt_paging_and_bad_commands():
    from backend.models import Task

    data = Workspace(tasks=[Task(title=f"Read {i}") for i in range(9)])
    state = {}

    def send(body):
        msg = {
            "chat": {"id": 10, "type": "private"},
            "from": {"id": 10},
            "date": 1767308400,
            "text": body,
        }
        return receive(
            data,
            {"message": msg, "update_id": len(data.reminders) + len(data.tasks)},
            10,
            state,
        )

    assert send("/start")["reply_markup"]["inline_keyboard"]
    assert "Open" in send("/tasks")["text"]
    assert "Read 8" in send("/tasks Read 8")["text"]
    assert "Unknown" in send("/oops")["text"]
    send("/task@Orbit_bot")
    send("Write")
    assert data.tasks[0].title == "Write"
    send("/remind bad")
    send("2027-01-01 12:30 Read")
    assert data.reminders[0].at == "2027-01-01T20:30:00.000Z"
    assert not data.captures


def test_notification_buttons_check_admin_and_occurrence():
    from backend.bot import occurrence
    from backend.models import Reminder

    r = Reminder(
        title="Stand", at="2026-01-09T12:00:00Z", anchor="2026-01-09T12:00:00Z"
    )
    d = Workspace(reminders=[r])
    key = occurrence(r)
    callback = {
        "callback_query": {
            "from": {"id": 10},
            "message": {"chat": {"id": 10, "type": "private"}},
            "data": "snooze:" + key,
        }
    }
    assert receive(d, callback, 11) is None
    assert "Snoozed" in receive(d, callback, 10)["text"]
    assert "changed" in receive(d, callback, 10)["text"]
    callback["callback_query"]["data"] = "ack:" + occurrence(r)
    receive(d, callback, 10)
    assert r.done and len(d.history) == 2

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

from contextlib import nullcontext
from copy import deepcopy
from types import SimpleNamespace

import pytest

from backend import worker
from backend.bot import occurrence
from backend.models import Reminder, Workspace


def test_failed_send_retries_and_delivers_once(monkeypatch):
    stamp = "2026-01-01T00:00:00Z"
    ring = Reminder(title="Stretch", at=stamp, anchor=stamp, notified=True)
    data = Workspace(reminders=[ring])
    store = {"delivery": {"enabled": True}, "telegram": {}}
    calls = []

    def transport(client, config, method, **kwargs):
        calls.append((method, kwargs))
        if len(calls) == 1:
            raise RuntimeError("offline")
        return {"message_id": len(calls), "chat": {"id": 10}}

    monkeypatch.setattr(worker, "telegram", transport)
    monkeypatch.setattr(worker.db, "engine", lambda: SimpleNamespace(begin=nullcontext))
    monkeypatch.setattr(worker.db, "state", lambda _, key: deepcopy(store[key]))
    monkeypatch.setattr(
        worker.db, "remember", lambda _, key, val: store.update({key: val})
    )
    monkeypatch.setattr(worker.db, "read", lambda _: (1, data))
    config = SimpleNamespace(admin_telegram_id=10)
    with pytest.raises(RuntimeError):
        worker.deliver(None, config)
    assert not store["telegram"]
    assert worker.deliver(None, config)
    assert not worker.deliver(None, config)
    assert len(calls) == 2
    method, params = calls[-1]
    assert method == "sendMessage" and params["chat_id"] == 10
    assert params["text"].endswith("Stretch")
    key = occurrence(ring)
    assert params["reply_markup"] == {
        "inline_keyboard": [
            [
                {"text": "Acknowledge", "callback_data": "ack:" + key},
                {"text": "Snooze 10 min", "callback_data": "snooze:" + key},
            ],
            [{"text": "All Rings", "callback_data": "rings"}],
        ]
    }
    receipt = store["telegram"]["lastReceipt"]
    assert receipt["id"] == ring.id and receipt["at"] == stamp
    assert receipt["messageId"] == 2 and receipt["adminChat"]
    assert receipt["acceptedAt"]
    ring.at = "2026-01-01T00:10:00Z"
    assert worker.deliver(None, config)
    store["delivery"]["enabled"] = False
    ring.at = "2026-01-01T00:20:00Z"
    assert not worker.deliver(None, config)

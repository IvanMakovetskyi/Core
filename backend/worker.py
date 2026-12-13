"""Run one worker per bot. Never log HTTP URLs, message bodies or DB parameters."""

import logging
import re
import time
from datetime import UTC, datetime, timedelta

import httpx
from sqlalchemy import text

from . import db
from .models import Capture, Reminder, Task, now

logging.getLogger("httpx").setLevel(logging.WARNING)


def receive(data, update, admin):
    msg = update.get("message", {})
    chat = msg.get("chat", {})
    if (
        chat.get("type") != "private"
        or chat.get("id") != admin
        or msg.get("from", {}).get("id") != admin
    ):
        return
    body = (msg.get("text") or msg.get("caption") or "").strip()
    if not body or body == "/start":
        return
    key = f"telegram_{update['update_id']}"
    if any(row.id == key for row in data.tasks + data.captures + data.reminders):
        return
    stamp = datetime.fromtimestamp(msg["date"], UTC)
    attrs = dict(id=key, created=stamp.isoformat().replace("+00:00", "Z"))
    reminder = re.fullmatch(r"/remind\s+([1-9]\d{0,4})([mhd])\s+(.+)", body, re.S)
    if reminder:
        amount, unit, title = reminder.groups()
        at = (
            (
                stamp
                + timedelta(minutes=int(amount) * {"m": 1, "h": 60, "d": 1440}[unit])
            )
            .isoformat(timespec="milliseconds")
            .replace("+00:00", "Z")
        )
        data.reminders.insert(
            0, Reminder(**attrs, title=title.strip(), at=at, anchor=at)
        )
    elif body.startswith("/task "):
        data.tasks.insert(0, Task(**attrs, title=body[6:].strip()))
    else:
        title = body.removeprefix("/note ").strip()
        data.captures.insert(
            0,
            Capture(
                **attrs,
                title=title,
                source="Telegram",
                kind="Link" if title.startswith(("https://", "http://")) else "Text",
            ),
        )


def telegram(client, config, method, **args):
    url = (
        "https://api.telegram.org/bot"
        + config.telegram_bot_token.get_secret_value()
        + "/"
        + method
    )
    result = client.post(url, json=args, timeout=25).json()
    if not result.get("ok"):
        raise RuntimeError("Telegram request failed")
    return result["result"]


def poll(client, config):
    with db.engine().connect() as conn:
        cursor = db.state(conn, "telegram").get("offset", 0)
    updates = telegram(
        client,
        config,
        "getUpdates",
        offset=cursor,
        timeout=10,
        allowed_updates=["message"],
    )
    with db.engine().begin() as conn:
        state = db.state(conn, "telegram")
        if updates:
            revision, data = db.read(conn, lock=True)
            for update in updates:
                receive(data, update, config.admin_telegram_id)
            db.write(conn, revision, data)
            state["offset"] = updates[-1]["update_id"] + 1
        db.remember(conn, "telegram", {**state, "lastPoll": now()})


def due(data, sent):
    open_tasks = {t.id for t in data.tasks if not t.done}
    for r in data.reminders:
        if (
            not r.done
            and datetime.fromisoformat(r.at) <= datetime.now(UTC)
            and (not r.condition or r.condition in open_tasks)
            and sent.get(r.id) != r.at
        ):
            yield r


def deliver(client, config):
    with db.engine().begin() as conn:
        state = db.state(conn, "telegram")
        if not db.state(conn, "delivery").get("enabled"):
            return
        _, data = db.read(conn)
        sent = state.setdefault("sent", {})
        for r in due(data, sent):
            telegram(
                client,
                config,
                "sendMessage",
                chat_id=config.admin_telegram_id,
                text=("ORBIT · " + r.title)[:4000],
            )
            sent[r.id] = r.at
            db.remember(conn, "telegram", state)
            # Commit each successful occurrence before attempting another.
            break


def main():
    config = db.Config()
    if not config.telegram_bot_token or not config.admin_telegram_id:
        raise SystemExit("Telegram is not configured")
    db.initialize()
    with httpx.Client() as client:
        while True:
            try:
                # Session locks survive a pooled client's disconnect. Keep the
                # guard for one poll cycle and release it on commit or rollback.
                with db.engine().begin() as guard:
                    if not guard.scalar(
                        text("select pg_try_advisory_xact_lock(84712910)")
                    ):
                        raise SystemExit("Worker already running")
                    poll(client, config)
                    deliver(client, config)
            except Exception as exc:
                logging.warning("Telegram paused (%s), retrying", type(exc).__name__)
                time.sleep(15)


if __name__ == "__main__":
    main()

"""Run one worker per bot. Never log HTTP URLs, message bodies or DB parameters."""

import logging
import time
from datetime import UTC, datetime

import httpx
from sqlalchemy import text

from . import db
from .bot import COMMANDS, receive, reply, ring_buttons
from .models import now

logging.getLogger("httpx").setLevel(logging.WARNING)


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


def register(client, config):
    telegram(
        client,
        config,
        "setMyCommands",
        scope={"type": "chat", "chat_id": config.admin_telegram_id},
        commands=[{"command": k, "description": v} for k, v in COMMANDS.items()],
    )
    telegram(
        client,
        config,
        "setChatMenuButton",
        chat_id=config.admin_telegram_id,
        menu_button={"type": "commands"},
    )


def poll(client, config):
    with db.engine().connect() as conn:
        cursor = db.state(conn, "telegram").get("offset", 0)
    updates = telegram(
        client,
        config,
        "getUpdates",
        offset=cursor,
        timeout=3,
        allowed_updates=["message", "callback_query"],
    )
    for update in updates:
        if callback := update.get("callback_query"):
            try:
                telegram(
                    client,
                    config,
                    "answerCallbackQuery",
                    callback_query_id=callback["id"],
                )
            except (RuntimeError, httpx.HTTPError):
                logging.warning("Telegram button expired")
    with db.engine().begin() as conn:
        state = db.state(conn, "telegram")
        if updates:
            revision, data = db.read(conn, lock=True)
            before = data.model_dump()
            for update in updates:
                if update["update_id"] < state.get("offset", 0):
                    continue
                result = receive(data, update, config.admin_telegram_id, state)
                if result:
                    state.setdefault("replies", []).append(result)
                state["offset"] = update["update_id"] + 1
            if data.model_dump() != before:
                db.write(conn, revision, data)
        db.remember(conn, "telegram", {**state, "lastPoll": now()})
        size = len(state.get("replies", []))
    for _ in range(min(size, 10)):
        with db.engine().begin() as conn:
            state = db.state(conn, "telegram")
            answer = state["replies"].pop(0)
            telegram(
                client,
                config,
                "sendMessage",
                chat_id=config.admin_telegram_id,
                **answer,
            )
            db.remember(conn, "telegram", state)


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
            message = telegram(
                client,
                config,
                "sendMessage",
                chat_id=config.admin_telegram_id,
                **reply("🔔 ORBIT · " + r.title, ring_buttons(r)),
            )
            sent[r.id] = r.at
            state["lastReceipt"] = {
                "id": r.id,
                "at": r.at,
                "messageId": message["message_id"],
                "acceptedAt": now(),
                "adminChat": message["chat"]["id"] == config.admin_telegram_id,
            }
            db.remember(conn, "telegram", state)
            # Commit each successful occurrence before attempting another.
            return True
    return False


def main():
    config = db.Config()
    if not config.telegram_bot_token or not config.admin_telegram_id:
        raise SystemExit("Telegram is not configured")
    db.initialize()
    with httpx.Client() as client:
        registered = False
        while True:
            try:
                # Session locks survive a pooled client's disconnect. Keep the
                # guard for one poll cycle and release it on commit or rollback.
                with db.engine().begin() as guard:
                    if not guard.scalar(
                        text("select pg_try_advisory_xact_lock(84712910)")
                    ):
                        raise SystemExit("Worker already running")
                    if not registered:
                        try:
                            register(client, config)
                            registered = True
                        except (RuntimeError, httpx.HTTPError):
                            logging.warning("Could not register bot menu")
                    try:
                        for _ in range(5):
                            if not deliver(client, config):
                                break
                    except (RuntimeError, httpx.HTTPError):
                        logging.warning("Ring delivery failed. Will retry.")
                    poll(client, config)
            except Exception as exc:
                logging.warning("Telegram paused (%s), retrying", type(exc).__name__)
                time.sleep(15)


if __name__ == "__main__":
    main()

from functools import lru_cache
from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import (
    Column,
    Integer,
    MetaData,
    String,
    Table,
    create_engine,
    select,
    update,
)
from sqlalchemy.dialects.postgresql import JSONB, insert
from sqlalchemy.engine import make_url

from . import records_v2 as records
from .models import Reminder, Workspace


class Config(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", extra="ignore", hide_input_in_errors=True
    )
    database_url: SecretStr
    telegram_bot_token: SecretStr | None = None
    admin_telegram_id: int | None = None
    orbit_vault: Path = Path("C:/Ivan's Vault")


@lru_cache
def engine():
    url = make_url(Config().database_url.get_secret_value())
    if url.get_backend_name() != "postgresql":
        raise RuntimeError("PostgreSQL required")
    return create_engine(
        url.set(drivername="postgresql+psycopg"),
        pool_pre_ping=True,
        hide_parameters=True,
        connect_args={"connect_timeout": 10, "prepare_threshold": None},
    )


metadata = MetaData()
for table in records.metadata.sorted_tables:
    table.to_metadata(metadata)

COLLECTIONS = {"tasks", "reminders"}
workspace = Table(
    "orbit_workspace",
    metadata,
    Column("id", Integer, primary_key=True),
    Column("revision", Integer, nullable=False),
    Column("data", JSONB, nullable=False),
)
connectors = Table(
    "orbit_connectors",
    metadata,
    Column("name", String, primary_key=True),
    Column("state", JSONB, nullable=False),
)


def initialize():
    with engine().begin() as conn:
        conn.execute(
            insert(workspace)
            .values(id=1, revision=1, data=Workspace().model_dump(exclude=COLLECTIONS))
            .on_conflict_do_nothing()
        )


def read(conn, lock=False):
    q = select(workspace.c.revision, workspace.c.data).where(workspace.c.id == 1)
    # Writers always lock the revision first. Hold a shared lock across all
    # collection reads so a concurrent commit cannot mix revisions.
    revision, data = conn.execute(q.with_for_update(read=not lock)).one()
    return revision, Workspace.model_validate(
        {**data, **records.decode(records.fetch(conn))}
    )


def write(conn, revision, data):
    data.place_tasks()
    next_revision = conn.scalar(
        update(workspace)
        .where(workspace.c.id == 1, workspace.c.revision == revision)
        .values(revision=revision + 1, data=data.model_dump(exclude=COLLECTIONS))
        .returning(workspace.c.revision)
    )
    if next_revision is not None:
        records.store(conn, data.model_dump(include=COLLECTIONS))
    return next_revision


def due_reminders(conn, instant):
    """Avoid holding a workspace lock during a Telegram network request."""
    r, t = records.reminders, records.tasks
    open_task = (
        select(t.c.id)
        .where(
            t.c.id == r.c.condition,
            t.c.completed_at.is_(None),
            t.c.completed_on.is_(None),
            ~t.c.completed_undated,
        )
        .exists()
    )
    query = (
        select(r)
        .where(~r.c.done, r.c.at <= instant, (r.c.condition == "") | open_task)
        .order_by(r.c.at, r.c.position)
    )
    rows = {r: conn.execute(query).mappings().all(), t: [], records.subtasks: []}
    return [Reminder.model_validate(item) for item in records.decode(rows)["reminders"]]


def state(conn, name):
    return (
        conn.scalar(select(connectors.c.state).where(connectors.c.name == name)) or {}
    )


def remember(conn, name, value):
    stmt = insert(connectors).values(name=name, state=value)
    conn.execute(
        stmt.on_conflict_do_update(
            index_elements=["name"], set_={"state": stmt.excluded.state}
        )
    )

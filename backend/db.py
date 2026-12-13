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

from .models import Workspace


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
            .values(id=1, revision=1, data=Workspace().model_dump())
            .on_conflict_do_nothing()
        )


def read(conn, lock=False):
    q = select(workspace.c.revision, workspace.c.data).where(workspace.c.id == 1)
    revision, data = conn.execute(q.with_for_update() if lock else q).one()
    return revision, Workspace.model_validate(data)


def write(conn, revision, data):
    data.place_tasks()
    return conn.scalar(
        update(workspace)
        .where(workspace.c.id == 1, workspace.c.revision == revision)
        .values(revision=revision + 1, data=data.model_dump())
        .returning(workspace.c.revision)
    )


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

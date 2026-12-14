"""Move task, subtask and reminder rows out of the single-user workspace."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

from backend import records_v2 as records

revision = "002_records"
down_revision = "001_workspace"

workspace = sa.table(
    "orbit_workspace", sa.column("id", sa.Integer), sa.column("data", JSONB)
)


def upgrade():
    conn = op.get_bind()
    # Prevent a stale writer from reintroducing JSON collections during cutover.
    conn.execute(sa.text("LOCK TABLE orbit_workspace IN ACCESS EXCLUSIVE MODE"))
    records.metadata.create_all(conn, checkfirst=False)
    for key, data in conn.execute(sa.select(workspace)):
        if key != 1:
            raise ValueError("Expected single ORBIT workspace")
        payload = {name: data.pop(name, []) for name in ("tasks", "reminders")}
        for task in payload["tasks"]:
            for field in (
                "sourcePath",
                "category",
                "column",
                "timePrefix",
                "startsAt",
                "endsAt",
            ):
                task.setdefault(field, None if field.endswith("At") else "")
        records.store(conn, payload, initial=True)
        if records.encode(payload) != records.encode(
            records.decode(records.fetch(conn))
        ):
            raise ValueError("Record migration failed round-trip verification")
        conn.execute(workspace.update().where(workspace.c.id == key).values(data=data))
    op.create_check_constraint(
        "orbit_separate_collections",
        "orbit_workspace",
        "NOT (data ? 'tasks' OR data ? 'reminders')",
    )


def downgrade():
    conn = op.get_bind()
    op.drop_constraint("orbit_separate_collections", "orbit_workspace", type_="check")
    for key, data in conn.execute(sa.select(workspace)):
        data.update(records.decode(records.fetch(conn)))
        conn.execute(workspace.update().where(workspace.c.id == key).values(data=data))
    records.metadata.drop_all(conn, checkfirst=False)

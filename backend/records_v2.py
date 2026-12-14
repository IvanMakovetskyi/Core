"""Version 002 relational storage and wire conversion, also used during migration."""

from datetime import UTC, date, datetime

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY, insert

metadata = sa.MetaData()
stamp = sa.DateTime(timezone=True)


def common():
    return [
        sa.Column("id", sa.Text, primary_key=True),
        sa.Column("position", sa.Integer, nullable=False),
        sa.Column("created", stamp, nullable=False),
        sa.Column("updated", stamp, nullable=False),
        sa.Column("title", sa.Text, nullable=False),
    ]


tasks = sa.Table(
    "orbit_tasks",
    metadata,
    *common(),
    sa.Column("area", sa.Text, nullable=False),
    sa.Column("status", sa.Text, nullable=False, index=True),
    sa.Column("project", sa.Text, nullable=False),
    sa.Column("important", sa.Boolean, nullable=False),
    sa.Column("urgency", sa.Text, nullable=False),
    sa.Column("estimate", sa.Integer, nullable=False),
    sa.Column("scheduled", sa.Date, index=True),
    sa.Column("deadline", sa.Date, index=True),
    sa.Column("dependencies", ARRAY(sa.Text), nullable=False),
    sa.Column("notes", ARRAY(sa.Text), nullable=False),
    sa.Column("details", sa.Text, nullable=False),
    sa.Column("waiting", sa.Text, nullable=False),
    sa.Column("completed_at", stamp),
    sa.Column("completed_on", sa.Date),
    sa.Column("completed_undated", sa.Boolean, nullable=False),
    sa.Column("category", sa.Text, nullable=False, index=True),
    sa.Column("board_column", sa.Text, nullable=False),
    sa.Column("source_path", sa.Text, nullable=False),
    sa.Column("time_prefix", sa.Text, nullable=False),
    sa.Column("starts_at", stamp, index=True),
    sa.Column("ends_at", stamp),
    sa.CheckConstraint("estimate BETWEEN 1 AND 1440"),
    sa.CheckConstraint(
        "num_nonnulls(completed_at, completed_on) + completed_undated::int <= 1"
    ),
)
subtasks = sa.Table(
    "orbit_subtasks",
    metadata,
    sa.Column(
        "task_id", sa.ForeignKey("orbit_tasks.id", ondelete="CASCADE"), primary_key=True
    ),
    sa.Column("position", sa.Integer, primary_key=True),
    sa.Column("title", sa.Text, nullable=False),
    sa.Column("done", sa.Boolean, nullable=False),
)
reminders = sa.Table(
    "orbit_reminders",
    metadata,
    *common(),
    sa.Column("at", stamp, nullable=False, index=True),
    sa.Column("anchor", stamp, nullable=False),
    sa.Column("repeat", sa.Text, nullable=False),
    sa.Column("condition", sa.Text, nullable=False),
    sa.Column("done", sa.Boolean, nullable=False),
    sa.Column("notified", sa.Boolean, nullable=False),
)
NAMES = {
    "column": "board_column",
    "sourcePath": "source_path",
    "timePrefix": "time_prefix",
    "startsAt": "starts_at",
    "endsAt": "ends_at",
}


def encode(records):
    rows = {tasks: [], subtasks: [], reminders: []}
    for table, key in ((tasks, "tasks"), (reminders, "reminders")):
        for index, item in enumerate(records[key]):
            row = {NAMES.get(k, k): v for k, v in item.items()}
            row["position"] = index
            if table is tasks:
                done = row.pop("done")
                row["completed_at"] = done if done and done.endswith("Z") else None
                row["completed_on"] = done if done and len(done) == 10 else None
                row["completed_undated"] = done == "undated"
                for i, child in enumerate(row.pop("subtasks")):
                    rows[subtasks].append(dict(child, task_id=row["id"], position=i))
            for k, v in row.items():
                if isinstance(table.c[k].type, sa.DateTime):
                    row[k] = datetime.fromisoformat(v) if v else None
                elif isinstance(table.c[k].type, sa.Date):
                    row[k] = date.fromisoformat(v) if v else None
            rows[table].append(row)
    return rows


def fetch(conn):
    return {
        table: [
            dict(r)
            for r in conn.execute(
                sa.select(table).order_by(table.c.position)
            ).mappings()
        ]
        for table in (tasks, subtasks, reminders)
    }


def decode(rows):
    children = {}
    for r in rows[subtasks]:
        children.setdefault(r["task_id"], []).append(
            {"title": r["title"], "done": r["done"]}
        )
    data = {"tasks": [], "reminders": []}
    for table, key in ((tasks, "tasks"), (reminders, "reminders")):
        for record in rows[table]:
            row = dict(record)
            del row["position"]
            for k, v in row.items():
                if isinstance(v, datetime):
                    precision = (
                        "microseconds" if v.microsecond % 1000 else "milliseconds"
                    )
                    row[k] = (
                        v.astimezone(UTC)
                        .isoformat(timespec=precision)
                        .replace("+00:00", "Z")
                    )
                elif isinstance(v, date):
                    row[k] = v.isoformat()
            if table is tasks:
                for wire, name in NAMES.items():
                    row[wire] = row.pop(name)
                row["scheduled"] = row["scheduled"] or ""
                row["deadline"] = row["deadline"] or ""
                instant, day, unknown = (
                    row.pop(k)
                    for k in ("completed_at", "completed_on", "completed_undated")
                )
                row["done"] = instant or day or ("undated" if unknown else None)
                row["subtasks"] = children.get(row["id"], [])
            data[key].append(row)
    return data


def store(conn, records, *, initial=False):
    old = {} if initial else fetch(conn)
    for table, rows in encode(records).items():
        primary = list(table.primary_key.columns)

        def key(row, columns=primary):
            return tuple(row[c.name] for c in columns)

        previous = {key(r): r for r in old.get(table, ())}
        changed = [r for r in rows if previous.pop(key(r), None) != r]
        if previous:
            conn.execute(table.delete().where(sa.tuple_(*primary).in_(list(previous))))
        if changed:
            stmt = insert(table)
            conn.execute(
                stmt.on_conflict_do_update(
                    index_elements=primary,
                    set_={
                        c.name: stmt.excluded[c.name]
                        for c in table.columns
                        if not c.primary_key
                    },
                ),
                changed,
            )

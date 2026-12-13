from alembic import context

from backend.db import engine, metadata

with engine().connect() as connection:
    context.configure(
        connection=connection,
        target_metadata=metadata,
        version_table="orbit_alembic_version",
    )
    with context.begin_transaction():
        context.run_migrations()

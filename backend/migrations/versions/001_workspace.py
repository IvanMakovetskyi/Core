"""Versioned atomic workspace and private connector cursors."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "001_workspace"
down_revision = None


def upgrade():
    op.create_table(
        "orbit_workspace",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("revision", sa.Integer, nullable=False),
        sa.Column("data", JSONB, nullable=False),
    )
    op.create_table(
        "orbit_connectors",
        sa.Column("name", sa.String, primary_key=True),
        sa.Column("state", JSONB, nullable=False),
    )


def downgrade():
    op.drop_table("orbit_connectors")
    op.drop_table("orbit_workspace")

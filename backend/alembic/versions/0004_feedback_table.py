"""create feedback table

Revision ID: 0004_feedback_table
Revises: 0003_adaptive_intelligence
Create Date: 2026-11-29

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004_feedback_table"
down_revision: Union[str, None] = "0003_adaptive_intelligence"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "feedback",
        sa.Column("id", sa.String(length=36), nullable=False),
        sa.Column("user_id", sa.String(length=36), nullable=False),
        sa.Column("context_page", sa.String(length=120), nullable=False, server_default="/dashboard"),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("category", sa.String(length=32), nullable=False, server_default="usability"),
        sa.Column("comment", sa.Text(), nullable=False, server_default=""),
        sa.Column("sus_scores_json", sa.JSON(), nullable=True),
        sa.Column("sus_score", sa.Float(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_feedback_user_id", "feedback", ["user_id"])


def downgrade() -> None:
    op.drop_index("ix_feedback_user_id", table_name="feedback")
    op.drop_table("feedback")

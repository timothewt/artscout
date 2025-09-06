from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column
import enum

from backend.db import Base


class ReportStatus(str, enum.Enum):
    pending = "pending"
    reviewed = "reviewed"
    dismissed = "dismissed"
    action_taken = "action_taken"


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    artwork_id: Mapped[int] = mapped_column(ForeignKey("artworks.id"), nullable=False)
    reason_id: Mapped[int] = mapped_column(ForeignKey("report_reasons.id"), nullable=False)
    description: Mapped[str] = mapped_column(String, nullable=True, default="")
    reporter_ip: Mapped[str] = mapped_column(String, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
    status: Mapped[str] = mapped_column(String, nullable=False, default=ReportStatus.pending.value)


class ReportReason(Base):
    __tablename__ = "report_reasons"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    label: Mapped[str] = mapped_column(String, nullable=False)
    code: Mapped[str] = mapped_column(String, nullable=False)
    is_active: Mapped[bool] = mapped_column(nullable=False, default=True)

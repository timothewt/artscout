from datetime import datetime
from sqlalchemy import DateTime, JSON, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column

from backend.db import Base


class UserLike(Base):
    __tablename__ = "user_likes"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)  # Index in the database.
    user_identifier: Mapped[str] = mapped_column(nullable=False)  # Unique user UUID4 ID.
    artwork_id: Mapped[int] = mapped_column(ForeignKey("artworks.id"), nullable=False)  # Liked artwork ID.
    liked_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
    is_active: Mapped[bool] = mapped_column(nullable=False, default=True)  # False if unliked.

    __table_args__ = (Index("ix_user_artwork", "user_identifier", "artwork_id"),)


class Recommendation(Base):
    __tablename__ = "recommendations"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)  # Index in the database.
    user_identifier: Mapped[str] = mapped_column(nullable=False)  # Unique user UUID4 ID.
    collection_ids: Mapped[list[int]] = mapped_column(
        JSON, nullable=False
    )  # The IDs of the collection used for the reco
    likes_ids: Mapped[list[int]] = mapped_column(
        JSON, nullable=False
    )  # The IDs of the liked artworks used for the reco
    recommended_ids: Mapped[list[int]] = mapped_column(JSON, nullable=False)  # The IDs of the recommended artworks
    created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
    processing_time: Mapped[float] = mapped_column(nullable=False)


class RecommendationView(Base):
    __tablename__ = "recommendation_views"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)  # Index in the database.
    user_identifier: Mapped[str] = mapped_column(nullable=False)  # Unique user UUID4 ID.
    recommendation_id: Mapped[int] = mapped_column(ForeignKey("recommendations.id"), nullable=False)
    artwork_id: Mapped[int] = mapped_column(ForeignKey("artworks.id"), nullable=False)
    viewed_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)


class RecommendationLike(Base):
    __tablename__ = "recommendation_likes"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)  # Index in the database.
    user_identifier: Mapped[str] = mapped_column(nullable=False)  # Unique user UUID4 ID.
    recommendation_id: Mapped[int] = mapped_column(ForeignKey("recommendations.id"), nullable=False)
    artwork_id: Mapped[int] = mapped_column(ForeignKey("artworks.id"), nullable=False)
    liked_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)


class RecommendationShare(Base):
    __tablename__ = "recommendation_shares"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)  # Index in the database.
    user_identifier: Mapped[str] = mapped_column(nullable=False)  # Unique user UUID4 ID.
    recommendation_id: Mapped[int] = mapped_column(ForeignKey("recommendations.id"), nullable=False)
    artwork_id: Mapped[int] = mapped_column(ForeignKey("artworks.id"), nullable=False)
    shared_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)

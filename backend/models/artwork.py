from sqlalchemy.orm import Mapped, mapped_column

from backend.db import Base


class Artwork(Base):
    __tablename__ = "artworks"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)  # Index in the database.
    artist: Mapped[str] = mapped_column(nullable=False)  # Artist of the painting,
    title: Mapped[str] = mapped_column(nullable=False)  # Title of the painting.
    genre: Mapped[str] = mapped_column(nullable=True)  # Genre of the painting.
    year: Mapped[int] = mapped_column(nullable=True)  # Original year of the painting.
    image_path: Mapped[str] = mapped_column(nullable=False)  # Relative path to image from the project root.
    thumb_path: Mapped[str] = mapped_column(nullable=False)  # Relative path to thumbnail from the project root.
    likes: Mapped[int] = mapped_column(nullable=True, default=0)  # Number of likes received by users.
    display_count: Mapped[int] = mapped_column(nullable=True, default=0)  # Number of times artwork has been displayed.
    emb_idx: Mapped[int] = mapped_column(nullable=False)  # Index in embedding matrix.

from sqlmodel import Field, SQLModel


class Artwork(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)  # Index in the database.
    title: str  # Title of the painting.
    artist: str  # Artist of the painting.
    genre: str  # Genre of the painting.
    year: int | None  # Original year of the painting.
    artwork_path: str  # The artwork image path relative to the project root.
    emb_idx: int  # Index of the artwork in the embedding matrix.

from contextlib import contextmanager
from typing import Generator
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker
from backend.db.base import Base
from backend.constants import DB_PATH


sqlite_url = f"sqlite:///{DB_PATH}"
engine = create_engine(sqlite_url)
SessionLocal = sessionmaker(bind=engine)


def create_db_and_tables() -> None:
    """Creates the database and tables in the SQLAlchemy engine."""
    Base.metadata.create_all(engine)


def create_fts5_table() -> None:
    """Creates the virtual table used to search for artworks."""
    with SessionLocal() as session:
        session.execute(
            text(
                """
                CREATE VIRTUAL TABLE IF NOT EXISTS artwork_titles 
                USING fts5(artist, title, content='artworks', content_rowid='id')
                """
            )
        )
        session.commit()


def populate_fts5_table() -> None:
    """Popuplates the FTS5 virtual table with the Artworks table content."""
    with SessionLocal() as session:
        session.execute(
            text(
                """
                INSERT INTO artwork_titles(rowid, artist, title)
                SELECT id, artist, title FROM artworks;
                """
            )
        )
        session.commit()


@contextmanager
def get_session() -> Generator[Session, None, None]:
    """
    Provides a transactional SQLAlchemy session using a context manager.

    This function yields a database session that is automatically closed after use, whether the operations succeed or
    raise an exception.

    Yields
    ------
    Session
        A SQLAlchemy ORM session object for interacting with the database.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

from sqlmodel import create_engine, Session, SQLModel
from backend.constants import DB_PATH


sqlite_url = f"sqlite:///{DB_PATH}"
engine = create_engine(sqlite_url)


def create_db_and_tables():
    """Creates the database and tables in the SQLModel engine."""
    SQLModel.metadata.create_all(engine)


def get_session() -> Session:
    """Gets the current DB session to make operations on the DB.

    Returns
    -------
    Session
        The current SQLModel session.
    """
    return Session(engine)

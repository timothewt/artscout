from backend.db.base import Base
from backend.db.database import get_session, create_db_and_tables
from backend.db.queries import (
    get_artwork_by_id,
    get_artworks_by_ids,
    get_artworks_by_emb_idx,
)

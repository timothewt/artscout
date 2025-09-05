from backend.db.base import Base
from backend.db.database import get_session, create_db_and_tables, create_fts5_table
from backend.db.queries import (
    get_artwork_by_id,
    get_artworks_by_ids,
    get_artworks_by_emb_idx,
    search_artworks_by_title,
    get_artworks_by_random,
    add_to_artworks_likes_by_id,
    increment_artwork_display_count,
    get_report_reasons,
    get_report_reason_by_id,
    create_report,
    get_report_by_id,
    update_report_status,
    create_user_like,
    remove_user_like,
    create_recommendation,
    create_recommendation_view,
    create_recommendation_like,
    create_recommendation_share,
)

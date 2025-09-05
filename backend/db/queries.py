import random
from typing import Sequence
from sqlalchemy.orm import Session
from sqlalchemy import func, select, text, update, case
from backend.models import (
    Artwork,
    Report,
    ReportReason,
    UserLike,
    Recommendation,
    RecommendationView,
    RecommendationLike,
    RecommendationShare,
)


def get_artwork_by_id(session: Session, artwork_id: int) -> Artwork | None:
    statement = select(Artwork).where(Artwork.id == artwork_id)
    return session.execute(statement).scalars().first()


def get_artworks_by_ids(
    session: Session, ids: list[int], k: int | None = None, page: int = 0
) -> tuple[Sequence[Artwork], int]:
    if not ids:
        return [], 0
    order_case = case({id_: index for index, id_ in enumerate(ids)}, value=Artwork.id)

    statement = select(Artwork).where(Artwork.id.in_(ids)).order_by(order_case)
    if k is not None:
        statement = statement.offset(page * k).limit(k)

    count_statement = select(func.count()).select_from(Artwork).where(Artwork.id.in_(ids))

    return (
        session.execute(statement).scalars().all(),
        session.execute(count_statement).scalar_one(),
    )


def get_artworks_by_emb_idx(session: Session, indices: list[int]) -> Sequence[Artwork]:
    statement = select(Artwork).where(Artwork.emb_idx.in_(indices))
    return session.execute(statement).scalars().all()


def search_artworks_by_title(
    session: Session, query: str, k: int = 10, page: int = 0, session_id: str = ""
) -> tuple[Sequence[Artwork], int]:
    session_hash = hash(session_id + query) % 2147483647
    statement_ids = text(
        """
        SELECT a.* FROM artwork_titles
        JOIN artworks a ON a.id = artwork_titles.rowid
        WHERE artwork_titles MATCH :query
        ORDER BY (
            LN(2.7 + a.likes) + 
            (ABS((a.id * 1103515245 + :session_hash) % 1000000)) / 1000000.0 * 3
        ) DESC
        LIMIT :limit OFFSET :offset
        """
    )
    result_ids = session.execute(
        statement_ids, {"query": query, "limit": k, "offset": page * k, "session_hash": session_hash}
    )
    ids = [row.id for row in result_ids]
    statement_num = text(
        """
        SELECT count(*) FROM artwork_titles
        JOIN artworks a ON a.id = artwork_titles.rowid
        WHERE artwork_titles MATCH :query
        """
    )
    result_num = session.execute(statement_num, {"query": query}).scalar_one()
    return get_artworks_by_ids(session, ids)[0], result_num


def get_artworks_by_random(session: Session, k: int = 10) -> tuple[Sequence[Artwork], int]:
    min_id, max_id = session.query(func.min(Artwork.id), func.max(Artwork.id)).first()
    if max_id is None:
        return [], 0
    random_ids = [random.randint(min_id, max_id) for _ in range(k * 3)]
    return session.query(Artwork).filter(Artwork.id.in_(random_ids)).limit(k).all(), k


def add_to_artworks_likes_by_id(session: Session, artwork_id: int, value: int) -> None:
    statement = update(Artwork).where(Artwork.id == artwork_id).values(likes=Artwork.likes + value)
    session.execute(statement)
    session.commit()


def increment_artwork_display_count(session: Session, artwork_id: int) -> None:
    statement = update(Artwork).where(Artwork.id == artwork_id).values(display_count=Artwork.display_count + 1)
    session.execute(statement)


def create_user_like(session: Session, user_identifier: str, artwork_id) -> UserLike:
    existing = (
        session.query(UserLike)
        .filter(UserLike.user_identifier == user_identifier, UserLike.artwork_id == artwork_id)
        .first()
    )

    if existing:
        if existing.is_active:
            return existing
        existing.is_active = True
        session.commit()
        return existing

    user_like = UserLike(user_identifier=user_identifier, artwork_id=artwork_id)
    session.add(user_like)
    session.commit()
    return user_like


def remove_user_like(session: Session, user_identifier: str, artwork_id) -> bool:
    user_like = (
        session.query(UserLike)
        .filter(UserLike.user_identifier == user_identifier, UserLike.artwork_id == artwork_id, UserLike.is_active)
        .first()
    )
    if user_like:
        user_like.is_active = False
        session.commit()
        return True

    return False


def create_recommendation(
    session: Session,
    user_identifier: str,
    collection_ids: list[int],
    likes_ids: list[int],
    recommended_ids: list[int],
    processing_time: float,
) -> Recommendation:
    recommendation = Recommendation(
        user_identifier=user_identifier,
        collection_ids=collection_ids,
        likes_ids=likes_ids,
        recommended_ids=recommended_ids,
        processing_time=processing_time,
    )
    session.add(recommendation)
    session.commit()
    session.refresh(recommendation)
    return recommendation


def create_recommendation_view(
    session: Session, user_identifier: str, recommendation_id: int, artwork_id: int
) -> RecommendationView:
    # Check if view already exists
    existing = (
        session.query(RecommendationView)
        .filter(
            RecommendationView.user_identifier == user_identifier,
            RecommendationView.recommendation_id == recommendation_id,
            RecommendationView.artwork_id == artwork_id,
        )
        .first()
    )

    if existing:
        return existing  # Return existing view, don't create duplicate

    view = RecommendationView(
        user_identifier=user_identifier, recommendation_id=recommendation_id, artwork_id=artwork_id
    )
    session.add(view)
    session.commit()
    return view


def create_recommendation_like(
    session: Session, user_identifier: str, recommendation_id: int, artwork_id: int
) -> RecommendationLike:
    # Check if like already exists
    existing = (
        session.query(RecommendationLike)
        .filter(
            RecommendationLike.user_identifier == user_identifier,
            RecommendationLike.recommendation_id == recommendation_id,
            RecommendationLike.artwork_id == artwork_id,
        )
        .first()
    )

    if existing:
        return existing  # Return existing like, don't create duplicate

    like = RecommendationLike(
        user_identifier=user_identifier, recommendation_id=recommendation_id, artwork_id=artwork_id
    )
    session.add(like)
    session.commit()
    return like


def create_recommendation_share(
    session: Session, user_identifier: str, recommendation_id: int, artwork_id: int
) -> RecommendationShare:
    # Check if share already exists
    existing = (
        session.query(RecommendationShare)
        .filter(
            RecommendationShare.user_identifier == user_identifier,
            RecommendationShare.recommendation_id == recommendation_id,
            RecommendationShare.artwork_id == artwork_id,
        )
        .first()
    )

    if existing:
        return existing  # Return existing share, don't create duplicate

    share = RecommendationShare(
        user_identifier=user_identifier, recommendation_id=recommendation_id, artwork_id=artwork_id
    )
    session.add(share)
    session.commit()
    return share


def get_report_reasons(session: Session) -> Sequence[ReportReason]:
    statement = select(ReportReason).where(ReportReason.is_active).order_by(ReportReason.id)
    return session.execute(statement).scalars().all()


def get_report_reason_by_id(session: Session, reason_id: int) -> ReportReason | None:
    statement = select(ReportReason).where(ReportReason.id == reason_id, ReportReason.is_active)
    return session.execute(statement).scalars().first()


def create_report(session: Session, artwork_id: int, reason_id: int, description: str = "") -> Report:
    report = Report(artwork_id=artwork_id, reason_id=reason_id, description=description)
    session.add(report)
    session.commit()
    session.refresh(report)
    return report


def get_report_by_id(session: Session, report_id: int) -> Report | None:
    statement = select(Report).where(Report.id == report_id)
    return session.execute(statement).scalars().first()


def update_report_status(session: Session, report_id: int, status: str) -> Report | None:
    statement = update(Report).where(Report.id == report_id).values(status=status)
    session.execute(statement)
    session.commit()
    return get_report_by_id(session, report_id)

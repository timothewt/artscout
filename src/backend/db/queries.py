import random
from typing import Sequence
from sqlalchemy.orm import Session
from sqlalchemy import func, select, text, update, case
from backend.models import Artwork, Report, ReportReason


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


def search_artworks_by_title(session: Session, query: str, k: int = 10, page: int = 0) -> tuple[Sequence[Artwork], int]:
    statement_ids = text(
        """
        SELECT a.* FROM artwork_titles
        JOIN artworks a ON a.id = artwork_titles.rowid
        WHERE artwork_titles MATCH :query
        ORDER BY a.likes DESC
        LIMIT :limit OFFSET :offset
        """
    )
    result_ids = session.execute(statement_ids, {"query": query, "limit": k, "offset": page * k})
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

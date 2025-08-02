from typing import Sequence
from sqlalchemy.orm import Session
from sqlalchemy import select
from backend.models import Artwork


def get_artwork_by_id(session: Session, artwork_id: int) -> Artwork | None:
    statement = select(Artwork).where(Artwork.id == artwork_id)
    return session.execute(statement).scalars().first()


def get_artworks_by_ids(session: Session, ids: list[int]) -> Sequence[Artwork]:
    statement = select(Artwork).where(Artwork.id.in_(ids))
    return session.execute(statement).scalars().all()


def get_artworks_by_emb_idx(session: Session, indices: list[int]) -> Sequence[Artwork]:
    statement = select(Artwork).where(Artwork.emb_idx.in_(indices))
    return session.execute(statement).scalars().all()

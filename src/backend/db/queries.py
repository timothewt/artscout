from typing import Sequence
from sqlmodel import Session, select
from backend.models import Artwork


def get_artworks_by_ids(session: Session, ids: list[int]) -> Sequence[Artwork]:
    statement = select(Artwork).where(Artwork.id.in_(ids))
    return session.exec(statement).all()


def get_artworks_by_emb_idx(session: Session, indices: list[int]) -> Sequence[Artwork]:
    statement = select(Artwork).where(Artwork.emb_idx.in_(indices))
    return session.exec(statement).all()

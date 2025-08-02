from fastapi import APIRouter, HTTPException
from backend.db import get_session, get_artwork_by_id
from backend.models import ArtworkRead

router = APIRouter()


@router.get("/artworks/{artwork_id}", response_model=ArtworkRead)
def get_artwork(artwork_id: int):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)

        if artwork is None:
            raise HTTPException(status_code=404, detail="Artwork not found")

        return artwork

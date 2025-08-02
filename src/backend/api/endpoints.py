from fastapi import APIRouter, HTTPException, Query
from backend.db import (
    get_session,
    get_artwork_by_id,
    search_artworks_by_title,
    like_artwork_by_id,
)
from backend.db.queries import get_artworks_by_random
from backend.models import ArtworkRead, RecommendationRequest
from backend.services import get_recommendations

router = APIRouter()


@router.get("/artworks/random", response_model=list[ArtworkRead])
def get_random_artworks(k: int = Query(10, gt=0, le=100)):
    with get_session() as session:
        return get_artworks_by_random(session, k)


@router.get("/artworks", response_model=list[ArtworkRead])
def get_artworks(q: str = Query(..., min_length=1)):
    with get_session() as session:
        return search_artworks_by_title(session, q)


@router.post("/artworks/recommendations", response_model=list[ArtworkRead])
def recommend_artworks(request: RecommendationRequest):
    try:
        return get_recommendations(request.artwork_ids, request.k)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")


@router.post("/artworks/{artwork_id}/like", status_code=204)
def like_artwork(artwork_id: int):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if not artwork:
            raise HTTPException(status_code=404, detail="Artwork not found")
        like_artwork_by_id(session, artwork_id)


@router.get("/artworks/{artwork_id}", response_model=ArtworkRead)
def get_artwork(artwork_id: int):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if artwork is None:
            raise HTTPException(status_code=404, detail="Artwork not found")
        return artwork

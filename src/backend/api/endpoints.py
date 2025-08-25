from fastapi import APIRouter, HTTPException, Query, Request
from backend.db import (
    get_session,
    get_artwork_by_id,
    search_artworks_by_title,
    add_to_artworks_likes_by_id,
    get_artworks_by_random,
)
from backend.db.queries import get_artworks_by_ids
from backend.models import ArtworkRead, RecommendationRequest
from backend.services import get_recommendations

router = APIRouter()


@router.get("/health")
def health_check():
    """Health check endpoint for container health monitoring."""
    return {"status": "healthy"}


@router.get("/artworks/random", response_model=dict[str, list[ArtworkRead] | int])
def get_random_artworks(request: Request, k: int = Query(10, gt=0, le=100)):
    with get_session() as session:
        artworks, num_artworks = get_artworks_by_random(session, k)

        base_url = str(request.base_url)

        for art in artworks:
            if art.image_path.startswith("./data/"):
                art.image_path = base_url + art.image_path.replace("./data/", "media/", 1)

        return {"artworks": artworks, "num_artworks": num_artworks}


@router.get("/artworks", response_model=dict[str, list[ArtworkRead] | int])
def get_artworks(
    request: Request,
    q: str = Query(None, min_length=1),
    ids: list[int] = Query(None),
    k: int = Query(10, gt=0, le=100),
    page: int = Query(0, ge=0, le=100),
):
    with get_session() as session:
        if q is not None:
            artworks, num_artworks = search_artworks_by_title(session, q, k, page)
        elif ids:
            artworks, num_artworks = get_artworks_by_ids(session, ids, k, page)
        else:
            raise HTTPException(status_code=400, detail="Either 'q' or 'ids' parameter is required")

        base_url = str(request.base_url)

        for art in artworks:
            if art.image_path.startswith("./data/"):
                art.image_path = base_url + art.image_path.replace("./data/", "media/", 1)

        return {"artworks": artworks, "num_artworks": num_artworks}


@router.post("/artworks/recommendations", response_model=list[ArtworkRead])
def recommend_artworks(request: Request, rec_request: RecommendationRequest):
    try:
        recommendations = get_recommendations(rec_request.artwork_ids, rec_request.k)

        base_url = str(request.base_url)

        for art in recommendations:
            if art.image_path.startswith("./data/"):
                art.image_path = base_url + art.image_path.replace("./data/", "media/", 1)

        return recommendations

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
        add_to_artworks_likes_by_id(session, artwork_id, 1)


@router.delete("/artworks/{artwork_id}/like", status_code=204)
def unlike_artwork(artwork_id: int):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if not artwork:
            raise HTTPException(status_code=404, detail="Artwork not found")
        add_to_artworks_likes_by_id(session, artwork_id, -1)


@router.get("/artworks/{artwork_id}", response_model=ArtworkRead)
def get_artwork(request: Request, artwork_id: int):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if artwork is None:
            raise HTTPException(status_code=404, detail="Artwork not found")

        if artwork.image_path.startswith("./data/"):
            artwork.image_path = str(request.base_url) + artwork.image_path.replace("./data/", "media/", 1)

        return artwork

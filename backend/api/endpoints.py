from time import time
from fastapi import APIRouter, HTTPException, Query, Request
from backend.db import (
    get_session,
    get_artwork_by_id,
    search_artworks_by_title,
    add_to_artworks_likes_by_id,
    increment_artwork_display_count,
    get_artworks_by_random,
    get_artworks_by_ids,
    get_report_reasons,
    get_report_reason_by_id,
    create_report,
    create_user_like,
    remove_user_like,
    create_recommendation,
    create_recommendation_view,
    create_recommendation_like,
    create_recommendation_share,
)
from backend.models import (
    ArtworkRead,
    RecommendationRequest,
    ReportCreate,
    ReportRead,
    ReportReasonRead,
    RecommendationResponse,
)
from backend.services import get_recommendations

router = APIRouter()


def get_media_base_url(request: Request) -> str:
    """Get the proper base URL for media files, forcing HTTPS in production."""
    base_url = str(request.base_url).rstrip("/")

    # Force HTTPS in production (when not localhost)
    if not ("localhost" in base_url or "127.0.0.1" in base_url):
        base_url = base_url.replace("http://", "https://")

    return base_url


def replace_data_by_media(image_path: str, request: Request) -> str:
    """Replaces the data directory by media in the URL."""
    if image_path.startswith("./data/"):
        image_path = get_media_base_url(request) + "/" + image_path.replace("./data/", "media/", 1)
    return image_path


@router.get("/health")
def health_check():
    """Health check endpoint for container health monitoring."""
    return {"status": "healthy"}


@router.get("/artworks/random", response_model=dict[str, list[ArtworkRead] | int])
def get_random_artworks(request: Request, k: int = Query(10, gt=0, le=100)):
    with get_session() as session:
        artworks, num_artworks = get_artworks_by_random(session, k)

        # Process artwork paths
        for art in artworks:
            art.image_path = replace_data_by_media(art.image_path, request)
            art.thumb_path = replace_data_by_media(art.thumb_path, request)

    # Increment display counts in a separate session to avoid detaching objects
    with get_session() as update_session:
        for art in artworks:
            increment_artwork_display_count(update_session, art.id)
        update_session.commit()

    return {"artworks": artworks, "num_artworks": num_artworks}


@router.get("/artworks", response_model=dict[str, list[ArtworkRead] | int])
def get_artworks(
    request: Request,
    q: str = Query(None, min_length=1),
    ids: list[int] = Query(None),
    k: int = Query(10, gt=0, le=100),
    page: int = Query(0, ge=0, le=100),
    session_id: str = Query("", description="Session ID for consistent pagination"),
):
    with get_session() as session:
        if q is not None:
            artworks, num_artworks = search_artworks_by_title(session, q, k, page, session_id)
        elif ids:
            artworks, num_artworks = get_artworks_by_ids(session, ids, k, page)
        else:
            raise HTTPException(status_code=400, detail="Either 'q' or 'ids' parameter is required")

        # Process artwork paths
        for art in artworks:
            art.image_path = replace_data_by_media(art.image_path, request)
            art.thumb_path = replace_data_by_media(art.thumb_path, request)

    # Increment display counts in a separate session to avoid detaching objects
    with get_session() as update_session:
        for art in artworks:
            increment_artwork_display_count(update_session, art.id)
        update_session.commit()

    return {"artworks": artworks, "num_artworks": num_artworks}


@router.post("/artworks/recommendations", response_model=RecommendationResponse)
def recommend_artworks(request: Request, rec_request: RecommendationRequest):
    try:
        start = time()
        recommendations = get_recommendations(rec_request.collection_ids, rec_request.likes_ids, rec_request.k)
        recommendation_duration = time() - start

        with get_session() as session:
            stored_recommendation = create_recommendation(
                session=session,
                user_identifier=rec_request.user_identifier,
                collection_ids=rec_request.collection_ids,
                likes_ids=rec_request.likes_ids,
                recommended_ids=[art.id for art in recommendations],
                processing_time=recommendation_duration,
            )

        # Process artwork paths
        for art in recommendations:
            art.image_path = replace_data_by_media(art.image_path, request)
            art.thumb_path = replace_data_by_media(art.thumb_path, request)

        # Increment display counts in a separate session to avoid detaching objects
        with get_session() as update_session:
            for art in recommendations:
                increment_artwork_display_count(update_session, art.id)
            update_session.commit()

        return RecommendationResponse(recommendation_id=stored_recommendation.id, artworks=recommendations)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")


@router.post("/artworks/{artwork_id}/like", status_code=204)
def like_artwork(artwork_id: int, user_identifier: str = Query(...), recommendation_id: int | None = Query(None)):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if not artwork:
            raise HTTPException(status_code=404, detail="Artwork not found")
        add_to_artworks_likes_by_id(session, artwork_id, 1)
        create_user_like(session, user_identifier, artwork_id)
        if recommendation_id:
            create_recommendation_like(session, user_identifier, recommendation_id, artwork_id)


@router.delete("/artworks/{artwork_id}/like", status_code=204)
def unlike_artwork(artwork_id: int, user_identifier: str = Query(...)):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if not artwork:
            raise HTTPException(status_code=404, detail="Artwork not found")
        if remove_user_like(session, user_identifier, artwork_id):
            add_to_artworks_likes_by_id(session, artwork_id, -1)


@router.post("/artworks/{artwork_id}/share", status_code=204)
def share_artwork(artwork_id: int, user_identifier: str = Query(...), recommendation_id: int | None = Query(None)):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if not artwork:
            raise HTTPException(status_code=404, detail="Artwork not found")
        if recommendation_id:
            create_recommendation_share(session, user_identifier, recommendation_id, artwork_id)


@router.get("/artworks/{artwork_id}", response_model=ArtworkRead)
def get_artwork(
    request: Request, artwork_id: int, user_identifier: str = Query(None), recommendation_id: int | None = Query(None)
):
    with get_session() as session:
        artwork = get_artwork_by_id(session, artwork_id)
        if artwork is None:
            raise HTTPException(status_code=404, detail="Artwork not found")

        if user_identifier and recommendation_id:
            create_recommendation_view(session, user_identifier, recommendation_id, artwork_id)

        artwork.image_path = replace_data_by_media(artwork.image_path, request)
        artwork.thumb_path = replace_data_by_media(artwork.thumb_path, request)

    # Increment display count in a separate session to avoid detaching object
    with get_session() as update_session:
        increment_artwork_display_count(update_session, artwork_id)
        update_session.commit()

    return artwork


@router.get("/report-reasons", response_model=list[ReportReasonRead])
def get_report_reason_list():
    """Get all active report reasons."""
    with get_session() as session:
        reasons = get_report_reasons(session)
        return reasons


@router.post("/reports", response_model=ReportRead, status_code=201)
def create_artwork_report(request: Request, report_data: ReportCreate):
    """Create a new report for an artwork."""
    # Get client IP address
    client_ip = request.client.host if request.client else None

    with get_session() as session:
        # Verify artwork exists
        artwork = get_artwork_by_id(session, report_data.artwork_id)
        if not artwork:
            raise HTTPException(status_code=404, detail="Artwork not found")

        # Verify report reason exists and is active
        reason = get_report_reason_by_id(session, report_data.reason_id)
        if not reason:
            raise HTTPException(status_code=404, detail="Report reason not found or inactive")

        # Create the report
        try:
            report = create_report(
                session, report_data.artwork_id, report_data.reason_id, report_data.description or "", client_ip
            )
            return report
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to create report: {str(e)}")

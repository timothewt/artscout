from pydantic import BaseModel, Field
from typing import TYPE_CHECKING
from backend.models.schema_artwork import ArtworkRead

if TYPE_CHECKING:
    pass


class UserLikeCreate(BaseModel):
    user_identifier: str = Field(..., description="Unique user UUID4 ID.")
    artwork_id: int = Field(..., gt=0, description="ID of the artwork being liked.")


class RecommendationCreate(BaseModel):
    user_identifier: str = Field(..., description="Unique user UUID4 ID.")
    collection_ids: list[int] = Field(
        ..., min_length=1, description="IDs of the artworks in the collection used for the reco."
    )
    likes_ids: list[int] = Field(..., description="IDs of the liked artworks used for the reco.")
    recommended_ids: list[int] = Field(..., min_length=1, description="IDs of the recommended artworks.")
    processing_time: float = Field(..., gt=0, description="Processing time, in s, for the recommendation.")


class RecommendationInteractionCreate(BaseModel):
    """Used for RecommendationView and RecommendationLike as well"""

    user_identifier: str = Field(..., description="Unique user UUID4 ID.")
    recommendation_id: int = Field(
        ..., gt=0, description="ID of the recommendation of which an artwork view is issued."
    )
    artwork_id: int = Field(..., gt=0, description="ID of the artwork being viewed.")


class RecommendationResponse(BaseModel):
    """Response model for recommendations endpoint"""

    recommendation_id: int = Field(..., description="ID of the stored recommendation")
    artworks: list[ArtworkRead] = Field(..., description="List of recommended artworks")

    model_config = {"from_attributes": True}

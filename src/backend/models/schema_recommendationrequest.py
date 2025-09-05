from pydantic import BaseModel, Field


class RecommendationRequest(BaseModel):
    user_identifier: str = Field(..., description="Unique user UUID4 ID.")
    collection_ids: list[int] = Field(..., min_length=1, description="List of the collection artwork IDs")
    likes_ids: list[int] = Field(..., min_length=0, description="List of liked artwork IDs")
    k: int = Field(10, gt=0, lt=100, description="Number of recommendations")

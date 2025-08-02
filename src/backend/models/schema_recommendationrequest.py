from pydantic import BaseModel, Field


class RecommendationRequest(BaseModel):
    artwork_ids: list[int] = Field(..., min_length=1, description="List of artwork IDs")
    k: int = Field(10, gt=0, lt=100, description="Number of recommendations")

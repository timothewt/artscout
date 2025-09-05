from pydantic import BaseModel, ConfigDict, Field
from typing import Optional


class ArtworkRead(BaseModel):
    id: int = Field(..., gt=0, description="Unique artwork identifier")
    title: str = Field(..., min_length=1, description="Artwork title")
    artist: str = Field(..., min_length=1, description="Artist name")
    genre: Optional[str] = Field(None, description="Artwork genre")
    year: Optional[int] = Field(None, le=2030, description="Year created")
    image_path: str = Field(..., min_length=1, description="Path to artwork image")
    thumb_path: str = Field(..., min_length=1, description="Path to artwork thumbnail")
    likes: int = Field(0, ge=0, description="Number of likes")
    display_count: int = Field(0, ge=0, description="Number of times displayed")
    emb_idx: int = Field(..., ge=0, description="Embedding index")

    model_config = ConfigDict(from_attributes=True)

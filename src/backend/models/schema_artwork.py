from pydantic import BaseModel
from typing import Optional


class ArtworkRead(BaseModel):
    id: int
    title: str
    artist: str
    genre: Optional[str]
    year: Optional[int]
    image_path: str
    emb_idx: int

    class Config:
        from_attributes = True

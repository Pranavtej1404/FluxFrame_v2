from datetime import datetime
from typing import Optional, List, Annotated, Any
from pydantic import BaseModel, Field, BeforeValidator, PlainSerializer
from bson import ObjectId

# Pydantic V2 compatible ObjectId
PyObjectId = Annotated[
    str,
    BeforeValidator(lambda v: str(v) if ObjectId.is_valid(v) else v),
    PlainSerializer(lambda v: str(v), return_type=str),
]

class VideoModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    user_id: str
    title: str
    thumbnail_url: str
    video_url: str
    original_video_url: Optional[str] = None
    interpolated_video_url: Optional[str] = None
    is_archived: bool = Field(default=False)
    
    # Advanced Pipeline Fields
    gridfs_video_id: Optional[str] = None
    gridfs_thumbnail_id: Optional[str] = None
    gridfs_audio_id: Optional[str] = None
    
    # Frame Tracking
    frame_indices: List[int] = Field(default_factory=list) # List of frame indices (0, 1, 2...)
    total_frames: int = 0
    resolution: Optional[str] = None # e.g., "1920x1080"
    duration: float = 0.0 # seconds
    
    status: str = "uploaded" # uploaded, preprocessing, model_inference, etc.
    fps: int = 120
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime

class VideoResponse(BaseModel):
    id: str = Field(validation_alias="_id")
    title: str
    thumbnail_url: str
    video_url: str
    status: str
    fps: int
    is_archived: bool = False
    
    # Advanced fields
    gridfs_video_id: Optional[str] = None
    gridfs_thumbnail_id: Optional[str] = None
    total_frames: Optional[int] = None
    video_url: Optional[str] = None
    original_video_url: Optional[str] = None
    interpolated_video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    resolution: Optional[str] = None
    duration: Optional[float] = 0.0
    
    created_at: datetime
    error_message: Optional[str] = None

    class Config:
        populate_by_name = True
        from_attributes = True

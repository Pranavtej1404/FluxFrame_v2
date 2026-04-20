from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form, BackgroundTasks
from typing import List
from app.schemas.video_schema import VideoResponse
from app.repositories.video_repository import VideoRepository
from app.utils.auth_utils import decode_access_token
from fastapi.security import OAuth2PasswordBearer
from app.utils.video_utils import save_upload_file
import os
import uuid

from app.services.video_service import VideoService

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
video_repo = VideoRepository()
video_service = VideoService()

async def get_current_user_id(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    return payload.get("sub")

@router.post("/{video_id}/stop")
async def stop_interpolation(
    video_id: str,
    user_id: str = Depends(get_current_user_id)
):
    # Verify valid ObjectId
    from bson import ObjectId
    from bson.errors import InvalidId
    try:
        oid = ObjectId(video_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail=f"Invalid video_id: {video_id}")

    # Verify ownership
    video = await video_repo.collection.find_one({"_id": oid, "user_id": user_id})
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    
    await video_service.stop_processing(video_id)
    return {"message": "Synthesis halt signal sent", "status": "cancelled"}

@router.post("/{video_id}/interpolate")
async def start_interpolation(
    video_id: str, 
    background_tasks: BackgroundTasks,
    user_id: str = Depends(get_current_user_id)
):
    # Verify valid ObjectId
    from bson import ObjectId
    from bson.errors import InvalidId
    try:
        oid = ObjectId(video_id)
    except InvalidId:
        raise HTTPException(status_code=400, detail=f"Invalid video_id: {video_id}")

    # Verify ownership
    video = await video_repo.collection.find_one({"_id": oid, "user_id": user_id})
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    
    # Update status to 'queued' - the background worker will pick it up
    await video_repo.collection.update_one(
        {"_id": oid}, 
        {"$set": {"status": "queued"}}
    )
    
    return {"message": "Job added to GPU queue", "video_id": video_id, "status": "queued"}

@router.post("/upload", response_model=VideoResponse)
async def upload_video(
    file: UploadFile = File(...),
    title: str = Form(None),
    fps: int = Form(120),
    user_id: str = Depends(get_current_user_id)
):
    video = await video_service.process_video_upload(
        file=file,
        user_id=user_id,
        title=title,
        target_fps=fps
    )
    return VideoResponse(**video.model_dump(by_alias=False))

@router.get("/active", response_model=List[VideoResponse])
async def get_active_videos(user_id: str = Depends(get_current_user_id)):
    videos = await video_repo.get_videos_by_user(user_id)
    # Filter for active processing states
    active_videos = [v for v in videos if v.status in ['processing', 'queued', 'pending', 'preprocessed', 'uploaded']]
    return [VideoResponse(**v.model_dump(by_alias=False)) for v in active_videos]

@router.get("/archived", response_model=List[VideoResponse])
async def get_archived_videos(user_id: str = Depends(get_current_user_id)):
    videos = await video_repo.get_videos_by_user(user_id, archived=True)
    return [VideoResponse(**v.dict(by_alias=True)) for v in videos]

@router.post("/{video_id}/archive")
async def toggle_video_archive(video_id: str, user_id: str = Depends(get_current_user_id)):
    success = await video_repo.toggle_archive(video_id, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Video not found")
    return {"message": "Archive status toggled"}

@router.delete("/{video_id}")
async def delete_video(video_id: str, user_id: str = Depends(get_current_user_id)):
    success = await video_repo.delete_video(video_id, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Video not found")
    return {"message": "Video deleted"}

@router.get("/", response_model=List[VideoResponse])
async def get_my_videos(user_id: str = Depends(get_current_user_id)):
    videos = await video_repo.get_videos_by_user(user_id, archived=False)
    return [VideoResponse(**v.model_dump(by_alias=False)) for v in videos]

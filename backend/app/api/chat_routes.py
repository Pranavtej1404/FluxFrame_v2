from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth_utils import decode_access_token
from fastapi.security import OAuth2PasswordBearer
from app.repositories.video_repository import VideoRepository
from app.schemas.video_schema import VideoResponse
from typing import List

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
video_repo = VideoRepository()

async def get_current_user_id(token: str = Depends(oauth2_scheme)):
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    return payload.get("sub")

@router.get("/intro")
async def get_intro(user_id: str = Depends(get_current_user_id)):
    return {
        "message": f"Welcome back, Kinetic user. Ready to synthesize some high-fidelity frames today?"
    }

@router.get("/history", response_model=List[VideoResponse])
async def get_chat_history(user_id: str = Depends(get_current_user_id)):
    # Reuse the video repository to show previous interpolation sessions
    videos = await video_repo.get_videos_by_user(user_id)
    return [VideoResponse(**v.dict(by_alias=True)) for v in videos]

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorGridFSBucket
import os
from dotenv import load_dotenv
from app.models.video_model import VideoModel
from typing import List

load_dotenv()

class VideoRepository:
    def __init__(self):
        self.client = AsyncIOMotorClient(os.getenv("MONGO_URL"))
        self.db = self.client[os.getenv("DB_NAME", "fluxframe")]
        self.collection = self.db["videos"]
        self.fs = AsyncIOMotorGridFSBucket(self.db)

    async def create_video(self, video_data: dict) -> VideoModel:
        result = await self.collection.insert_one(video_data)
        video_data["_id"] = result.inserted_id
        return VideoModel(**video_data)

    async def get_videos_by_user(self, user_id: str, archived: bool = False) -> List[VideoModel]:
        cursor = self.collection.find({"user_id": user_id, "is_archived": archived}).sort("created_at", -1)
        videos = await cursor.to_list(length=100)
        return [VideoModel(**v) for v in videos]

    async def toggle_archive(self, video_id: str, user_id: str) -> bool:
        from bson import ObjectId
        video = await self.collection.find_one({"_id": ObjectId(video_id), "user_id": user_id})
        if not video:
            return False
        
        new_status = not video.get("is_archived", False)
        await self.collection.update_one(
            {"_id": ObjectId(video_id)},
            {"$set": {"is_archived": new_status}}
        )
        return True

    async def delete_video(self, video_id: str, user_id: str) -> bool:
        from bson import ObjectId
        result = await self.collection.delete_one({"_id": ObjectId(video_id), "user_id": user_id})
        return result.deleted_count > 0

    async def upload_to_gridfs(self, filename: str, content: bytes) -> str:
        grid_id = await self.fs.upload_from_stream(filename, content)
        return str(grid_id)

    async def get_from_gridfs(self, file_id: str) -> bytes:
        from bson import ObjectId
        import io
        grid_out = await self.fs.open_download_stream(ObjectId(file_id))
        return await grid_out.read()

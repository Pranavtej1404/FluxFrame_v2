import os
from datetime import datetime
from typing import Optional
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from app.models.user_model import User
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "fluxframe")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]
users_collection = db["users"]

class UserRepository:
    @staticmethod
    async def create_user(email: str, password_hash: str) -> str:
        user_dict = {
            "email": email,
            "password_hash": password_hash,
            "created_at": datetime.utcnow()
        }
        result = await users_collection.insert_one(user_dict)
        return str(result.inserted_id)

    @staticmethod
    async def get_user_by_email(email: str) -> Optional[dict]:
        user = await users_collection.find_one({"email": email})
        if user:
            user["_id"] = str(user["_id"])
        return user

    @staticmethod
    async def get_user_by_id(user_id: str) -> Optional[dict]:
        user = await users_collection.find_one({"_id": ObjectId(user_id)})
        if user:
            user["_id"] = str(user["_id"])
        return user

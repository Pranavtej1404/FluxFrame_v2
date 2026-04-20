import os
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME", "fluxframe")

client = MongoClient(MONGO_URL)
db = client[DB_NAME]
videos_collection = db["videos"]
users_collection = db["users"]

def seed_data():
    # Get the first user to assign videos
    user = users_collection.find_one()
    if not user:
        print("No users found. Please sign up first.")
        return

    user_id = str(user["_id"])
    print(f"Seeding videos for user: {user_id}")

    dummy_videos = [
        {
            "user_id": user_id,
            "title": "Neon_Void_Sequence_01",
            "thumbnail_url": "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=500&auto=format&fit=crop",
            "video_url": "#",
            "status": "success",
            "fps": 120,
            "render_time": "4m 12s",
            "created_at": datetime.utcnow()
        },
        {
            "user_id": user_id,
            "title": "Kinetic_Drive_Simulation",
            "thumbnail_url": "https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=500&auto=format&fit=crop",
            "video_url": "#",
            "status": "success",
            "fps": 60,
            "render_time": "12m 45s",
            "created_at": datetime.utcnow()
        },
        {
            "user_id": user_id,
            "title": "Processing_Sample_X",
            "thumbnail_url": "https://images.unsplash.com/photo-1633167606207-d840b5070fc2?q=80&w=500&auto=format&fit=crop",
            "video_url": "#",
            "status": "processing",
            "fps": 120,
            "render_time": None,
            "created_at": datetime.utcnow()
        }
    ]

    videos_collection.insert_many(dummy_videos)
    print("Successfully seeded 3 dummy videos.")

if __name__ == "__main__":
    seed_data()

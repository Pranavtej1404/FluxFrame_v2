from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from app.api import auth_routes, video_routes, chat_routes

app = FastAPI(title="FluxFrame API", version="0.1.0")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create static directories if they don't exist
UPLOAD_DIR = "static/uploads"
THUMBNAIL_DIR = "static/thumbnails"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(THUMBNAIL_DIR, exist_ok=True)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routes
app.include_router(auth_routes.router, prefix="/api/auth", tags=["auth"])
app.include_router(video_routes.router, prefix="/api/videos", tags=["videos"])
app.include_router(chat_routes.router, prefix="/api/chat", tags=["chat"])

from app.api.video_routes import video_service

@app.on_event("startup")
async def startup_event():
    # Start the GPU Job Queue Worker
    video_service.start_worker()
    print("Application Startup: Video Worker Initialized")

@app.get("/")
async def root():
    return {"message": "Welcome to FluxFrame AI API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

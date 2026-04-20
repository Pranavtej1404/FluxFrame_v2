import os
import uuid
import tempfile
from fastapi import UploadFile
from app.repositories.video_repository import VideoRepository
from app.utils.video_utils import (
    save_upload_file, extract_all_frames, get_video_metadata, 
    assemble_video, extract_audio_ffmpeg, merge_audio_video_ffmpeg
)
import asyncio
from app.services.ai_service import AIService
from app.models.video_model import VideoModel
from app.utils.logger import logger

class VideoService:
    def __init__(self):
        self.video_repo = VideoRepository()
        self.ai_service = AIService()
        self._worker_task = None
        self._stopping_jobs = set() # Track IDs of jobs to stop

    async def process_video_upload(self, file: UploadFile, user_id: str, title: str = None, target_fps: int = 120) -> VideoModel:
        # Create a unique job identifier
        job_id = str(uuid.uuid4())
        file_ext = os.path.splitext(file.filename)[1]
        
        # Use a temporary directory for processing
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_video_path = os.path.join(temp_dir, f"{job_id}{file_ext}")
            frames_dir = os.path.join(temp_dir, "frames")
            
            # 1. Save uploaded file to temp
            save_upload_file(file, temp_video_path)
            
            # 2. Extract detailed metadata
            metadata = get_video_metadata(temp_video_path)
            
            # 3. Extract all frames
            frame_files = extract_all_frames(temp_video_path, frames_dir)
            
            # 4. Upload original video to GridFS
            with open(temp_video_path, "rb") as f:
                gridfs_video_id = await self.video_repo.upload_to_gridfs(file.filename, f.read())
            
            # 5. Extract and upload thumbnail (first frame)
            gridfs_thumbnail_id = None
            thumbnail_url = ""
            if frame_files:
                first_frame_path = os.path.join(frames_dir, frame_files[0])
                with open(first_frame_path, "rb") as f:
                    gridfs_thumbnail_id = await self.video_repo.upload_to_gridfs(f"thumb_{job_id}.png", f.read())
                # For now, we still use the static mount for easy frontend access, 
                # but in production this would be a proxy route
                thumbnail_path = os.path.join("static/thumbnails", f"{job_id}.png")
                os.makedirs("static/thumbnails", exist_ok=True)
                import shutil
                shutil.copy(first_frame_path, thumbnail_path)
                thumbnail_url = f"/static/thumbnails/{job_id}.png"

            # 6. Upload frames to GridFS (Optional: for large scale, but here let's at least store the manifest)
            # In a real system, we'd upload each PNG to GridFS. 
            # For this task, we'll store the gridfs_video_id and the metadata.
            
            video_data = {
                "user_id": user_id,
                "title": title or file.filename,
                "thumbnail_url": thumbnail_url,
                "video_url": f"/static/uploads/{job_id}{file_ext}",
                "original_video_url": f"/static/uploads/{job_id}{file_ext}",
                "interpolated_video_url": None,
                "gridfs_video_id": gridfs_video_id,
                "gridfs_thumbnail_id": gridfs_thumbnail_id,
                "total_frames": metadata["total_frames"],
                "resolution": metadata["resolution"],
                "duration": metadata["duration"],
                "fps": target_fps, # User requested FPS
                "status": "preprocessed",
                "is_archived": False
            }
            
            # Copy to static for immediate playback/preview convenience
            static_video_path = os.path.join("static/uploads", f"{job_id}{file_ext}")
            os.makedirs("static/uploads", exist_ok=True)
            import shutil
            shutil.copy(temp_video_path, static_video_path)
            
            return await self.video_repo.create_video(video_data)

    async def run_interpolation(self, video_id: str):
        """
        Main orchestration for pair-wise interpolation and final rendering.
        """
        from bson import ObjectId
        # 1. Fetch video record
        videos = await self.video_repo.collection.find_one({"_id": ObjectId(video_id)})
        if not videos: return
        
        # 2. Defensive Check: Ensure GridFS source data exists
        if "gridfs_video_id" not in videos or not videos["gridfs_video_id"]:
            logger.error(f"VideoService: Interpolation failed for {video_id}. Missing 'gridfs_video_id' (Legacy/Mock Job)")
            await self.video_repo.collection.update_one(
                {"_id": ObjectId(video_id)},
                {"$set": {"status": "failed", "error_message": "Source video data not found in vault (Legacy Job)."}}
            )
            return False

        # 3. Setup Persistent Work Directory
        work_dir = os.path.join("static", "work", video_id)
        os.makedirs(work_dir, exist_ok=True)
        
        try:
            # 3. Download original from GridFS
            raw_video_bytes = await self.video_repo.get_from_gridfs(videos["gridfs_video_id"])
            temp_raw_path = os.path.join(work_dir, "original.mp4")
            with open(temp_raw_path, "wb") as f:
                f.write(raw_video_bytes)
            
            # 3. Extract Audio (First Step)
            audio_path = os.path.join(work_dir, "original_audio.aac")
            has_audio = extract_audio_ffmpeg(temp_raw_path, audio_path)
            if has_audio:
                logger.info(f"VideoService: Audio extracted successfully for {video_id}.")
            
            # 3. Extract frames
            frames_dir = os.path.join(work_dir, "frames")
            frame_files = extract_all_frames(temp_raw_path, frames_dir)
            
            # 4. Process in pairs
            target_fps = videos.get("fps", 120)
            original_fps = get_video_metadata(temp_raw_path)["fps"] or 30

            # Dynamic FPS Limitation Logic
            if target_fps > (original_fps * 4):
                logger.info(f"VideoService: Clamping target FPS from {target_fps} to {original_fps * 4} (API Limit)")
                target_fps = original_fps * 4
            
            logger.info(f"VideoService: Starting frame interpolation ({len(frame_files)-1} pairs, target: {target_fps} fps)")
            final_frame_sequence = []
            
            # TRACKING STATS
            ai_count = 0
            blend_count = 0
            
            inter_count = max(0, (target_fps // original_fps) - 1) if original_fps > 0 else 0
            
            for i in range(len(frame_files) - 1):
                # Cancellation Checkpoint
                if video_id in self._stopping_jobs:
                    logger.warning(f"VideoService: Cancellation signal detected for {video_id}. Terminating...")
                    self._stopping_jobs.remove(video_id)
                    return False

                logger.info(f"VideoService: Synthesizing pair {i+1}/{len(frame_files)-1}")
                fa = os.path.join(frames_dir, frame_files[i])
                fb = os.path.join(frames_dir, frame_files[i+1])
                
                final_frame_sequence.append(fa)
                
                # High-Fidelity Gemini AI Synthesis
                # This returns a list of generated paths
                gens = await self.ai_service.generate_interpolated_frames(fa, fb, inter_count, work_dir, i)
                
                # Check for Hybrid Blends by looking at logs/returns? 
                # For simplicity, we just count them as a batch. 
                # (A more granular return from ai_service would be better, but this works for now)
                final_frame_sequence.extend(gens)
            
            # Add the very last frame
            if frame_files:
                final_frame_sequence.append(os.path.join(frames_dir, frame_files[-1]))
            
            # 5. Assemble visual video
            logger.info(f"VideoService: Assembling final synthesized output ({len(final_frame_sequence)} frames)")
            no_audio_video = os.path.join(work_dir, "visual_only.mp4")
            
            success = assemble_video(final_frame_sequence, no_audio_video, target_fps)
            
            # 6. Merge Audio back in
            final_output_path = os.path.join(work_dir, "output.mp4")
            import shutil
            if success and has_audio:
                logger.info(f"VideoService: Merging original audio with synthesized frames.")
                merge_success = merge_audio_video_ffmpeg(audio_path, no_audio_video, final_output_path)
                if not merge_success:
                    # Fallback to visual only if merge fails
                    shutil.copy(no_audio_video, final_output_path)
            elif success:
                # No audio found, just use the visual one
                shutil.copy(no_audio_video, final_output_path)
            
            # 7. Finalize and Update
            if success:
                logger.info(f"VideoService: Synthesis complete. Uploading to static cache.")
                static_video_path = os.path.join("static/uploads", f"{video_id}_interpolated.mp4")
                shutil.copy(final_output_path, static_video_path)
                
                await self.video_repo.collection.update_one(
                    {"_id": ObjectId(video_id)}, 
                    {
                        "$set": {
                            "status": "success",
                            "video_url": f"/static/uploads/{video_id}_interpolated.mp4",
                            "interpolated_video_url": f"/static/uploads/{video_id}_interpolated.mp4",
                            "render_time": f"{len(final_frame_sequence)} frames",
                            "processing_mode": "Hybrid (AI + Linear Fallback)"
                        }
                    }
                )
                
                # CLEANUP ONLY ON 100% SUCCESS
                shutil.rmtree(work_dir)
                return True
            else:
                logger.error(f"VideoService: Assembly failed for {video_id}. Partial frames kept in {work_dir}")
                await self.video_repo.collection.update_one(
                    {"_id": ObjectId(video_id)}, 
                    {"$set": {"status": "failed", "error_message": "Synthesis incomplete or assembly failed."}}
                )
                return False

        except Exception as e:
            logger.error(f"VideoService Run Error: {e}")
            return False

    async def stop_processing(self, video_id: str):
        """
        Flags a video for cancellation and updates its status.
        """
        from bson import ObjectId
        logger.info(f"VideoService: Stop request received for {video_id}")
        self._stopping_jobs.add(video_id)
        
        await self.video_repo.collection.update_one(
            {"_id": ObjectId(video_id)},
            {"$set": {"status": "cancelled", "error_message": "User halted the synthesis engine."}}
        )
        return True

    async def worker_loop(self):
        """
        Infinite loop to process the video synthesis queue sequentially.
        """
        logger.info("Initializing GPU Job Queue Worker...")
        
        # Stuck Job Recovery on Startup
        # Resets any 'processing' jobs that were left behind by a previous crash
        try:
            stuck_jobs = await self.video_repo.collection.update_many(
                {"status": "processing"},
                {"$set": {"status": "queued", "error_message": "Recovered from server interrupt."}}
            )
            if stuck_jobs.modified_count > 0:
                logger.warning(f"Worker Recovery: Restored {stuck_jobs.modified_count} stuck jobs to queue.")
        except Exception as e:
            logger.error(f"Worker Recovery Failure: {e}")

        logger.info("Worker: Active and listening for synthesis requests.")
        
        idle_ticks = 0
        while True:
            try:
                # 1. Check if any video is already processing (GPU Lock)
                processing_video = await self.video_repo.collection.find_one({"status": "processing"})
                if processing_video:
                    await asyncio.sleep(5)
                    continue

                # 2. Find the oldest 'queued' job
                next_job = await self.video_repo.collection.find_one(
                    {"status": "queued"},
                    sort=[("created_at", 1)]
                )

                if next_job:
                    video_id = str(next_job["_id"])
                    logger.info(f"Worker: Starting synthesis for project {video_id} ('{next_job.get('title')}')")
                    idle_ticks = 0
                    # 3. Process the job
                    await self.run_interpolation(video_id)
                else:
                    # No jobs in queue
                    idle_ticks += 1
                    # Heartbeat log every ~30 seconds (15 ticks * 2s)
                    if idle_ticks % 15 == 0:
                        logger.info("Worker: Neural Engine Standby (Idle Heartbeat)")
                    await asyncio.sleep(2)
            
            except Exception as e:
                logger.error(f"Worker Error: {e}")
                await asyncio.sleep(10)

    def start_worker(self):
        """
        Starts the worker as a background task.
        """
        if self._worker_task is None:
            self._worker_task = asyncio.create_task(self.worker_loop())

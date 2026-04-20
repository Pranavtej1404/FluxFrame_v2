import cv2
import os
import shutil
import subprocess
from fastapi import UploadFile
from app.utils.logger import logger

def extract_audio_ffmpeg(video_path: str, audio_output_path: str):
    """
    Extracts audio from a video file into an AAC or MP3 container.
    """
    try:
        # -vn: no video, -acodec copy: use original audio codec if possible
        cmd = ["ffmpeg", "-y", "-i", video_path, "-vn", "-acodec", "aac", audio_output_path]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return True
    except Exception as e:
        logger.warning(f"Audio Extraction: Failed to extract audio. (FFmpeg might be missing). {e}")
        return False

def merge_audio_video_ffmpeg(audio_path: str, video_path: str, output_path: str):
    """
    Merges an audio file with a visual video file.
    """
    try:
        # -map 0:a: use audio from first input, -map 1:v: use video from second input
        # -shortest: end when the shortest input ends
        cmd = ["ffmpeg", "-y", "-i", audio_path, "-i", video_path, "-c:v", "copy", "-c:a", "aac", "-map", "1:v:0", "-map", "0:a:0", "-shortest", output_path]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return True
    except Exception as e:
        logger.warning(f"Audio Merge: Failed to merge audio. {e}")
        return False

def save_upload_file(upload_file: UploadFile, destination: str):
    try:
        with open(destination, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
    finally:
        upload_file.file.close()

def extract_all_frames(video_path: str, output_dir: str) -> list:
    """
    Extracts all frames of a video and saves them as PNGs in output_dir.
    Returns a list of filenames.
    """
    os.makedirs(output_dir, exist_ok=True)
    frame_files = []
    try:
        cap = cv2.VideoCapture(video_path)
        count = 0
        while cap.isOpened():
            success, frame = cap.read()
            if not success:
                break
            
            frame_name = f"frame_{count:06d}.png"
            frame_path = os.path.join(output_dir, frame_name)
            cv2.imwrite(frame_path, frame)
            frame_files.append(frame_name)
            count += 1
        cap.release()
    except Exception as e:
        print(f"Error extracting frames: {e}")
    return frame_files

def get_video_metadata(video_path: str) -> dict:
    """
    Extracts metadata (FPS, count, resolution, duration) from video.
    """
    metadata = {
        "fps": 0,
        "total_frames": 0,
        "resolution": "Unknown",
        "duration": 0.0
    }
    try:
        cap = cv2.VideoCapture(video_path)
        if cap.isOpened():
            metadata["fps"] = int(cap.get(cv2.CAP_PROP_FPS)) if cap.get(cv2.CAP_PROP_FPS) else 0
            metadata["total_frames"] = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
            metadata["resolution"] = f"{width}x{height}"
            if metadata["fps"] > 0:
                metadata["duration"] = metadata["total_frames"] / metadata["fps"]
        cap.release()
    except Exception as e:
        print(f"Error getting metadata: {e}")
    return metadata

def assemble_video(frame_paths: list, output_path: str, fps: int):
    """
    Assembles a list of frame images into a video file.
    """
    if not frame_paths:
        return False
    
    try:
        # Read first frame to get dimensions
        first_frame = cv2.imread(frame_paths[0])
        height, width, layers = first_frame.shape
        
        # Prioritize 'mp4v' for maximum compatibility on Windows without OpenH264
        codecs = ['mp4v', 'avc1', 'H264']
        video = None
        
        for c in codecs:
            try:
                fourcc = cv2.VideoWriter_fourcc(*c)
                video = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
                if video.isOpened():
                    logger.info(f"VideoWriter: Successfully initialized using '{c}' codec.")
                    break
            except:
                continue
                
        if not video or not video.isOpened():
            logger.error("VideoWriter: Failed to initialize any video codec.")
            return False
        
        missing_count = 0
        for p in frame_paths:
            if not os.path.exists(p):
                missing_count += 1
                continue
                
            img = cv2.imread(p)
            if img is not None:
                video.write(img)
            else:
                missing_count += 1
        
        if missing_count > 0:
            logger.warning(f"VideoWriter: Skipped {missing_count}/{len(frame_paths)} frames. Assembly marked as INCOMPLETE.")
            video.release()
            return False
            
        video.release()
        return True
    except Exception as e:
        print(f"Error assembling video: {e}")
        return False

def mock_generate_frames(frame_a_path: str, frame_b_path: str, count: int, output_dir: str, pair_index: int) -> list:
    """
    Simulates high-fidelity frame interpolation by blending Frame A and B.
    """
    generated_paths = []
    img_a = cv2.imread(frame_a_path)
    img_b = cv2.imread(frame_b_path)
    
    for i in range(1, count + 1):
        alpha = i / (count + 1)
        # Blend frames line-by-line or just add simple overlay for 'feel'
        blended = cv2.addWeighted(img_a, 1 - alpha, img_b, alpha, 0)
        
        gen_name = f"gen_{pair_index:06d}_{i:02d}.png"
        gen_path = os.path.join(output_dir, gen_name)
        cv2.imwrite(gen_path, blended)
        generated_paths.append(gen_path)
        
    return generated_paths

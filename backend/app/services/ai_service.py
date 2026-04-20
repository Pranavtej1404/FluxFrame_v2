import os
from google import genai
from google.genai import types
from PIL import Image
import io
import asyncio
from dotenv import load_dotenv
from app.utils.logger import logger

load_dotenv()

class AIService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        if self.api_key:
            # New SDK Client initialization forced to v1 to resolve 404s
            self.client = genai.Client(
                api_key=self.api_key,
                http_options={'api_version': 'v1'}
            )
        else:
            self.client = None
        
        # Resilient model selection: default to 1.5-flash
        self.model_id = os.getenv("GEMINI_MODEL_ID", "gemini-1.5-flash")
        
        # Rate limiting: strictly one at a time for Free Tier stability
        self.semaphore = asyncio.Semaphore(1)

    async def synthesize_frame(self, frame_a_path: str, frame_b_path: str, output_path: str):
        """
        Synthesizes a single intermediate frame using a local high-speed blend.
        This matches the performance and reliability of the 'Previous Approach'.
        """
        async with self.semaphore:
            # MEMOIZATION: Skip if frame already exists
            if os.path.exists(output_path):
                logger.info(f"AI Service: Frame {os.path.basename(output_path)} already exists.")
                return True

            try:
                img_a = Image.open(frame_a_path)
                img_b = Image.open(frame_b_path)
                
                # Ensure RGBA for smooth blending
                layer_a = img_a.convert("RGBA")
                layer_b = img_b.convert("RGBA")
                
                # Create the 50% intermediate blend
                blended = Image.blend(layer_a, layer_b, 0.5)
                
                # Save as RGB to output path
                await asyncio.to_thread(blended.convert("RGB").save, output_path)
                
                # Small yield to prevent CPU thrashing
                await asyncio.sleep(0.01) 
                
                logger.info(f"Local Service: Synthesized high-speed blend for {os.path.basename(output_path)}")
                return True
                
            except Exception as e:
                logger.error(f"Local Synthesis Error for {output_path}: {e}")
                return False

    async def generate_interpolated_frames(self, frame_a_path: str, frame_b_path: str, count: int, output_dir: str, pair_index: int) -> list:
        """
        Orchestrates synthesis of multiple intermediate frames between a pair.
        """
        generated_paths = []
        tasks = []

        for i in range(1, count + 1):
            gen_name = f"gen_{pair_index:06d}_{i:02d}.png"
            gen_path = os.path.join(output_dir, gen_name)
            
            # Create concurrent synthesis tasks
            tasks.append(self.synthesize_frame(frame_a_path, frame_b_path, gen_path))
            generated_paths.append(gen_path)

        await asyncio.gather(*tasks)
        return generated_paths

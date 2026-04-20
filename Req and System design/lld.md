

# Low-Level Design (LLD)

## AI Video Frame Interpolation Platform

---

# 1. Backend Service Architecture

The backend is implemented as a **FastAPI-based API Gateway** responsible for authentication, chat session management, video uploads, and job orchestration.

The backend follows a **layered architecture**.

### Layers

Presentation Layer
Handles HTTP requests and responses.

Service Layer
Contains business logic and orchestration.

Data Access Layer
Handles MongoDB operations.

Infrastructure Layer
Handles external integrations such as Redis queues, GridFS storage, and worker communication.

---

# 2. Backend Project Structure

backend/

app/

main.py
config.py

api/

auth_routes.py
chat_routes.py
video_routes.py
job_routes.py

services/

auth_service.py
chat_service.py
video_service.py
job_service.py

repositories/

user_repository.py
chat_repository.py
video_repository.py
job_repository.py

models/

user_model.py
chat_model.py
video_model.py
job_model.py

schemas/

auth_schema.py
chat_schema.py
video_schema.py
job_schema.py

queue/

celery_app.py
task_dispatcher.py

workers/

preprocess_worker.py
inference_worker.py
superres_worker.py
postprocess_worker.py

storage/

gridfs_storage.py

utils/

video_utils.py
auth_utils.py

---

# 3. Authentication Design

Authentication uses **JWT tokens**.

## Auth Flow

1. User registers
2. Password stored using bcrypt hash
3. Login validates credentials
4. JWT token issued
5. Token required for all API requests

---

## Auth APIs

POST /api/auth/signup

Request

{
email: string
password: string
}

Response

{
user_id: string
token: string
}

---

POST /api/auth/login

Request

{
email: string
password: string
}

Response

{
token: string
}

---

GET /api/auth/me

Response

{
user_id: string
email: string
}

---

# 4. Chat Session Design

Each chat represents a **workspace for video interpolation experiments**.

A chat session contains:

* uploaded videos
* processing jobs
* generated outputs

---

## Chat APIs

Create chat

POST /api/chats

Request

{
title: string
}

Response

{
chat_id: string
title: string
created_at: timestamp
}

---

Get all chats

GET /api/chats

Response

[
{
chat_id: string
title: string
created_at: timestamp
}
]

---

Get chat details

GET /api/chats/{chat_id}

---

Delete chat

DELETE /api/chats/{chat_id}

---

# 5. Video Upload Design

Videos are uploaded inside a chat session.

Uploaded files are stored in **GridFS**.

Metadata is stored in the **Videos collection**.

---

## Upload API

POST /api/chats/{chat_id}/videos

Request

multipart/form-data

file: video

---

Response

{
video_id: string
filename: string
status: "uploaded"
original_video_url: string
}

---

# 6. Interpolation Job API

Users submit interpolation jobs using uploaded videos.

---

POST /api/jobs

Request

{
chat_id: string
video_id: string
target_fps: number
intermediate_frames: number
cfg_scale: number
resolution_mode: string
}

---

Response

{
job_id: string
status: "queued"
}

---

## Get Job Status

GET /api/jobs/{job_id}

Response

{
job_id: string
status: string
progress: number
original_video_url: string
interpolated_video_url: string
}

---

# 7. MongoDB Data Model

The system uses **MongoDB collections**.

```mermaid
erDiagram
    USER ||--o{ CHAT : owns
    CHAT ||--o{ VIDEO : contains
    CHAT ||--o{ JOB : tracks
    VIDEO ||--o{ JOB : processed_by
    VIDEO ||--o{ FRAME : decomposes_into
    JOB ||--o{ FRAME : generates
    
    USER{
        string id PK
        string email
        string password_hash
        string created_at
    }

    CHAT{
        string id PK
        string user_id FK
        string title
        string created_at
    }

    VIDEO{
        string id PK
        string chat_id FK
        string gridfs_file_id
        string original_video_url
        string interpolated_video_url
        string filename
        int duration
        string resolution
    }

    JOB{
        string id PK
        string chat_id FK
        string video_id FK
        string status
        int target_fps
        float cfg_scale
        string output_video_id FK
        string error_message
    }

    FRAME{
        string id PK
        string video_id FK
        string job_id FK
        int sequence_number
        string gridfs_id
        bool is_generated
    }

```
---

## Users Collection

{
_id: ObjectId
email: string
password_hash: string
created_at: date
}

Indexes

email (unique)

---

## Chats Collection

{
_id: ObjectId
user_id: ObjectId
title: string
created_at: date
}

Indexes

user_id

---

## Videos Collection

{
_id: ObjectId
chat_id: ObjectId
filename: string
gridfs_file_id: ObjectId
original_video_url: string
interpolated_video_url: string
resolution: string
duration: number
created_at: date
}

Indexes

chat_id

---

## Jobs Collection

{
_id: ObjectId
chat_id: ObjectId
video_id: ObjectId

status: string

target_fps: number
intermediate_frames: number
cfg_scale: number
resolution_mode: string

retry_count: number

created_at: date
updated_at: date

output_video_id: ObjectId

error_message: string
}

Indexes

chat_id
video_id
status

---

# 8. Job Queue Design

The system uses **Redis with Celery workers**.

When a job is created, a message is pushed to Redis.

---

## Queue Payload

{
job_id: string
video_id: string
target_fps: number
intermediate_frames: number
cfg_scale: number
resolution_mode: string
}

---

# 9. Worker Processing Architecture

The pipeline contains four workers.

1 Preprocessing Worker
2 Diffusion Inference Worker
3 Super Resolution Worker
4 Postprocessing Worker

Each worker updates job status.

---

# 10. Preprocessing Worker Design

Responsibilities

* Download video from GridFS
* Extract frames using FFmpeg
* Extract audio track
* Normalize frame resolution
* Convert frames to PNG
* Save frames in storage
* Generate frame metadata
* **Cleanup Note**: Frames are treated as transient session data.

Output

frame directory
audio file
frame manifest file

Job status updated to

preprocessing_complete

---

# 11. Diffusion Inference Worker Design

Responsibilities

* Load frame pairs
* Send frame pairs to GPU inference service
* Generate intermediate frames
* Save generated frames

Frame Pair Example

Frame1 → Frame2

If intermediate_frames = 3

Generated frames

Frame1
Gen1
Gen2
Gen3
Frame2

---

Output

generated frame sequence

Job status updated to

model_inference_complete

---

# 12. Super Resolution Worker Design

Responsibilities

* Load generated frames
* Apply ESRGAN or diffusion SR model
* Enhance resolution
* Replace low-resolution frames

Output

enhanced frames

Job status updated to

super_resolution_complete

---

# 13. Postprocessing Worker Design

Responsibilities

* Merge original and generated frames
* Maintain correct frame order
* Rebuild video using FFmpeg
* Merge original audio
* Encode using H264

Output

final video file

The final video is stored in GridFS.

completed

### Frame Cleanup
Immediately following successful video assembly, the worker deletes all temporary frame assets from storage to optimize disk utilization (Zero-Footprint Policy).

---

# 14. GPU Inference Service Design

Service exposes internal API.

---

## Interpolation Endpoint

POST /infer/interpolate

Request

{
frame_a_path: string
frame_b_path: string
steps: number
cfg_scale: number
}

---

Response

{
generated_frames: [
frame_path_1,
frame_path_2,
frame_path_3
]
}

---

# 15. Job State Lifecycle

Jobs move through the following states.

uploaded
queued
preprocessing
model_inference
super_resolution
post_processing
completed
failed

Workers update job states in MongoDB.

---

# 16. Error Handling

Possible failure scenarios

video decoding failure
model inference failure
GPU memory error
encoding error

Retry logic

retry_limit = 3

Job fields updated

retry_count
failed_stage
error_message

---

# 17. Video Processing Utilities

Utility module handles common operations.

video_utils.py

Functions

extract_frames(video_path)

extract_audio(video_path)

encode_video(frames_dir, audio_path)

get_video_metadata(video_path)

---

# 18. Storage Design

Large files stored in **MongoDB GridFS**.

Stored objects

uploaded videos
extracted frames
generated frames
audio streams
final videos

Metadata stored in MongoDB collections.

---

# 19. Security Design

Upload validation

allowed_formats

mp4
mov
mkv

Maximum size

2GB

API authentication

JWT middleware

Users can only access their own chats and jobs.

---

# 20. Observability Integration

Prometheus metrics include

API latency
queue size
worker throughput
job processing time
GPU utilization

Grafana dashboards visualize system metrics.

Sentry captures

backend exceptions
worker crashes
inference errors

---

# 21. Deployment Components

The system is deployed using containers.

Services include

frontend service
backend API service
redis queue
worker services
GPU inference service
MongoDB database
monitoring stack

Container orchestration can be done using Kubernetes.

---

# 22. Development Order (Implementation Plan)

Recommended development sequence.

1 Implement authentication APIs
2 Implement chat session APIs
3 Implement video upload service
4 Implement job creation API
5 Setup Redis queue and Celery workers
6 Implement preprocessing worker
7 Integrate GPU inference service
8 Implement super resolution worker
9 Implement postprocessing worker
10 Implement frontend chat workspace & responsive Navigation Drawer
11 Implement side-by-side video comparison and download logic
12 Implement zero-footprint storage & cleanup logic
13 Conduct end-to-end responsive verification


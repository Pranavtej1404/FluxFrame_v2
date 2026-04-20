

# High-Level Design (HLD)

## AI Video Frame Interpolation Platform

---

# 1. System Overview

The **AI Video Frame Interpolation Platform** is a distributed system that enables users to upload videos and generate intermediate frames using diffusion-based generative models.

The system is designed using a **microservice-based architecture** that separates:

* User-facing services
* Video processing pipeline
* GPU-based inference services
* Storage and metadata management

Video processing is handled asynchronously through a **queue-based pipeline**, allowing the system to process computationally intensive workloads without blocking user-facing services.

---

# 2. System Architecture

The platform consists of the following major components:

1. Frontend Application
2. API Gateway / Backend Service
3. Job Queue System
4. Video Processing Workers
5. GPU Model Inference Services
6. Storage Layer
7. Monitoring and Observability System

```mermaid

graph TD
    User((User)) -->|Upload/Query| FE[Next.js Frontend]
    FE -->|REST/JWT| AGW[FastAPI Gateway]
    
    %% Infrastructure Services
    subgraph "Infrastructure Layer (Independent Services)"
        DB[(MongoDB Service / GridFS)]
        Q[(Redis Message Broker)]
    end

    subgraph "App Services"
        AGW
    end

    subgraph "Processing Pipeline (Workers)"
        PRE[Preprocessing Worker]
        INF[GPU Diffusion Service]
        SR[Super Resolution Service]
        POST[Postprocessing Worker]
    end

    %% Communication Flows
    AGW <--> DB
    AGW -->|Dispatch Job| Q
    
    Q --> PRE
    PRE --> INF
    INF --> SR
    SR --> POST

    %% All Workers connect to DB for Blobs/Metadata
    PRE <--> DB
    INF <--> DB
    SR <--> DB
    POST <--> DB
    
    subgraph "Observability"
        PROM[Prometheus] --- GRAF[Grafana]
        SENTRY[Sentry Error Tracking]
    end
```

Each component operates independently and communicates through APIs or message queues.

---

# 3. Frontend Layer

Technology Stack

* Next.js
* TypeScript
* REST API communication
* WebSocket or polling for job updates

Responsibilities

* Landing page and authentication
* Chat-based workspace interface
* Video upload interface
* Interpolation parameter configuration
* Job status visualization
* Side-by-side video preview (Original vs. Interpolated)
* Instant download interface
* Responsive Sidebar Drawer for mobile navigation

UI Structure

The UI follows a **chat workspace model** where each chat represents a video processing session.

Main UI modules:

* Landing Page
* Login / Signup
* Chat Dashboard
* Chat Session Workspace
* Video Upload Component
* Interpolation Configuration Panel
* Job Status Viewer
* Dual-Stream Video Preview Player
* Mobile Navigation Drawer (Stateful)

The frontend communicates exclusively with the **Backend API Gateway**.

---

# 4. API Gateway (Backend Service)

Technology Stack

* FastAPI
* Python
* JWT authentication
* REST APIs

Responsibilities

* Handle client requests
* Authenticate users
* Validate video uploads
* Manage chat sessions
* Create interpolation jobs
* Store metadata in the database
* Dispatch processing tasks to the queue
* Provide job status updates
* Serve generated and original video links (Dual-Stream Support)
* Implement frame cleanup logic after video assembly

Key API Categories

User Management
Authentication and session management.

Chat Management
Create and manage chat sessions.

Video Management
Upload videos and retrieve video metadata.

Job Management
Create interpolation jobs and track processing status.

---

# 5. Job Queue System

Technology Stack

* Redis
* Celery / RQ workers

Purpose

The job queue manages asynchronous processing of video interpolation tasks.

Responsibilities

* Queue incoming processing tasks
* Distribute tasks to worker services
* Maintain job state transitions
* Retry failed jobs
* Enable horizontal scaling of workers

Job State Lifecycle

Uploaded
Queued
Preprocessing
Model Inference
Super Resolution
Post Processing
Completed
Failed

This architecture ensures that heavy workloads do not block the main API service.

---

# 6. Video Processing Pipeline

The video processing pipeline consists of multiple worker types that execute different stages of the processing workflow.

Pipeline stages:

1. Preprocessing
2. Diffusion Model Inference
3. Super Resolution
4. Postprocessing

Each stage consumes the output of the previous stage.

---

# 7. Preprocessing Worker

Technology Stack

* Python
* FFmpeg
* OpenCV

Responsibilities

* Extract frames from uploaded videos
* Extract audio streams
* Normalize frame dimensions
* Convert frames into model-compatible format
* Detect scene boundaries
* Perform motion estimation
* Generate metadata for frames
* **Zero-Footprint Policy**: Frames are processed as temporary blobs and purged upon successful synthesis to minimize persistent storage overhead.

Outputs

* normalized frames
* extracted audio
* preprocessing metadata
* frame manifests

The preprocessed frames are stored in **GridFS** and referenced in the database.

---

# 8. Model Inference Layer (GPU Services)

Inference services run on dedicated GPU servers to isolate computational workloads.

Two model services are used.

---

## Diffusion Model Service

Purpose

Generate intermediate frames between two original frames using diffusion-based generative models.

Inputs

* start frame
* end frame
* interpolation configuration
* CFG scale

Outputs

* generated intermediate frames

This service performs the primary interpolation computation.

---

## Super Resolution Service

Purpose

Enhance the resolution of generated frames.

Inputs

* generated frames
* optional reference frames

Outputs

* high-resolution frames

Typical model architectures used include ESRGAN or diffusion-based super-resolution models.

---

# 9. Postprocessing Worker

Technology Stack

* Python
* FFmpeg

Responsibilities

* Combine original and generated frames
* Maintain correct frame ordering
* Encode frames into a video stream
* Merge original audio track
* Produce final video output

Video Encoding

The final video is encoded using H.264 video and AAC audio.

### Cleanup Operations
Immediately following successful assembly, the postprocessing worker triggers the deletion of all intermediate frame assets associated with the job ID.

### Output
* original_video_url (Source)
* interpolated_video_url (Result)
* metadata describing processing results

The generated video is stored in **GridFS** and linked to the corresponding job record.

---

# 10. Storage Layer

The system uses two storage mechanisms.

---

## Metadata Storage

Technology

MongoDB

Purpose

Store metadata for:

* users
* chat sessions
* videos
* frames
* processing jobs
* model versions

Collections include:

Users
Chats
Videos
Frames
Jobs

---

## Media Storage

Technology

MongoDB GridFS

Purpose

Store large binary objects such as:

* uploaded videos
* extracted frames
* generated frames
* audio streams
* final processed videos

GridFS enables efficient streaming and storage of large media files.

---

# 11. Chat Workspace Architecture

The platform organizes video processing activities into **chat sessions**.

Each chat session stores:

* uploaded videos
* interpolation jobs
* generated outputs
* configuration parameters

Benefits

* organized experimentation
* easy job tracking
* reproducibility of results

---

# 12. Monitoring and Observability

Monitoring tools ensure system reliability and performance.

---

Metrics Collection

Technology

Prometheus

Metrics monitored include:

* API request latency
* worker throughput
* GPU utilization
* queue length
* job completion time

---

Visualization

Technology

Grafana

Dashboards display:

* system performance
* GPU usage
* worker activity
* storage utilization

---

Error Tracking

Technology

Sentry

Tracks:

* backend exceptions
* worker crashes
* model inference errors
* frontend runtime errors

---

# 13. Security Design

Authentication

JWT-based authentication for API access.

Upload Validation

Video files are validated for:

* file type
* file size
* format compliance

Access Control

Users can only access resources associated with their accounts.

Secure Downloads

Generated videos are served through authenticated endpoints or signed URLs.

---

# 14. Scalability Design

The architecture supports horizontal scaling.

Components that scale independently:

* API servers
* preprocessing workers
* GPU inference services
* postprocessing workers

Scaling mechanisms

* container orchestration
* worker auto-scaling
* GPU node scaling
* distributed queue management

This design allows the system to process multiple videos concurrently.

---

# 15. Deployment Architecture

The platform is deployed as containerized microservices.

Deployment components include:

Frontend service
Backend API service
Worker services
GPU inference services
MongoDB database
Redis queue system
Monitoring stack

Deployment platforms may include:

* Kubernetes
* AWS ECS
* Google Kubernetes Engine



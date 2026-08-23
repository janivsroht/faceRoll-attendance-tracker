## SayCheese: Attendance Tracker

A modern AI-powered attendance management system built for academic institutions.

The application combines a React + Tailwind UI with a FastAPI backend and face recognition-based attendance automation using the DeepFace ArcFace model.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Backend API](#backend-api)
- [Frontend](#frontend)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Project Structure](#project-structure)
- [License](#license)

---

## Overview

FaceRoll Attendance Tracker is designed to let professors manage courses, enroll students with face embeddings, and mark attendance from classroom photos.

Key strengths:

- End-to-end single-port deployment with FastAPI serving the built React application
- Secure professor authentication with JWT-based access control
- Enrollment flow that captures and stores face embeddings for each student
- Attendance marking via face recognition from uploaded class photos
- Clean dashboard with analytics, attendance reports, and export tools

---

## Architecture

The application is implemented as:

- **Backend:** FastAPI with SQLAlchemy, PostgreSQL, JWT authentication, and DeepFace-powered face embedding extraction
- **Frontend:** React + Vite + Tailwind CSS, including dark mode and polished UI components
- **Authentication:** Firebase auth integration for frontend login flow, synchronized with backend JWT issuance
- **Storage:** PostgreSQL database with normalized models for professors, courses, students, face embeddings, and attendance records
- **Deployment model:** React build artifacts in `frontend/dist` served by FastAPI via `StaticFiles`

---

## Features

- Professor registration and login
- Course creation and course-specific student rosters
- Student enrollment with photo upload and face embedding extraction
- Automatic attendance marking from group/class photos
- Attendance history and analytics
- Export attendance as CSV or plaintext roster report
- Single-port architecture to avoid CORS and proxy complexity

---

## Tech Stack

- Python 3.10 or lower
- FastAPI
- SQLAlchemy
- PostgreSQL
- DeepFace (ArcFace + MTCNN)
- React 19
- Vite
- Tailwind CSS
- Firebase Authentication
- JWT via `python-jose`
- PostgreSQL driver `psycopg2-binary`

---

## Getting Started

### Prerequisites

- Python 3.10 or lower
- Node.js 20+ and npm
- PostgreSQL

> ⚠️ This repository depends on older ML compatibility for TensorFlow and DeepFace. Do not use Python 3.11+.

### 1. Configure the database

Create a PostgreSQL database and update `.env` in the project root:

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/attendance_db
SECRET_KEY=your-super-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=120
```

### 2. Install backend dependencies

```powershell
cd d:\psd\faceRoll-attendance-tracker
python -m venv venv
venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Install frontend dependencies and build assets

```powershell
cd frontend
npm install
npm run build
```

### 4. Run the application

From the root directory:

```powershell
cd ..
venv\Scripts\activate
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open:

- `http://localhost:8000/` for the app
- `http://localhost:8000/docs` for FastAPI Swagger UI

---

## Backend API

### Authentication

- `POST /auth/register`
  - Register a new professor
- `POST /auth/login`
  - Issue JWT access token

### Courses

- `GET /courses/`
  - List professor-owned courses
- `POST /courses/`
  - Create a new course

### Students

- `POST /students/enroll`
  - Enroll a student with a face photo and generate embeddings
- `GET /students/course/{course_id}`
  - List students in a course
- `DELETE /students/{student_id}`
  - Remove a student and related attendance/embeddings

### Attendance

- `POST /attendance/mark`
  - Upload a classroom photo and auto-mark attendance
- `GET /attendance/{course_id}`
  - Retrieve recorded attendance for a course

---

## Frontend

The frontend provides:

- Login and Google sign-in flows via Firebase
- Course selection and creation
- Student roster management
- Photo enrollment workflow for face embedding generation
- Attendance dashboard with analytics, export, and manual overrides
- Live clock, trend charts, and polished responsive UI

### Development mode

For local frontend development with hot reloading:

```powershell
cd frontend
npm run dev
```

If the backend is running on port `8000`, the frontend is configured to proxy API requests.

---

## Deployment Notes

- Build the React app before deploying the backend so `frontend/dist` exists.
- The backend mounts `frontend/dist` on `/` when present.
- Keep environment values and database connection secure in production.
- The face recognition model uses temporary files and DeepFace inference, so ensure the host has sufficient disk and memory resources.

---

## Troubleshooting

- `ImportError` or install failures: verify Python version is `3.10` or lower.
- `Database connection refused`: confirm PostgreSQL is running and `DATABASE_URL` is correct.
- `frontend/dist not found`: run `npm run build` inside `frontend`.
- `401 Unauthorized`: check that the frontend `token` is stored and the backend receives `Authorization: Bearer <token>`.

---

## Project Structure

- `app/` — FastAPI backend and business logic
  - `api/v1/` — route modules
  - `core/` — config, security, and dependencies
  - `db/` — SQLAlchemy models and session management
  - `schemas/` — request/response models
  - `services/face_service.py` — face embedding extraction and matching
- `frontend/` — React UI
  - `src/` — app pages, components, context, API wrapper
  - `public/` — static assets
- `requirements.txt` — Python dependencies
- `frontend/package.json` — frontend dependencies

---

## License

This repository does not include an explicit license. Add one before using it in production.

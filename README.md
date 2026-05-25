# Smart AI Attendance System Using Face Recognition 🚀

A professional, production-grade attendance management system for academic institutions utilizing a unified single-port architecture.

- **Frontend:** React + Tailwind CSS + Framer Motion (Glassmorphic Faculty Dashboard)
- **Backend:** FastAPI REST API (Python 3.10 or lower — do NOT upgrade Python version)
- **AI Engine:** OpenCV + MediaPipe + DeepFace / ArcFace (Embeddings-based matching)
- **Database:** PostgreSQL (with `pgvector` / standard relationships)

---

## 🛠️ E2E Single-Port Unified Architecture

Both the React frontend and the FastAPI backend run seamlessly on a **single unified port (`8000`)**. The built frontend assets are mounted and served directly by the FastAPI server, completely eliminating CORS mismatches, DNS lag, and multi-process coordination issues.

---

## ⚙️ Initial Setup Guide (After Pulling)

Follow these steps to configure your local development environment:

### 1. Database Configuration (PostgreSQL)
1. Make sure your local PostgreSQL server is active.
2. Create a new database named `attendance_db`.
3. In the root of the project, create a `.env` file with the following database connection string (replace `yourpassword` with your real PostgreSQL password):
   ```env
   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/attendance_db
   SECRET_KEY=e8a8b1c4e7bdc1605f63d76e73f9828d54157d197cd16dbd
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=120
   ```
   *(Note: The FastAPI engine automatically provisions all required SQL tables, keys, and schemas inside PostgreSQL on its first startup!)*

### 2. Python Virtual Environment Setup (Python 3.10 or Lower Only)
Because modern machine learning packages (like TensorFlow and DeepFace) have strict compatibility constraints, you **MUST use Python 3.10 or a lower version** (e.g. Python 3.9 or 3.10). 

> [!WARNING]
> Please keep the Python version at **3.10 or lower** instead of upgrading the Python version! Upgrading to higher Python versions (like 3.11, 3.12, 3.13, or 3.14) will cause installation failures with TensorFlow and DeepFace.

1. In the root directory, create your virtual environment (using Python 3.10 or lower, such as your macOS native `/usr/bin/python3` which is Python 3.9):
   ```bash
   rm -rf venv
   /usr/bin/python3 -m venv venv
   ```
2. Upgrade `pip` to the latest version:
   ```bash
   venv/bin/pip install --upgrade pip
   ```
3. Install the required backend dependencies:
   ```bash
   venv/bin/pip install -r requirements.txt
   ```
   *(Note: This automatically fetches compatible precompiled wheels for TensorFlow, OpenCV, and DeepFace immediately without compiler or package mismatches!)*

### 3. Frontend Bundle Compilation
To serve the frontend on a single port, compile the React assets into the distribution directory:

1. Open a terminal inside the `frontend` subfolder:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Compile the production-optimized build:
   ```bash
   npm run build
   ```
   *(This builds all CSS/JS modules into the `frontend/dist` folder, which is monitored and served by FastAPI).*

---

## 🚀 How to Run the Application

Once setup is complete, you only need to run a **single command** to launch both the frontend and backend on port `8000`:

```bash
venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open your browser and navigate to:
**👉 [http://localhost:8000/](http://localhost:8000/)**

Both your Faculty Portal and all backend API routes (`/auth/login`, `/courses/`, `/students/enroll`, etc.) are now fully operational on this single port!

---

## 🧪 Alternative Development Mode (Dual Ports)

If you are actively making real-time styling changes to the React code and want hot-reloading (HMR):

1. **Start Backend (Port 8000):**
   ```bash
   venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
2. **Start Frontend Dev Server (Port 5173):**
   ```bash
   cd frontend
   npm run dev
   ```
   Open **[http://localhost:5173/](http://localhost:5173/)**. The dev server will hot-reload your modifications instantly and proxy all API calls automatically to the backend on `8000`.
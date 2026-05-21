# Attendance Backend

## Requirements
- Python 3.10
- PostgreSQL

## Setup

### 1. Clone the repo
git clone <repo-url>
cd attendance_backend

### 2. Create virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

### 3. Install dependencies
pip install -r requirements.txt

### 4. Create .env file
Create a `.env` file in the root folder with:

DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/attendance_db
SECRET_KEY=supersecretkey123changethislater
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

### 5. Setup PostgreSQL
- Create a database called `attendance_db`
- Tables are created automatically on server start

### 6. Run the server
uvicorn app.main:app --reload
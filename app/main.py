from fastapi import FastAPI
from app.db.session import engine, Base
from app.api.v1 import auth, students, courses, attendance
from app.db import models  

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Attendance System API",
    version="1.0.0"
)

app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(students.router)
app.include_router(attendance.router)


@app.get("/")
def health_check():
    return {"status": "Backend is running!"}
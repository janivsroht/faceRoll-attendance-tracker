from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.db.session import get_db
from app.db.models import Course
from app.core.dependencies import get_current_professor

router = APIRouter(prefix="/courses", tags=["Courses"])

class CourseCreate(BaseModel):
    name: str

class CourseResponse(BaseModel):
    id: int
    name: str
    professor_id: int

    class Config:
        from_attributes = True


@router.post("/", response_model=CourseResponse)
def create_course(
    data: CourseCreate,
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)
):
    course = Course(name=data.name, professor_id=professor.id)
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


@router.get("/", response_model=list[CourseResponse])
def get_my_courses(
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)
):
    return db.query(Course).filter(Course.professor_id == professor.id).all()
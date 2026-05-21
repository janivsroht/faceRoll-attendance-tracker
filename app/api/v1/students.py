from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.models import Student, FaceEmbedding, Course, Attendance
from app.schemas.student import StudentCreate, StudentResponse
from app.core.dependencies import get_current_professor
from app.services.face_service import get_embedding_from_bytes

router = APIRouter(prefix="/students", tags=["Students"])


@router.post("/enroll", response_model=StudentResponse)
async def enroll_student(
    name: str = Form(...),
    roll_number: str = Form(...),
    course_id: int = Form(...),
    photo: UploadFile = File(...),
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)  # protected route
):
    # Check course exists and belongs to this professor
    course = db.query(Course).filter(
        Course.id == course_id,
        Course.professor_id == professor.id
    ).first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found or you don't own it"
        )

    # Check roll number not already enrolled
    existing = db.query(Student).filter(
        Student.roll_number == roll_number
    ).first()

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Student with this roll number already exists"
        )

    # Get face embedding from photo
    image_bytes = await photo.read()
    embedding = get_embedding_from_bytes(image_bytes)

    if embedding is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No face detected in the photo. Please upload a clear face photo."
        )

    # Save student
    student = Student(
        name=name,
        roll_number=roll_number,
        course_id=course_id
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    # Save face embedding
    face_emb = FaceEmbedding(
        student_id=student.id,
        embedding=embedding,
        source="enrollment" 
    )
    db.add(face_emb)
    db.commit()

    return student


@router.get("/course/{course_id}", response_model=list[StudentResponse])
def get_students_in_course(
    course_id: int,
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)
):
    students = db.query(Student).filter(Student.course_id == course_id).all()
    return students

@router.delete("/{student_id}")
def delete_student(
    student_id: int,
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)
):
    student = db.query(Student).filter(Student.id == student_id).first()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found"
        )

    # Make sure the professor owns the course this student belongs to
    course = db.query(Course).filter(
        Course.id == student.course_id,
        Course.professor_id == professor.id
    ).first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this student"
        )

    # Delete their embeddings first, then the student
    db.query(FaceEmbedding).filter(FaceEmbedding.student_id == student_id).delete()
    db.query(Attendance).filter(Attendance.student_id == student_id).delete()
    db.delete(student)
    db.commit()

    return {"message": f"Student {student.name} deleted successfully"}
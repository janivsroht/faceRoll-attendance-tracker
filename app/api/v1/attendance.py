from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from datetime import date
from app.db.session import get_db
from app.db.models import Student, FaceEmbedding, Attendance, Course
from app.schemas.attendance import AttendanceResponse, AttendanceRecord
from app.core.dependencies import get_current_professor
from app.services.face_service import get_all_embeddings_from_image, find_matching_student

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("/mark", response_model=AttendanceResponse)
async def mark_attendance(
    course_id: int = Form(...),
    photo: UploadFile = File(...),
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)
):
    # Verify course belongs to professor
    course = db.query(Course).filter(
        Course.id == course_id,
        Course.professor_id == professor.id
    ).first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found or you don't own it"
        )

    # Get all students in this course with their embeddings
    students = db.query(Student).filter(Student.course_id == course_id).all()

    if not students:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No students enrolled in this course yet"
        )

    # Build embedding lookup list
    embedding_records = []
    for student in students:
        if student.face_embeddings:
           for emb in student.face_embeddings:   # loop through all embeddings
            embedding_records.append({
                "student_id": student.id,
                "embedding": emb.embedding
            })

    # Detect all faces in the class photo
    image_bytes = await photo.read()
    detected_faces = get_all_embeddings_from_image(image_bytes)

    if not detected_faces:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No faces detected in the photo"
        )

    # Match each detected face to a student
    today = date.today()
    matched_student_ids = set()

    for face_embeddings in detected_faces:
        match = find_matching_student(face_embeddings, embedding_records)
        if match:
            matched_student_ids.add(match["student_id"])

            # Save attendance record
            attendance = Attendance(
                student_id=match["student_id"],
                course_id=course_id,
                date=today,
                status="present",
                confidence_score=match["confidence"]
            )
            db.add(attendance)

    db.commit()

    # Build response — mark anyone not matched as absent
    records = []
    for student in students:
        if student.id in matched_student_ids:
            # Get confidence from what we matched
            confidence = next(
                (f["confidence"] for f in [
                    find_matching_student(fe, embedding_records)
                    for fe in detected_faces
                ] if f and f["student_id"] == student.id),
                None
            )
            records.append(AttendanceRecord(
                student_id=student.id,
                student_name=student.name,
                roll_number=student.roll_number,
                status="present",
                confidence=confidence
            ))
        else:
            records.append(AttendanceRecord(
                student_id=student.id,
                student_name=student.name,
                roll_number=student.roll_number,
                status="absent",
                confidence=None
            ))

    present_count = len(matched_student_ids)

    return AttendanceResponse(
        date=today,
        course_id=course_id,
        total_students=len(students),
        present_count=present_count,
        absent_count=len(students) - present_count,
        records=records
    )


@router.get("/{course_id}", tags=["Attendance"])
def get_attendance(
    course_id: int,
    db: Session = Depends(get_db),
    professor=Depends(get_current_professor)
):
    records = db.query(Attendance).filter(
        Attendance.course_id == course_id
    ).all()

    return records
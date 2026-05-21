from pydantic import BaseModel
from datetime import date
from typing import Optional

class AttendanceRecord(BaseModel):
    student_id: int
    student_name: str
    roll_number: str
    status: str
    confidence: Optional[float] = None

class AttendanceResponse(BaseModel):
    date: date
    course_id: int
    total_students: int
    present_count: int
    absent_count: int
    records: list[AttendanceRecord]
from pydantic import BaseModel
from typing import Optional

class StudentCreate(BaseModel):
    name: str
    roll_number: str
    course_id: int

class StudentResponse(BaseModel):
    id: int
    name: str
    roll_number: str
    course_id: int

    class Config:
        from_attributes = True

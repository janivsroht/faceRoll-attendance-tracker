from pydantic import BaseModel, EmailStr

class ProfessorCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class ProfessorResponse(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
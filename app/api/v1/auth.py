from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.models import Professor
from app.schemas.professor import ProfessorCreate, ProfessorResponse, LoginRequest, TokenResponse
from app.core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=ProfessorResponse)
def register(data: ProfessorCreate, db: Session = Depends(get_db)):
    # Check if email already exists
    existing = db.query(Professor).filter(Professor.email == data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    professor = Professor(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password)
    )
    db.add(professor)
    db.commit()
    db.refresh(professor)
    return professor


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    professor = db.query(Professor).filter(Professor.email == data.email).first()
    
    if not professor or not verify_password(data.password, professor.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    token = create_access_token(data={"sub": str(professor.id)})
    return {"access_token": token, "token_type": "bearer"}
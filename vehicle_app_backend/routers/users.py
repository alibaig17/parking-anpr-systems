from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm

from vehicle_app_backend import models, schemas, auth, database

router = APIRouter(prefix="/users", tags=["Users"])


# =====================================================
# ✅ REGISTER USER
# =====================================================
@router.post("/register", response_model=schemas.UserOut)
def register_user(
    user: schemas.UserCreate,
    db: Session = Depends(database.get_db)
):
    existing = db.query(models.User).filter(models.User.email == user.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    hashed_password = auth.hash_password(user.password)

    new_user = models.User(
        name=user.name,
        email=user.email,
        phone=user.phone,
        password_hash=hashed_password,
        role=user.role,   # ✅ admin / resident
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


# =====================================================
# ✅ LOGIN (FORM DATA – Swagger)
# =====================================================
@router.post("/login", response_model=schemas.Token)
def login_user(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(database.get_db),
):
    user = db.query(models.User).filter(
        models.User.email == form_data.username
    ).first()

    if not user or not auth.verify_password(
        form_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    # ✅ INCLUDE ROLE IN JWT
    access_token = auth.create_access_token(
        data={
            "user_id": user.id,
            "role": user.role,   # ⭐ FIX
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


# =====================================================
# ✅ LOGIN (JSON – EXPO / MOBILE APP)
# =====================================================
@router.post("/login_json", response_model=schemas.Token)
def login_user_json(
    credentials: schemas.UserLogin,
    db: Session = Depends(database.get_db),
):
    user = db.query(models.User).filter(
        models.User.email == credentials.email
    ).first()

    if not user or not auth.verify_password(
        credentials.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    # ✅ INCLUDE ROLE IN JWT (THIS WAS MISSING)
    access_token = auth.create_access_token(
        data={
            "user_id": user.id,
            "role": user.role,   # ⭐ FIX
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }
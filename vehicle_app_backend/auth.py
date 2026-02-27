from datetime import datetime, timedelta
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from . import database, models

# ===============================
# CONFIGURATION
# ===============================

SECRET_KEY = "SUPER_STRONG_RANDOM_SECRET_KEY_CHANGE_THIS"  # 🔒 Change this to a real random key
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60  # Token valid for 1 hour

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 token scheme
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="users/login")

# ===============================
# PASSWORD UTILS
# ===============================

def hash_password(password: str) -> str:
    """Hashes a plain password."""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a plain password against the hashed version."""
    return pwd_context.verify(plain_password, hashed_password)

# ===============================
# JWT TOKEN UTILS
# ===============================

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Creates a JWT access token with expiry.
    Includes both `user_id` and `sub` to maintain compatibility across decoders.
    """
    to_encode = data.copy()

    # ✅ Ensure consistent fields
    user_id = to_encode.get("user_id")
    if user_id:
        to_encode["sub"] = str(user_id)  # ensure `sub` is present for jwtDecode compatibility

    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})

    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# ===============================
# TOKEN VERIFICATION DEPENDENCY
# ===============================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(database.get_db)
):
    """
    Extracts current user from JWT token and validates existence in DB.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        # ✅ Accept either field
        user_id = payload.get("user_id") or payload.get("sub")

        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(models.User).filter(models.User.id == int(user_id)).first()
    if user is None:
        raise credentials_exception

    return user

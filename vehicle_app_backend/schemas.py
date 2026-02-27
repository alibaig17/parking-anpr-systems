from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


# ================================================================
#                        USER SCHEMAS
# ================================================================
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    role: Optional[str] = "resident"


class UserCreate(UserBase):
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: Optional[str]
    role: str
    created_at: datetime

    class Config:
        from_attributes = True  # replaces orm_mode=True for Pydantic v2


# ================================================================
#                        TOKEN SCHEMAS
# ================================================================

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    user_id: Optional[int] = None


# ================================================================
#                        VEHICLE SCHEMAS
# ================================================================

class VehicleBase(BaseModel):
    plate_text: str
    make: Optional[str] = None
    model: Optional[str] = None
    color: Optional[str] = None


class VehicleCreate(VehicleBase):
    pass


class VehicleOut(VehicleBase):
    id: int
    verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ================================================================
#                        GUEST SCHEMAS
# ================================================================


# ================================================================
#                        ENTRY LOG SCHEMAS
# ================================================================

class EntryLogBase(BaseModel):
    plate_text: str
    decision: str
    image_url: Optional[str] = None


class EntryLogOut(EntryLogBase):
    id: int
    vehicle_id: Optional[int]
    scanned_by: Optional[int]
    timestamp: datetime

    class Config:
        from_attributes = True


# ================================================================
#                        NOTIFICATION SCHEMAS
# ================================================================

class NotificationBase(BaseModel):
    payload: str


class NotificationOut(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class GuestCreate(BaseModel):
    plate_text: str
    guest_name: str
    phone: str | None = None
    start_time: datetime
    end_time: datetime


class GuestOut(BaseModel):
    id: int
    plate_text: str
    guest_name: str
    phone: str | None = None
    start_time: datetime
    end_time: datetime
    status: str

    resident_id: Optional[int] = None   # ✅ FIX (was int)
    parking_slot_id: Optional[int] = None
    approved_by: Optional[int] = None

    class Config:
        from_attributes = True   # ✅ FIX (was orm_mode=True)
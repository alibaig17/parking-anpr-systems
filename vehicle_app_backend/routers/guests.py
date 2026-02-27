from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from .. import models, schemas, database, auth

router = APIRouter(prefix="/guests", tags=["Guests"])


# =========================
# Resident: Add Guest
# =========================
@router.post("/", response_model=schemas.GuestOut)
def add_guest(
    guest: schemas.GuestCreate,
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    if current_user.role != "resident":
        raise HTTPException(status_code=403, detail="Only residents can add guests")

    new_guest = models.Guest(
        resident_id=current_user.id,
        plate_text=guest.plate_text.upper(),
        guest_name=guest.guest_name,
        phone=guest.phone,
        start_time=guest.start_time,
        end_time=guest.end_time,
        status="pending"
    )

    db.add(new_guest)
    db.commit()
    db.refresh(new_guest)
    return new_guest


# =========================
# Admin: View Pending
# =========================
@router.get("/pending", response_model=list[schemas.GuestOut])
def get_pending_guests(
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admins only")

    return db.query(models.Guest).filter(models.Guest.status == "pending").all()


# =========================
# Admin: Approve / Reject
# =========================
@router.post("/{guest_id}/{action}", response_model=schemas.GuestOut)
def approve_or_reject_guest(
    guest_id: int,
    action: str,
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admins only")

    guest = db.query(models.Guest).filter(models.Guest.id == guest_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")

    if action == "reject":
        guest.status = "rejected"
        guest.approved_by = current_user.id
        db.commit()
        db.refresh(guest)
        return guest

    if action != "approve":
        raise HTTPException(status_code=400, detail="Invalid action")

    # 🔹 Find free slot
    slot = db.query(models.ParkingSlot).filter(
        models.ParkingSlot.type == "guest",
        models.ParkingSlot.is_occupied == False
    ).first()

    if not slot:
        raise HTTPException(status_code=400, detail="No parking slots available")

    # 🔹 Assign slot
    slot.is_occupied = True
    guest.status = "approved"
    guest.parking_slot_id = slot.id
    guest.approved_by = current_user.id

    db.commit()
    db.refresh(guest)
    return guest


# =========================
# Resident: View My Guests
# =========================
@router.get("/", response_model=list[schemas.GuestOut])
def get_my_guests(
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    if current_user.role != "resident":
        raise HTTPException(status_code=403, detail="Residents only")

    return db.query(models.Guest).filter(
        models.Guest.resident_id == current_user.id
    ).all()
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from vehicle_app_backend import models, database
from datetime import datetime

router = APIRouter(prefix="/admin", tags=["Admin"])

# --- Helper function to get available guest parking slot ---
def get_available_guest_slot(db: Session):
    return db.query(models.ParkingSlot).filter(
        models.ParkingSlot.type == "guest",
        models.ParkingSlot.is_occupied == False
    ).first()


# --- Pending Users ---
@router.get("/pending_users")
def get_pending_users(db: Session = Depends(database.get_db)):
    # Assuming 'status' is used instead of 'approved' in the User model
    users = db.query(models.User).filter(models.User.role == "resident").all()
    return users


# --- Approve Resident User ---
@router.post("/approve_user/{user_id}")
def approve_user(user_id: int, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Update the user's role or status to show they are approved
    user.role = "resident"  # You can change logic if you track approval differently
    db.commit()
    return {"message": f"User {user.username} approved successfully"}


# --- Pending Guests ---
@router.get("/pending_guests")
def get_pending_guests(db: Session = Depends(database.get_db)):
    guests = db.query(models.Guest).filter(models.Guest.status == "pending").all()
    return guests


# --- Approve Guest (auto-assign parking slot) ---
@router.post("/approve_guest/{guest_id}")
def approve_guest(guest_id: int, admin_id: int, db: Session = Depends(database.get_db)):
    guest = db.query(models.Guest).filter(models.Guest.id == guest_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")

    if guest.status == "approved":
        raise HTTPException(status_code=400, detail="Guest already approved")

    # Find first available guest parking slot
    slot = get_available_guest_slot(db)
    if not slot:
        raise HTTPException(status_code=400, detail="No available guest parking slots")

    # Assign slot and update guest record
    guest.status = "approved"
    guest.approved_by = admin_id
    guest.parking_slot_id = slot.id

    # Mark slot as occupied
    slot.is_occupied = True

    db.commit()
    db.refresh(guest)
    return {
        "message": f"Guest {guest.guest_name} approved with slot {slot.slot_number}",
        "guest_id": guest.id,
        "slot_number": slot.slot_number
    }

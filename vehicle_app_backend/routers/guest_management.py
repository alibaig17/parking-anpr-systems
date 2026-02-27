from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from vehicle_app_backend import models, schemas, database

router = APIRouter(prefix="/guests", tags=["Guests"])

# --- Create a new guest request (resident adds guest) ---
@router.post("/create", response_model=schemas.GuestOut)
def create_guest(guest: schemas.GuestCreate, db: Session = Depends(database.get_db)):
    """
    Allows a resident to invite a guest by entering their details.
    Prevents overlapping or duplicate active guest entries.
    """
    # Check for active guest booking with same plate number
    overlapping_guest = db.query(models.Guest).filter(
        models.Guest.plate_text == guest.plate_text,
        models.Guest.status.in_(["pending", "approved"]),
        models.Guest.end_time > datetime.now()
    ).first()

    if overlapping_guest:
        raise HTTPException(
            status_code=400,
            detail="Guest already has an active or pending booking."
        )

    new_guest = models.Guest(
        plate_text=guest.plate_text,
        guest_name=guest.guest_name,
        phone=guest.phone,
        start_time=guest.start_time,
        end_time=guest.end_time,
        status="pending",   # starts in pending state
        approved_by=None,
        parking_slot_id=None
    )
    db.add(new_guest)
    db.commit()
    db.refresh(new_guest)

    return new_guest


# --- Admin approves guest + assigns available parking slot ---
@router.post("/{guest_id}/approve")
def approve_guest(
    guest_id: int,
    db: Session = Depends(database.get_db),
):
    """
    Admin approves a guest invitation and assigns an available guest parking slot.
    """
    guest = db.query(models.Guest).filter(models.Guest.id == guest_id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")

    if guest.status == "approved":
        raise HTTPException(status_code=400, detail="Guest is already approved")

    # Find a free guest parking slot
    free_slot = db.query(models.ParkingSlot).filter_by(is_occupied=False, type="guest").first()
    if not free_slot:
        raise HTTPException(status_code=400, detail="No guest parking slots available")

    # Assign the parking slot and mark it as occupied
    free_slot.is_occupied = True
    guest.parking_slot_id = free_slot.id
    guest.status = "approved"
    guest.approved_by = 1  # you can later replace with actual admin_id or logged-in user ID

    db.commit()
    db.refresh(guest)

    return {
        "message": "Guest approved and parking slot assigned.",
        "guest_id": guest.id,
        "slot_number": free_slot.slot_number
    }

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from .. import models, schemas, database, auth

router = APIRouter(prefix="/vehicles", tags=["Vehicles"])

# --- Add a new vehicle ---
@router.post("/", response_model=schemas.VehicleOut)
def add_vehicle(
    vehicle: schemas.VehicleCreate,
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    # Only residents can add their vehicles
    if current_user.role != "resident":
        raise HTTPException(status_code=403, detail="Only residents can add vehicles")

    exists = db.query(models.Vehicle).filter(
        models.Vehicle.plate_text == vehicle.plate_text
    ).first()
    if exists:
        raise HTTPException(status_code=400, detail="Vehicle already exists")

    new_vehicle = models.Vehicle(
        user_id=current_user.id,
        plate_text=vehicle.plate_text.upper(),
        make=vehicle.make,
        model=vehicle.model,
        color=vehicle.color,
        verified=False
    )
    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)
    return new_vehicle

# --- Get all vehicles for current user ---
@router.get("/", response_model=list[schemas.VehicleOut])
def get_my_vehicles(
    db: Session = Depends(database.get_db),
    current_user = Depends(auth.get_current_user)
):
    vehicles = db.query(models.Vehicle).filter(models.Vehicle.user_id == current_user.id).all()
    return vehicles

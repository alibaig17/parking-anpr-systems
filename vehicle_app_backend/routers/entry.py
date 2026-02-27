import os
import shutil
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import uuid4

from ..database import get_db
from .. import models, auth
from ..anpr.anpr_engine import detect_plate_from_image

router = APIRouter(prefix="/entry", tags=["ANPR"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/scan")
async def scan_vehicle(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user = Depends(auth.get_current_user)
):
    # 🔐 Allow only admin
    if current_user.role not in ["admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to scan vehicles"
        )

    # Unique filename
    unique_filename = f"{uuid4()}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    plate_text, score = detect_plate_from_image(file_path)

    if not plate_text:
        return {
            "plate_text": None,
            "confidence": score,
            "decision": "no_plate_detected"
        }

    # ✅ Check resident vehicle
    vehicle = db.query(models.Vehicle).filter(
        models.Vehicle.plate_text == plate_text
    ).first()

    if vehicle:
        decision = "allowed_registered_vehicle"
    else:
        # ✅ Check approved guest
        guest = db.query(models.Guest).filter(
            models.Guest.plate_text == plate_text,
            models.Guest.status == "approved"
        ).first()

        if guest:
            decision = "allowed_approved_guest"
        else:
            decision = "not_registered"

    return {
        "plate_text": plate_text,
        "confidence": score,
        "decision": decision
    }
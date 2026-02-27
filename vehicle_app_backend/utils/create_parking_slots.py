# vehicle_app_backend/utils/create_parking_slots.py


from vehicle_app_backend.database import SessionLocal
from vehicle_app_backend import models

# Number of guest slots to create
NUM_GUEST_SLOTS = 20

def create_guest_slots():
    db = SessionLocal()

    existing = db.query(models.ParkingSlot).count()
    if existing >= NUM_GUEST_SLOTS:
        print(f"✅ {existing} parking slots already exist. Skipping creation.")
        db.close()
        return

    print("🚗 Creating guest parking slots...")
    for i in range(1, NUM_GUEST_SLOTS + 1):
        slot_number = f"G-{i:02d}"  # G-01, G-02, ...
        slot = models.ParkingSlot(
            slot_number=slot_number,
            type="guest",
            is_occupied=False
        )
        db.add(slot)

    db.commit()
    db.close()
    print(f"✅ Successfully created {NUM_GUEST_SLOTS} guest parking slots.")

if __name__ == "__main__":
    create_guest_slots()

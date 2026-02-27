from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, TIMESTAMP
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.ext.declarative import declarative_base

Base = declarative_base()

# -------------------- USERS --------------------
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    phone = Column(String(15))
    password_hash = Column(Text, nullable=False)
    role = Column(String(20), nullable=False, default="resident")
    approved = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    vehicles = relationship("Vehicle", back_populates="owner")

    guests = relationship(
        "Guest",
        back_populates="resident",
        foreign_keys="Guest.resident_id"
    )


# -------------------- VEHICLES --------------------
class Vehicle(Base):
    __tablename__ = "vehicles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    plate_text = Column(String(20), unique=True, nullable=False)
    make = Column(String(50))
    model = Column(String(50))
    color = Column(String(30))
    verified = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    owner = relationship("User", back_populates="vehicles")


# -------------------- PARKING SLOTS --------------------
class ParkingSlot(Base):
    __tablename__ = "parking_slots"
    id = Column(Integer, primary_key=True, index=True)
    slot_number = Column(String(10), unique=True, nullable=False)
    type = Column(String(10), default="guest")  # resident / guest
    is_occupied = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    guest = relationship(
        "Guest",
        back_populates="parking_slot",
        uselist=False,  # one-to-one mapping
        foreign_keys="Guest.parking_slot_id"
    )


# -------------------- GUESTS --------------------
class Guest(Base):
    __tablename__ = "guests"
    id = Column(Integer, primary_key=True, index=True)
    resident_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    plate_text = Column(String(20), nullable=False)
    guest_name = Column(String(100))
    phone = Column(String(15))
    start_time = Column(TIMESTAMP, nullable=False)
    end_time = Column(TIMESTAMP, nullable=False)
    status = Column(String(20), default="pending")
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    parking_slot_id = Column(Integer, ForeignKey("parking_slots.id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

    resident = relationship(
        "User",
        back_populates="guests",
        foreign_keys=[resident_id]
    )

    parking_slot = relationship(
        "ParkingSlot",
        back_populates="guest",
        foreign_keys=[parking_slot_id]
    )

    approved_by_user = relationship("User", foreign_keys=[approved_by])


# -------------------- ENTRY LOGS --------------------
class EntryLog(Base):
    __tablename__ = "entry_logs"
    id = Column(Integer, primary_key=True, index=True)
    plate_text = Column(String(20), nullable=False)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"))
    scanned_by = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(TIMESTAMP, server_default=func.now())
    decision = Column(String(20), nullable=False)
    image_url = Column(Text)


# -------------------- NOTIFICATIONS --------------------
class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    payload = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

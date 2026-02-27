from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from vehicle_app_backend.database import Base, engine
from vehicle_app_backend.routers import users, vehicles, guests, admin, guest_management, entry

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Vehicle Recognition API")

# CORS (allow Expo app)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(admin.router)
app.include_router(users.router)
app.include_router(vehicles.router)
app.include_router(guests.router)
app.include_router(guest_management.router)
app.include_router(entry.router)

@app.get("/")
def root():
    return {"message": "Welcome to Vehicle Recognition API 🚗✅"}
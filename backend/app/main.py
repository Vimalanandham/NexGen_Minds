from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import routes, buses, simulation, miniworld

# ----------------------------------------------------
# Create database tables
# ----------------------------------------------------
Base.metadata.create_all(bind=engine)

# ----------------------------------------------------
# Create FastAPI app (MUST be first)
# ----------------------------------------------------
app = FastAPI(
    title="AI Commute Assist API",
    description="Backend API for Mini World + AI Bus Routing",
    version="1.0.0",
)

# ----------------------------------------------------
# Enable CORS (Frontend + MiniWorld access)
# Both apps consume the same backend API
# Enable CORS (Frontend + MiniWorld access)
# Both apps consume the same backend API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",    # makkal_perunthu_app (old port)
        "http://localhost:5174",    # mini_world (old port)
        "http://localhost:8082",    # mini_world (current port)
        "http://localhost:8080",    # makkal_perunthu_app (current port)
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:8082",
        "http://127.0.0.1:8080",
        "http://localhost:8000",    # backend itself (for development)
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
)

# ----------------------------------------------------
# Root endpoint
# ----------------------------------------------------
@app.get("/")
def root():
    return {
        "message": "AI Commute Assist Backend is running ??"
    }

# ----------------------------------------------------
# Health check (important for testing)
# ----------------------------------------------------
@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "AI Commute Assist Backend"
    }

# ----------------------------------------------------
# Include routers (AFTER app creation)
# ----------------------------------------------------
app.include_router(routes.router)
app.include_router(buses.router)
app.include_router(simulation.router)
app.include_router(miniworld.router)
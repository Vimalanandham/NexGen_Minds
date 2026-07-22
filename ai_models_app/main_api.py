from fastapi import FastAPI
from pydantic import BaseModel
from typing import List, Dict

# Import your 4 AI models
from ai_models.model1_eta_to_user import predict_eta_to_user
from ai_models.model2_eta_to_dest import predict_eta_to_destination
from ai_models.model3_rank import rank_buses_xgb
from ai_models.model4_route_recommend import recommend_routes

app = FastAPI(title="Bus ETA System - All 4 AI Models Integrated")

# ============================
# Pydantic Models
# ============================

class RequestAI1(BaseModel):
    bus_gps: List[float]
    speed: float
    distance_to_user: float
    time_of_day: float
    traffic_level: int

class RequestAI2(BaseModel):
    bus_gps: List[float]
    speed: float
    user_location: List[float]
    destination: List[float]
    traffic_level: int
    prev_bus_time: float

class RequestAI3(BaseModel):
    buses: List[Dict]

class RequestAI4(BaseModel):
    origin: str
    destination: str
    top_k: int = 3

# ============================
# ENDPOINTS
# ============================

@app.get("/")
def home():
    return {"message": "API is running successfully!"}

@app.post("/eta_to_user")
def api_eta_to_user(data: RequestAI1):
    eta = predict_eta_to_user(
        data.bus_gps,
        data.speed,
        data.distance_to_user,
        data.time_of_day,
        data.traffic_level,
    )
    return {"eta_minutes": float(eta)}

@app.post("/eta_to_destination")
def api_eta_to_destination(data: RequestAI2):
    eta = predict_eta_to_destination(
        data.bus_gps,
        data.speed,
        data.user_location,
        data.destination,
        data.traffic_level,
        data.prev_bus_time
    )
    return {"total_eta_minutes": float(eta)}

@app.post("/rank_buses")
def api_rank_buses(data: RequestAI3):
    ranked = rank_buses_xgb(data.buses)
    return {"ranked_buses": ranked}

@app.post("/recommend_routes")
def api_recommend_routes(data: RequestAI4):
    routes = recommend_routes(
        data.origin,
        data.destination,
        data.top_k
    )
    return {"routes": routes}

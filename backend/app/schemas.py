from pydantic import BaseModel
from typing import Optional

# -------- ROUTE --------
class RouteCreate(BaseModel):
    from_location: str
    to_location: str
    distance_km: int


class RouteResponse(RouteCreate):
    id: int

    class Config:
        from_attributes = True


# -------- BUS --------
class BusCreate(BaseModel):
    bus_number: str
    cost: int
    travel_time_minutes: int
    occupancy: int
    route_id: int


class BusResponse(BusCreate):
    id: int
    ai_score: Optional[float] = None

    class Config:
        from_attributes = True


class BusLiveUpdate(BaseModel):
    bus_number: str
    route_id: int
    current_stop: int
    speed: float
    occupancy: int
    capacity: int
    travel_time_minutes: float
    cost: float

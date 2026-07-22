from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Literal

from app import models, schemas
from app.database import get_db

router = APIRouter(
    prefix="/buses",
    tags=["Buses"]
)

# -------------------------------------------------
# CREATE BUS
# -------------------------------------------------
@router.post("/", response_model=schemas.BusResponse)
def add_bus(
    bus: schemas.BusCreate,
    db: Session = Depends(get_db)
):
    new_bus = models.Bus(**bus.dict())
    db.add(new_bus)
    db.commit()
    db.refresh(new_bus)
    return new_bus


# -------------------------------------------------
# SORT BUSES (TIME / COST)
# -------------------------------------------------
@router.get("/sort", response_model=List[schemas.BusResponse])
def sort_buses(
    route_id: int,
    by: Literal["time", "cost"] = Query("time"),
    db: Session = Depends(get_db),
):
    query = db.query(models.Bus).filter(
        models.Bus.route_id == route_id
    )

    if by == "time":
        query = query.order_by(models.Bus.travel_time_minutes.asc())
    else:
        query = query.order_by(models.Bus.cost.asc())

    return query.all()


# -------------------------------------------------
# 🧠 AI RANKING ENDPOINT
# -------------------------------------------------
@router.get("/ai-rank", response_model=List[schemas.BusResponse])
def ai_rank_buses(
    route_id: int,
    db: Session = Depends(get_db)
):
    buses = db.query(models.Bus).filter(
        models.Bus.route_id == route_id
    ).all()

    if not buses:
        return []

    max_cost = max(b.cost for b in buses) or 1
    max_time = max(b.travel_time_minutes for b in buses) or 1

    ranked_buses = []

    for bus in buses:
        ai_score = (
            (100 - bus.occupancy) * 0.5 +
            (max_cost - bus.cost) * 0.3 +
            (max_time - bus.travel_time_minutes) * 0.2
        )

        bus_data = schemas.BusResponse(
            **bus.__dict__,
            ai_score=round(ai_score, 2)
        )
        ranked_buses.append(bus_data)

    ranked_buses.sort(key=lambda b: b.ai_score, reverse=True)
    return ranked_buses

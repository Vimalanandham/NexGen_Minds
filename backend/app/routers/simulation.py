from fastapi import APIRouter, Body, HTTPException
import sys
from ..ai_models.model1_eta_to_user import predict_eta_to_user
from ..ai_models.model2_eta_to_dest import predict_eta_to_destination
from ..ai_models.model3_rank import rank_buses_xgb
from datetime import datetime
from typing import List, Dict, Any, Optional
import time
import logging
import httpx

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/simulation",
    tags=["Simulation"]
)

# MiniWorld API Base URL
MINIWORLD_API = "http://127.0.0.1:8000/miniworld"

# Store bus data in memory (for demo purposes)
# In production, you'd save this to a database
bus_data_store: Dict[str, Any] = {}
# Track last update time using Unix timestamp (more reliable)
bus_last_updated: Dict[str, float] = {}

async def get_buses_from_miniworld() -> Dict[str, Any]:
    """
    Fetch all buses from MiniWorld API
    This is the primary source of truth for bus data
    """
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{MINIWORLD_API}/buses")
            if response.status_code == 200:
                return response.json()
    except Exception as e:
        logger.warning(f"⚠️ Failed to fetch from MiniWorld API: {str(e)}")
    
    return {"count": 0, "buses": []}

@router.post("/bus-update")
def bus_update(data: Dict[str, Any] = Body(...)):
    """
    Receives LIVE bus data from Mini World (legacy endpoint)
    Data now comes from MiniWorld API as well
    
    Expected data format:
    {
        "bus_id": "bus-0",
        "bus_name": "TN-40",
        "occupancy": 15,
        "capacity": 20,
        "speed": 0.8,
        "current_stop": 9,
        "position": {"x": 450, "y": 300},
        "color": "#3b82f6",
        "direction": "right",
        "is_moving": true,
        "route": [
            {"stop_id": 9, "expected_occupancy": 0},
            {"stop_id": 10, "expected_occupancy": 6}
        ]
    }
    """
    bus_id = data.get("bus_id")
    
    # Store the bus data with ISO format timestamp
    bus_data_store[bus_id] = {
        **data,
        "timestamp": datetime.utcnow().isoformat(),
    }
    
    # Track update time using Unix timestamp for reliable comparison
    bus_last_updated[bus_id] = time.time()
    
    return {
        "status": "received",
        "bus_id": bus_id,
        "bus_name": data.get("bus_name"),
        "occupancy": data.get("occupancy"),
        "capacity": data.get("capacity"),
        "current_stop": data.get("current_stop"),
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/buses/live")
async def get_live_buses():
    """
    Get all live bus data from mini world
    Returns real-time positions and occupancy
    PRIMARY SOURCE: MiniWorld API
    """
    try:
        # First try to get data from MiniWorld API
        miniworld_data = await get_buses_from_miniworld()
        
        if miniworld_data.get("count", 0) > 0:
            buses = miniworld_data.get("buses", [])
            logger.info(f"✅ GET /buses/live returning {len(buses)} buses from MiniWorld API")
            return {
                "count": len(buses),
                "buses": buses,
                "source": "miniworld"
            }
        
        # Fallback to cached bus data if MiniWorld API is not available
        current_time = time.time()
        active_buses = []
        
        for bus_id, bus_data in bus_data_store.items():
            last_update = bus_last_updated.get(bus_id, current_time)
            time_diff = current_time - last_update
            
            if time_diff < 15:  # Bus updated within last 15 seconds
                active_buses.append(bus_data)
        
        logger.info(f"✅ GET /buses/live returning {len(active_buses)} buses from cache")
        
        return {
            "count": len(active_buses),
            "buses": active_buses,
            "source": "cache"
        }
    except Exception as e:
        logger.error(f"❌ Error in GET /buses/live: {str(e)}")
        return {
            "count": 0,
            "buses": [],
            "error": str(e)
        }


@router.get("/buses/at-stop/{stop_id}")
async def get_buses_at_stop(stop_id: int):
    """
    Get buses currently at or near a specific stop
    Used when player presses 'O' at a bus stop
    PRIMARY SOURCE: MiniWorld API
    """
    try:
        # Try to get data from MiniWorld API first
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{MINIWORLD_API}/buses/at-stop/{stop_id}")
            if response.status_code == 200:
                data = response.json()
                logger.info(f"✅ GET /buses/at-stop/{stop_id} returning {data.get('count', 0)} buses from MiniWorld API")
                return data
    except Exception as e:
        logger.warning(f"⚠️ Failed to fetch from MiniWorld API: {str(e)}")
    
    # Fallback to cached data
    buses_near_stop = []
    
    for bus_id, bus_data in bus_data_store.items():
        if bus_data.get("current_stop") == stop_id:
            buses_near_stop.append({
                "bus_id": bus_id,
                "bus_name": bus_data.get("bus_name"),
                "occupancy": bus_data.get("occupancy"),
                "capacity": bus_data.get("capacity"),
                "color": bus_data.get("color"),
                "route": bus_data.get("route", []),
                "is_moving": bus_data.get("is_moving")
            })
    
    return {
        "stop_id": stop_id,
        "buses_count": len(buses_near_stop),
        "buses": buses_near_stop,
        "source": "cache"
    }


@router.delete("/buses/clear")
def clear_bus_data():
    """
    Clear all stored bus data (useful for testing/reset)
    """
    global bus_data_store
    bus_data_store.clear()
    
    return {
        "status": "cleared",
        "message": "All bus data has been cleared"
    }


@router.get("/stats")
async def get_simulation_stats():
    """
    Get statistics about the simulation
    PRIMARY SOURCE: MiniWorld API
    """
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{MINIWORLD_API}/stats")
            if response.status_code == 200:
                data = response.json()
                stats = data.get("stats", {})
                logger.info(f"✅ Returning stats from MiniWorld API")
                return {
                    "total_buses": stats.get("totalBuses", 0),
                    "moving_buses": stats.get("movingBuses", 0),
                    "stopped_buses": stats.get("stoppedBuses", 0),
                    "average_occupancy_percent": stats.get("averageOccupancy", 0),
                    "total_passengers": stats.get("totalPassengers", 0),
                    "source": "miniworld"
                }
    except Exception as e:
        logger.warning(f"⚠️ Failed to fetch stats from MiniWorld API: {str(e)}")
    
    # Fallback to cached data
    total_buses = len(bus_data_store)
    moving_buses = sum(1 for bus in bus_data_store.values() if bus.get("is_moving"))
    stopped_buses = total_buses - moving_buses
    
    total_occupancy = sum(bus.get("occupancy", 0) for bus in bus_data_store.values())
    total_capacity = sum(bus.get("capacity", 0) for bus in bus_data_store.values())
    
    avg_occupancy = (total_occupancy / total_capacity * 100) if total_capacity > 0 else 0
    
    return {
        "total_buses": total_buses,
        "moving_buses": moving_buses,
        "stopped_buses": stopped_buses,
        "average_occupancy_percent": round(avg_occupancy, 2),
        "total_passengers": total_occupancy,
        "source": "cache"
    }


@router.get("/state")
async def get_simulation_state():
    """
    Get complete simulation state
    PRIMARY SOURCE: MiniWorld API
    This is the single source of truth for bus data
    """
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{MINIWORLD_API}/state")
            if response.status_code == 200:
                data = response.json()
                logger.info(f"✅ Returning complete state from MiniWorld API")
                return {
                    "timestamp": data.get("timestamp"),
                    "buses": data.get("gameState", {}).get("buses", []),
                    "stats": data.get("stats", {}),
                    "source": "miniworld"
                }
    except Exception as e:
        logger.warning(f"⚠️ Failed to fetch state from MiniWorld API: {str(e)}")
    
    # Fallback to cached data
    return {
        "timestamp": datetime.utcnow().isoformat(),
        "buses": list(bus_data_store.values()),
        "stats": {
            "total_buses": len(bus_data_store),
            "active_buses": sum(1 for bus in bus_data_store.values() if bus.get("is_moving")),
            "total_passengers": sum(bus.get("occupancy", 0) for bus in bus_data_store.values()),
        },
        "source": "cache"
    }


@router.post("/reset")
def reset_simulation():
    """
    Reset simulation to initial state
    Clears all bus data and resets counters
    Used for testing and evaluation
    """
    global bus_data_store
    bus_data_store.clear()
    
    return {
        "status": "reset",
        "message": "Simulation has been reset to initial state",
        "timestamp": datetime.utcnow().isoformat()
    }


@router.post("/step")
def step_simulation():
    """
    Step simulation forward by one time unit
    Used for manual stepping or debugging
    Returns updated state after step
    """
    # In a real implementation, this would advance all buses by one time step
    # For now, just return current state
    
    return {
        "status": "stepped",
        "timestamp": datetime.utcnow().isoformat(),
        "buses_count": len(bus_data_store),
        "state": list(bus_data_store.values())
    }
@router.get("/predict-best-bus")
async def predict_best_bus(user_x: float, user_y: float, dest_stop: int):
    """
    Predict the best bus for the user based on total ETA using AI models.
    All data from Mini World.
    """
    # Get live buses from Mini World
    buses_data = await get_buses_from_miniworld()
    buses = buses_data.get("buses", [])
    
    if not buses:
        return {"error": "No buses available from Mini World"}
    
    predictions = []
    for bus in buses:
        bus_gps = [bus['position']['x'], bus['position']['y']]  # Use x,y as position
        speed = bus.get('speed', 1)
        distance_to_user = ((bus_gps[0] - user_x)**2 + (bus_gps[1] - user_y)**2)**0.5
        time_of_day = 15  # Assume afternoon
        traffic_level = 3  # Assume moderate traffic
        
        eta_to_user = predict_eta_to_user(bus_gps, speed, distance_to_user, time_of_day, traffic_level)
        
        user_location = [user_x, user_y]
        destination = [dest_stop * 10, dest_stop * 10]  # Dummy destination position
        prev_bus_time = 10  # Dummy previous time
        
        total_eta = predict_eta_to_destination(bus_gps, speed, user_location, destination, traffic_level, prev_bus_time)
        
        predictions.append({
            'bus_id': bus['bus_id'],
            'eta_total': total_eta,
            'bus_speed': speed,
            'traffic_level': traffic_level
        })
    
    # Rank buses using AI-3
    ranked_buses = rank_buses_xgb(predictions)
    
    return {
        "best_bus": ranked_buses[0] if ranked_buses else None,
        "ranked_buses": ranked_buses,
        "total_buses": len(buses)
    }

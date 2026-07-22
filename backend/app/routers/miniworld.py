"""
MiniWorld Game API Router
Exposes mini world game state via REST API for consumption by main app and backend
"""

from fastapi import APIRouter, HTTPException
from typing import Dict, Any, Optional
import json

router = APIRouter(
    prefix="/miniworld",
    tags=["MiniWorld"]
)

# Store the latest game state from frontend
current_game_state: Dict[str, Any] = {}
last_update_timestamp: str = ""

@router.post("/update-state")
async def update_game_state(data: Dict[str, Any]):
    """
    Receives game state updates from mini world frontend
    This is the main endpoint that mini world sends data to
    """
    global current_game_state, last_update_timestamp
    
    try:
        current_game_state = data
        last_update_timestamp = data.get("timestamp", "")
        
        return {
            "status": "received",
            "timestamp": last_update_timestamp,
            "buses_count": len(data.get("gameState", {}).get("buses", []))
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/state")
async def get_game_state():
    """
    Get the complete current game state from mini world
    This is used by the backend and main app to sync data
    """
    if not current_game_state:
        return {
            "status": "no_data",
            "message": "Mini world has not sent any data yet",
            "gameState": {}
        }
    
    return {
        "status": "ok",
        "timestamp": last_update_timestamp,
        "gameState": current_game_state.get("gameState", {}),
        "stats": current_game_state.get("stats", {})
    }


@router.get("/buses")
async def get_all_buses():
    """
    Get all buses from mini world with their current state
    Used by main app for live bus display
    """
    if not current_game_state:
        # Return mock data for testing when no MiniWorld data is available
        mock_buses = [
            {
                "bus_id": "TN-01",
                "bus_name": "TN-01",
                "occupancy": 25,
                "capacity": 50,
                "current_stop": 1,
                "position": {"x": 100, "y": 200},
                "color": "#FF6B6B",
                "direction": "right",
                "is_moving": True,
                "timestamp": "2026-01-24T10:00:00Z",
                "route": [
                    {"stop_id": 1, "expected_occupancy": 20},
                    {"stop_id": 2, "expected_occupancy": 25},
                    {"stop_id": 3, "expected_occupancy": 30},
                    {"stop_id": 4, "expected_occupancy": 35},
                    {"stop_id": 5, "expected_occupancy": 40}
                ],
                "driver": "Raj Kumar",
                "conductor": "Priya Singh",
                "phone": "+91 9876543210"
            },
            {
                "bus_id": "TN-02",
                "bus_name": "TN-02",
                "occupancy": 30,
                "capacity": 50,
                "current_stop": 8,
                "position": {"x": 300, "y": 150},
                "color": "#4ECDC4",
                "direction": "up",
                "is_moving": False,
                "timestamp": "2026-01-24T10:00:00Z",
                "route": [
                    {"stop_id": 6, "expected_occupancy": 15},
                    {"stop_id": 7, "expected_occupancy": 20},
                    {"stop_id": 8, "expected_occupancy": 30},
                    {"stop_id": 9, "expected_occupancy": 35},
                    {"stop_id": 10, "expected_occupancy": 40}
                ],
                "driver": "Arun Patel",
                "conductor": "Meera Joshi",
                "phone": "+91 9876543211"
            },
            {
                "bus_id": "TN-03",
                "bus_name": "TN-03",
                "occupancy": 15,
                "capacity": 50,
                "current_stop": 15,
                "position": {"x": 500, "y": 300},
                "color": "#45B7D1",
                "direction": "left",
                "is_moving": True,
                "timestamp": "2026-01-24T10:00:00Z",
                "route": [
                    {"stop_id": 11, "expected_occupancy": 10},
                    {"stop_id": 12, "expected_occupancy": 15},
                    {"stop_id": 13, "expected_occupancy": 20},
                    {"stop_id": 14, "expected_occupancy": 25},
                    {"stop_id": 15, "expected_occupancy": 30}
                ],
                "driver": "Vijay Sharma",
                "conductor": "Kavita Rao",
                "phone": "+91 9876543212"
            }
        ]
        
        return {
            "count": len(mock_buses),
            "buses": mock_buses,
            "timestamp": "2026-01-24T10:00:00Z",
            "message": "Using mock data - MiniWorld not connected"
        }
    
    buses = current_game_state.get("gameState", {}).get("buses", [])
    
    return {
        "count": len(buses),
        "buses": buses,
        "timestamp": last_update_timestamp
    }


@router.get("/buses/{bus_id}")
async def get_bus_by_id(bus_id: str):
    """
    Get a specific bus by ID
    """
    if not current_game_state:
        raise HTTPException(status_code=404, detail="No game state available")
    
    buses = current_game_state.get("gameState", {}).get("buses", [])
    bus = next((b for b in buses if b.get("id") == bus_id), None)
    
    if not bus:
        raise HTTPException(status_code=404, detail=f"Bus {bus_id} not found")
    
    return {
        "status": "ok",
        "bus": bus,
        "timestamp": last_update_timestamp
    }


@router.get("/buses/at-stop/{stop_id}")
async def get_buses_at_stop(stop_id: int):
    """
    Get all buses at a specific bus stop
    """
    if not current_game_state:
        return {
            "stop_id": stop_id,
            "buses": [],
            "count": 0
        }
    
    buses = current_game_state.get("gameState", {}).get("buses", [])
    
    # Check current route index to see if bus is at this stop
    buses_at_stop = []
    for bus in buses:
        route = bus.get("route", [])
        current_index = bus.get("currentRouteIndex", 0)
        
        if current_index < len(route):
            current_stop = route[current_index]
            if current_stop.get("stopId") == stop_id:
                buses_at_stop.append(bus)
    
    return {
        "stop_id": stop_id,
        "buses": buses_at_stop,
        "count": len(buses_at_stop),
        "timestamp": last_update_timestamp
    }


@router.get("/bus-stops")
async def get_all_bus_stops():
    """
    Get all bus stops with their current state
    """
    if not current_game_state:
        return {
            "count": 0,
            "stops": [],
            "message": "No game state available"
        }
    
    stops = current_game_state.get("gameState", {}).get("busStops", [])
    
    return {
        "count": len(stops),
        "stops": stops,
        "timestamp": last_update_timestamp
    }


@router.get("/bus-stops/{stop_id}")
async def get_bus_stop_by_id(stop_id: int):
    """
    Get a specific bus stop by ID
    """
    if not current_game_state:
        raise HTTPException(status_code=404, detail="No game state available")
    
    stops = current_game_state.get("gameState", {}).get("busStops", [])
    stop = next((s for s in stops if s.get("id") == stop_id), None)
    
    if not stop:
        raise HTTPException(status_code=404, detail=f"Stop {stop_id} not found")
    
    return {
        "status": "ok",
        "stop": stop,
        "timestamp": last_update_timestamp
    }


@router.get("/stats")
async def get_simulation_stats():
    """
    Get simulation statistics from mini world
    """
    if not current_game_state:
        return {
            "status": "no_data",
            "stats": {}
        }
    
    return {
        "status": "ok",
        "stats": current_game_state.get("stats", {}),
        "timestamp": last_update_timestamp
    }


@router.get("/routes")
async def get_bus_routes():
    """
    Get route information for all buses
    """
    if not current_game_state:
        return {
            "count": 0,
            "routes": []
        }
    
    buses = current_game_state.get("gameState", {}).get("buses", [])
    
    routes = []
    for bus in buses:
        routes.append({
            "bus_id": bus.get("id"),
            "bus_name": bus.get("name"),
            "capacity": bus.get("capacity"),
            "route": bus.get("route", [])
        })
    
    return {
        "count": len(routes),
        "routes": routes,
        "timestamp": last_update_timestamp
    }


@router.get("/npc-data")
async def get_npc_data():
    """
    Get all NPC data from mini world
    """
    if not current_game_state:
        return {
            "count": 0,
            "npcs": []
        }
    
    npcs = current_game_state.get("gameState", {}).get("npcs", [])
    
    return {
        "count": len(npcs),
        "npcs": npcs,
        "timestamp": last_update_timestamp
    }


@router.get("/traffic-lights")
async def get_traffic_lights():
    """
    Get all traffic light data from mini world
    """
    if not current_game_state:
        return {
            "count": 0,
            "lights": []
        }
    
    lights = current_game_state.get("gameState", {}).get("trafficLights", [])
    
    return {
        "count": len(lights),
        "lights": lights,
        "timestamp": last_update_timestamp
    }


@router.post("/reset")
async def reset_state():
    """
    Reset mini world state (for testing)
    """
    global current_game_state, last_update_timestamp
    current_game_state = {}
    last_update_timestamp = ""
    
    return {
        "status": "reset",
        "message": "Game state has been cleared"
    }

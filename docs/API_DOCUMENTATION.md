# API Documentation - MAKKAL_PERUNTHU Backend

## Base URL
```
http://127.0.0.1:8000
```

## Health Check
```
GET /health
```

**Response**:
```json
{
  "status": "ok",
  "service": "AI Commute Assist Backend"
}
```

---

## Simulation Endpoints

### Core Simulation Management

#### Send Bus Update
```
POST /simulation/bus-update
```

**Purpose**: Receive live bus data from mini_world simulation  
**Called by**: mini_world (TransportGame.tsx) - every 3 seconds  

**Request Body**:
```json
{
  "bus_id": "bus-0",
  "bus_name": "TN-40",
  "occupancy": 15,
  "capacity": 20,
  "speed": 0.8,
  "current_stop": 9,
  "position": {
    "x": 450,
    "y": 300
  },
  "color": "#3b82f6",
  "direction": "right",
  "is_moving": true,
  "route": [
    {
      "stop_id": 9,
      "expected_occupancy": 0
    },
    {
      "stop_id": 10,
      "expected_occupancy": 6
    }
  ]
}
```

**Response**:
```json
{
  "status": "received",
  "bus_id": "bus-0",
  "bus_name": "TN-40",
  "occupancy": 15,
  "capacity": 20,
  "current_stop": 9,
  "timestamp": "2026-01-22T10:30:45.123456"
}
```

**Status Codes**:
- `200` - Bus update received and stored successfully
- `400` - Invalid request format

---

#### Get All Live Buses
```
GET /simulation/buses/live
```

**Purpose**: Get all currently active buses in the system  
**Called by**: makkal_perunthu_app (Map, BusRoutes pages)  

**Query Parameters**: None

**Response**:
```json
{
  "count": 5,
  "buses": [
    {
      "bus_id": "bus-0",
      "bus_name": "TN-40",
      "occupancy": 15,
      "capacity": 20,
      "speed": 0.8,
      "current_stop": 9,
      "position": {
        "x": 450,
        "y": 300
      },
      "color": "#3b82f6",
      "direction": "right",
      "is_moving": true,
      "timestamp": "2026-01-22T10:30:45.123456",
      "last_updated": "2026-01-22T10:30:45.123456"
    }
  ]
}
```

**Notes**: 
- Only returns buses that updated within last 10 seconds
- Useful for showing live positions on map

---

#### Get Buses at Specific Stop
```
GET /simulation/buses/at-stop/{stop_id}
```

**Purpose**: Get all buses currently at or near a specific bus stop  
**Called by**: makkal_perunthu_app (TripOptionSelector page)  
**Called by**: mini_world (when player presses 'O' at a stop)  

**Path Parameters**:
- `stop_id` (integer, required) - The ID of the bus stop

**Response**:
```json
{
  "stop_id": 9,
  "buses_count": 3,
  "buses": [
    {
      "bus_id": "bus-0",
      "bus_name": "TN-40",
      "occupancy": 15,
      "capacity": 20,
      "color": "#3b82f6",
      "is_moving": false,
      "route": [
        {
          "stop_id": 8,
          "expected_occupancy": 10
        },
        {
          "stop_id": 9,
          "expected_occupancy": 20
        }
      ]
    }
  ]
}
```

**Status Codes**:
- `200` - Successfully retrieved buses at stop
- `404` - Stop not found (optional)

---

#### Get Complete Simulation State
```
GET /simulation/state
```

**Purpose**: Get entire current simulation state (used for sync)  
**Called by**: mini_world (to sync game state)  
**Called by**: makkal_perunthu_app (for analytics/monitoring)  

**Response**:
```json
{
  "timestamp": "2026-01-22T10:30:45.123456",
  "buses": [
    {
      "bus_id": "bus-0",
      "bus_name": "TN-40",
      "occupancy": 15,
      "capacity": 20,
      "current_stop": 9,
      "position": {
        "x": 450,
        "y": 300
      },
      "is_moving": true,
      "timestamp": "2026-01-22T10:30:40.123456"
    }
  ],
  "stats": {
    "total_buses": 5,
    "active_buses": 3,
    "total_passengers": 67
  }
}
```

---

#### Reset Simulation
```
POST /simulation/reset
```

**Purpose**: Clear all bus data and reset simulation state  
**Called by**: Testing/Evaluation  
**Called by**: Administrator tools  

**Request Body**: None (empty POST)

**Response**:
```json
{
  "status": "reset",
  "message": "Simulation has been reset to initial state",
  "timestamp": "2026-01-22T10:30:45.123456"
}
```

**Status Codes**:
- `200` - Simulation successfully reset
- `500` - Error during reset

---

#### Step Simulation Forward
```
POST /simulation/step
```

**Purpose**: Advance simulation by one time unit (manual stepping)  
**Called by**: Testing/Evaluation  
**Called by**: Debugging tools  

**Request Body**: None (empty POST)

**Response**:
```json
{
  "status": "stepped",
  "timestamp": "2026-01-22T10:30:46.123456",
  "buses_count": 5,
  "state": [
    {
      "bus_id": "bus-0",
      "bus_name": "TN-40",
      "occupancy": 15,
      "capacity": 20,
      "current_stop": 9,
      "position": {
        "x": 455,
        "y": 305
      },
      "is_moving": true
    }
  ]
}
```

---

#### Get Simulation Statistics
```
GET /simulation/stats
```

**Purpose**: Get aggregate statistics about the simulation  
**Called by**: makkal_perunthu_app (Dashboard/Analytics)  

**Response**:
```json
{
  "total_buses": 5,
  "moving_buses": 3,
  "stopped_buses": 2,
  "average_occupancy_percent": 67.5,
  "total_passengers": 67
}
```

---

#### Clear All Bus Data
```
DELETE /simulation/buses/clear
```

**Purpose**: Remove all stored bus data (testing only)  
**Called by**: Testing/Evaluation  

**Request Body**: None

**Response**:
```json
{
  "status": "cleared",
  "message": "All bus data has been cleared"
}
```

---

## Bus Endpoints

### List All Buses
```
GET /buses
```

**Purpose**: Get all buses in the system  
**Called by**: makkal_perunthu_app  

**Response**:
```json
{
  "buses": [
    {
      "id": "bus-0",
      "bus_name": "TN-40",
      "route_id": 1,
      "capacity": 20,
      "occupancy": 15,
      "status": "active"
    }
  ]
}
```

---

### Get Bus Details
```
GET /buses/{bus_id}
```

**Purpose**: Get detailed information about a specific bus  

**Path Parameters**:
- `bus_id` (string, required) - Bus identifier

**Response**:
```json
{
  "id": "bus-0",
  "bus_name": "TN-40",
  "route_id": 1,
  "capacity": 20,
  "occupancy": 15,
  "position": {
    "x": 450,
    "y": 300
  },
  "status": "active",
  "last_stop": 9,
  "next_stop": 10,
  "eta_next_stop": 120
}
```

---

### Create New Bus
```
POST /buses
```

**Purpose**: Add a new bus to the system  
**Called by**: Admin interface  

**Request Body**:
```json
{
  "bus_name": "TN-41",
  "route_id": 1,
  "capacity": 20
}
```

**Response**:
```json
{
  "id": "bus-1",
  "bus_name": "TN-41",
  "route_id": 1,
  "capacity": 20,
  "occupancy": 0,
  "status": "created"
}
```

---

### Update Bus
```
PUT /buses/{bus_id}
```

**Purpose**: Update bus information  

**Path Parameters**:
- `bus_id` (string, required) - Bus identifier

**Request Body**:
```json
{
  "occupancy": 16,
  "status": "maintenance"
}
```

**Response**:
```json
{
  "id": "bus-0",
  "bus_name": "TN-40",
  "occupancy": 16,
  "status": "maintenance"
}
```

---

### Sort Buses
```
GET /buses/sort?route_id={route_id}&by={criteria}
```

**Purpose**: Get buses sorted by criteria  

**Query Parameters**:
- `route_id` (integer, optional) - Filter by route
- `by` (string, optional) - Sort criteria: `time`, `occupancy`, `name`

**Response**:
```json
{
  "buses": [
    {
      "id": "bus-0",
      "bus_name": "TN-40",
      "occupancy": 15,
      "eta_next_stop": 120
    }
  ]
}
```

---

### Get AI-Ranked Buses
```
GET /buses/ai-rank?route_id={route_id}
```

**Purpose**: Get buses ranked by AI evaluation  
**Called by**: makkal_perunthu_app (TripOptionSelector)  

**Query Parameters**:
- `route_id` (integer, required) - Route to evaluate for

**Response**:
```json
{
  "route_id": 1,
  "buses_ranked": [
    {
      "rank": 1,
      "bus_id": "bus-0",
      "bus_name": "TN-40",
      "score": 0.95,
      "occupancy": 15,
      "eta": 120,
      "comfort": "high",
      "reliability": 0.98
    }
  ]
}
```

---

## Route Endpoints

### List All Routes
```
GET /routes
```

**Purpose**: Get all bus routes in the system  

**Response**:
```json
{
  "routes": [
    {
      "id": 1,
      "name": "Route 1 - City Center",
      "stops": [1, 2, 3, 4, 5],
      "total_distance": 12.5,
      "buses_assigned": 3
    }
  ]
}
```

---

### Get Route Details
```
GET /routes/{route_id}
```

**Purpose**: Get detailed information about a route  

**Path Parameters**:
- `route_id` (integer, required) - Route identifier

**Response**:
```json
{
  "id": 1,
  "name": "Route 1 - City Center",
  "stops": [
    {
      "stop_id": 1,
      "name": "Central Station",
      "position": {"x": 100, "y": 100},
      "order": 1
    }
  ],
  "total_distance": 12.5,
  "estimated_duration": 45,
  "frequency": 15,
  "buses_assigned": 3
}
```

---

### Create Route
```
POST /routes
```

**Purpose**: Create a new bus route  

**Request Body**:
```json
{
  "name": "Route 2 - Airport Express",
  "stops": [10, 11, 12, 13],
  "frequency_minutes": 20
}
```

**Response**:
```json
{
  "id": 2,
  "name": "Route 2 - Airport Express",
  "stops": [10, 11, 12, 13],
  "created_at": "2026-01-22T10:30:45.123456"
}
```

---

### Update Route
```
PUT /routes/{route_id}
```

**Purpose**: Update route information  

**Path Parameters**:
- `route_id` (integer, required) - Route identifier

**Request Body**:
```json
{
  "frequency_minutes": 25
}
```

**Response**:
```json
{
  "id": 1,
  "name": "Route 1 - City Center",
  "frequency_minutes": 25,
  "updated_at": "2026-01-22T10:30:45.123456"
}
```

---

## Trip Planning Endpoints

### Get Trip Options
```
GET /trips?origin={origin_stop_id}&destination={destination_stop_id}
```

**Purpose**: Plan a trip between two stops  
**Called by**: makkal_perunthu_app (TripPlanner page)  

**Query Parameters**:
- `origin` (integer, required) - Origin stop ID
- `destination` (integer, required) - Destination stop ID

**Response**:
```json
{
  "origin_stop_id": 1,
  "destination_stop_id": 5,
  "options": [
    {
      "option_id": 1,
      "routes": [1, 2],
      "buses": ["bus-0", "bus-1"],
      "estimated_duration": 45,
      "estimated_cost": 30,
      "transfers": 1,
      "occupancy_comfort": "moderate",
      "reliability_score": 0.95
    }
  ]
}
```

---

### Book Trip
```
POST /trips
```

**Purpose**: Book a trip for a passenger  

**Request Body**:
```json
{
  "origin_stop_id": 1,
  "destination_stop_id": 5,
  "option_id": 1,
  "passenger_name": "John Doe",
  "passenger_phone": "+91-9876543210"
}
```

**Response**:
```json
{
  "booking_id": "TRIP-2026-001",
  "status": "confirmed",
  "buses": ["bus-0", "bus-1"],
  "estimated_duration": 45,
  "estimated_arrival": "2026-01-22T11:15:00",
  "ticket_number": "TN-001-2026"
}
```

---

## Error Responses

All endpoints can return error responses:

### 400 Bad Request
```json
{
  "detail": "Invalid request format",
  "error_code": "INVALID_INPUT"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found",
  "error_code": "NOT_FOUND"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error",
  "error_code": "INTERNAL_ERROR"
}
```

---

## Rate Limiting

Currently: **No rate limiting** (for development)

**Production recommendation**: Implement rate limiting per IP:
- 100 requests per minute for general endpoints
- 1000 requests per minute for simulation updates

---

## Authentication

Currently: **No authentication** (for development)

**Production recommendation**: Implement JWT authentication:
```
Authorization: Bearer <jwt_token>
```

---

## WebSocket Support

Currently: **Not implemented**

**Recommended for real-time updates**:
```
WS /ws/simulation
```

Would allow clients to subscribe to real-time bus position updates instead of polling.

---

## Testing with cURL

### Check health
```bash
curl http://127.0.0.1:8000/health
```

### Get all live buses
```bash
curl http://127.0.0.1:8000/simulation/buses/live
```

### Get buses at stop 9
```bash
curl http://127.0.0.1:8000/simulation/buses/at-stop/9
```

### Send bus update
```bash
curl -X POST http://127.0.0.1:8000/simulation/bus-update \
  -H "Content-Type: application/json" \
  -d '{
    "bus_id": "bus-0",
    "bus_name": "TN-40",
    "occupancy": 15,
    "capacity": 20,
    "current_stop": 9
  }'
```

### Reset simulation
```bash
curl -X POST http://127.0.0.1:8000/simulation/reset
```

---

## Version
**API Version**: 1.0.0  
**Last Updated**: January 22, 2026  
**Status**: Development/Evaluation

---

## Support
For API issues or questions, check:
1. Browser Console (CORS errors)
2. Backend Console (server errors)
3. Network tab (request/response details)
4. This documentation (endpoint specs)

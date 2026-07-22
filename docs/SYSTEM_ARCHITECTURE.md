# System Architecture - Dynamic MiniWorld Integration

## Complete Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         MINIWORLD GAME                              │
│                  (Canvas-based Simulation)                          │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ GameState                                                    │  │
│  │ ├─ buses: Bus[]         (8 buses with positions/occupancy)  │  │
│  │ ├─ busStops: BusStop[]  (35 stops with waiting passengers)  │  │
│  │ ├─ npcs: Person[]       (100 NPCs walking/on buses)         │  │
│  │ ├─ cars: Car[]          (20 vehicles)                        │  │
│  │ ├─ bikes: Bike[]        (15 bikes)                          │  │
│  │ └─ trafficLights: Light[] (Traffic simulation)              │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                              │                                      │
│                              ├─ useGameLoop: Updates every frame    │
│                              ├─ usePlayerControls: Player movement  │
│                              └─ Export services: Data preparation   │
└──────────────┬───────────────────────────────────────────────────────┘
               │
               │ Every 1 second
               │ POST to http://127.0.0.1:8000
               ↓
┌─────────────────────────────────────────────────────────────────────┐
│              BACKEND API (FastAPI + Python)                         │
│                    Port: 8000                                       │
│                                                                     │
│  ┌─ miniworld.py Router ─────────────────────────────────────────┐ │
│  │ Endpoints:                                                    │ │
│  │                                                               │ │
│  │ POST /miniworld/update-state                                │ │
│  │   ├─ Receives game state from MiniWorld                     │ │
│  │   └─ Stores in memory: current_game_state                   │ │
│  │                                                               │ │
│  │ GET /miniworld/state                                        │ │
│  │   └─ Returns complete game state + stats                    │ │
│  │                                                               │ │
│  │ GET /miniworld/buses                                        │ │
│  │   ├─ Returns all buses with occupancy                       │ │
│  │   ├─ Includes position, direction, is_moving                │ │
│  │   └─ PRIMARY SOURCE for main app                            │ │
│  │                                                               │ │
│  │ GET /miniworld/buses/{bus_id}                               │ │
│  │   └─ Returns specific bus data                              │ │
│  │                                                               │ │
│  │ GET /miniworld/buses/at-stop/{stop_id}                      │ │
│  │   └─ Returns buses currently at this stop                   │ │
│  │                                                               │ │
│  │ GET /miniworld/stats                                        │ │
│  │   └─ Aggregated statistics (total buses, occupancy %)       │ │
│  │                                                               │ │
│  │ GET /miniworld/bus-stops                                    │ │
│  │   └─ All stops with waiting passenger counts                │ │
│  │                                                               │ │
│  │ GET /miniworld/traffic-lights                               │ │
│  │   └─ Traffic light states and timers                        │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌─ simulation.py Router ────────────────────────────────────────┐ │
│  │ Updated to use MiniWorld as primary source:                  │ │
│  │                                                               │ │
│  │ GET /simulation/buses/live                                  │ │
│  │   ├─ Tries: /miniworld/buses first                          │ │
│  │   └─ Fallback: Cached bus data                              │ │
│  │                                                               │ │
│  │ GET /simulation/buses/at-stop/{stop_id}                     │ │
│  │   ├─ Queries MiniWorld API                                  │ │
│  │   └─ Falls back to cache if unavailable                     │ │
│  │                                                               │ │
│  │ GET /simulation/stats                                       │ │
│  │   └─ Gets stats from MiniWorld API                          │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌─ Memory Storage ──────────────────────────────────────────────┐ │
│  │ current_game_state = {                                       │ │
│  │   timestamp: "2026-01-22T10:30:00Z",                        │ │
│  │   gameState: {                                              │ │
│  │     buses: [...],                                           │ │
│  │     busStops: [...],                                        │ │
│  │     npcs: [...],                                            │ │
│  │     cars: [...],                                            │ │
│  │     bikes: [...],                                           │ │
│  │     trafficLights: [...]                                    │ │
│  │   },                                                         │ │
│  │   stats: {                                                  │ │
│  │     totalBuses: 8,                                          │ │
│  │     movingBuses: 5,                                         │ │
│  │     totalPassengers: 45,                                    │ │
│  │     averageOccupancy: 38.5                                  │ │
│  │   }                                                          │ │
│  │ }                                                            │ │
│  └───────────────────────────────────────────────────────────────┘ │
└──────────────┬───────────────────────────────────────────────────────┘
               │
               │ Every 2 seconds (polling)
               │ GET http://127.0.0.1:8000/miniworld/buses
               ↓
┌─────────────────────────────────────────────────────────────────────┐
│             MAIN APP SERVICES (React TypeScript)                    │
│                    Port: 8080 or 5173                               │
│                                                                     │
│  ┌─ miniWorldClient.ts ──────────────────────────────────────────┐ │
│  │ Provides typed interface to backend:                         │ │
│  │                                                               │ │
│  │ async getBuses(): MiniWorldBus[]                             │ │
│  │   └─ Fetches from /miniworld/buses endpoint                 │ │
│  │                                                               │ │
│  │ async getBusById(id): MiniWorldBus | null                   │ │
│  │   └─ Fetches from /miniworld/buses/{id}                     │ │
│  │                                                               │ │
│  │ async getBusesAtStop(stopId): MiniWorldBus[]                │ │
│  │   └─ Fetches from /miniworld/buses/at-stop/{stopId}         │ │
│  │                                                               │ │
│  │ async getGameState(): MiniWorldGameState | null             │ │
│  │   └─ Fetches from /miniworld/state                          │ │
│  │                                                               │ │
│  │ async getStats(): SimStats | null                           │ │
│  │   └─ Fetches from /miniworld/stats                          │ │
│  │                                                               │ │
│  │ async isHealthy(): boolean                                  │ │
│  │   └─ Health check on endpoint                               │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                              │                                      │
│                              ↓                                      │
│  ┌─ RealtimeBusService.ts ──────────────────────────────────────┐ │
│  │ Core real-time data synchronization:                        │ │
│  │                                                               │ │
│  │ startPolling(interval) {                                     │ │
│  │   setInterval(() => {                                        │ │
│  │     const buses = await miniWorldClient.getBuses()           │ │
│  │     const liveData = convertToLiveFormat(buses)              │ │
│  │     this.cachedBuses = liveData                              │ │
│  │     this.notifyListeners(liveData)                           │ │
│  │   }, interval)  // Default 2000ms                            │ │
│  │ }                                                             │ │
│  │                                                               │ │
│  │ subscribe(callback) {                                        │ │
│  │   this.listeners.add(callback)                               │ │
│  │   callback(this.cachedBuses) // Immediate callback           │ │
│  │ }                                                             │ │
│  │                                                               │ │
│  │ Conversion Process:                                          │ │
│  │   MiniWorldBus → LiveBusData                                 │ │
│  │   ├─ bus.id → bus_id                                         │ │
│  │   ├─ bus.name → bus_name                                     │ │
│  │   ├─ bus.currentOccupancy → occupancy                        │ │
│  │   ├─ bus.currentRouteIndex → current_stop                    │ │
│  │   └─ Add crew: driver, conductor, phone                      │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                              │                                      │
│                              ↓                                      │
│  ┌─ useLiveBuses Hook ──────────────────────────────────────────┐ │
│  │ React integration for bus data:                             │ │
│  │                                                               │ │
│  │ export const useLiveBuses = (enabled) => {                   │ │
│  │   useEffect(() => {                                          │ │
│  │     realtimeBusService.startPolling(2000)                    │ │
│  │     const unsub = realtimeBusService.subscribe((buses) => {  │ │
│  │       setBuses(buses)                                        │ │
│  │     })                                                        │ │
│  │     return unsub                                             │ │
│  │   }, [enabled])                                              │ │
│  │ }                                                             │ │
│  │                                                               │ │
│  │ Returns: {                                                   │ │
│  │   buses: LiveBusData[],                                      │ │
│  │   isLoading: boolean,                                        │ │
│  │   error: string | null,                                      │ │
│  │   lastUpdate: number,                                        │ │
│  │   getBusById(), getBusByName(), getBusesAtStop(),            │ │
│  │   getTotalOccupancy(), getAverageOccupancy()                 │ │
│  │ }                                                             │ │
│  └───────────────────────────────────────────────────────────────┘ │
└──────────────┬───────────────────────────────────────────────────────┘
               │
               │ useEffect hook subscribes to updates
               ↓
┌─────────────────────────────────────────────────────────────────────┐
│                   REACT COMPONENTS (UI)                             │
│                                                                     │
│  ┌─ Pages that use live data ────────────────────────────────────┐ │
│  │                                                               │ │
│  │ LiveBusesList.tsx                                            │ │
│  │ ├─ const { buses } = useLiveBuses(true)                     │ │
│  │ ├─ Displays real-time bus list                              │ │
│  │ ├─ Shows occupancy with progress bars                       │ │
│  │ └─ Updates every 2 seconds                                   │ │
│  │                                                               │ │
│  │ BusRoutes.tsx                                               │ │
│  │ ├─ const { buses: liveBuses } = useLiveBuses(true)          │ │
│  │ ├─ Merges AI evaluation with live occupancy                 │ │
│  │ ├─ Uses liveOccupancy instead of static data                │ │
│  │ └─ Evaluates buses based on real-time availability          │ │
│  │                                                               │ │
│  │ Map.tsx                                                      │ │
│  │ ├─ const { buses: liveBuses } = useLiveBuses(true)          │ │
│  │ ├─ Displays live bus positions                              │ │
│  │ └─ Updates as buses move in mini world                      │ │
│  │                                                               │ │
│  │ TripPlanner.tsx                                              │ │
│  │ ├─ const { buses: liveBuses } = useLiveBuses(true)          │ │
│  │ └─ Suggests trips based on live bus availability            │ │
│  │                                                               │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  All components render live data with real-time updates ✅          │
└─────────────────────────────────────────────────────────────────────┘
```

## Data Model Transformation

### MiniWorld Format (From Game)
```typescript
interface Bus {
  id: string              // "bus-0"
  name: string            // "TN-40"
  capacity: number        // 15
  currentOccupancy: number// 5
  route: BusRouteStop[]   // [{stopId, expectedOccupancy}]
  currentRouteIndex: number // 0
  position: Position      // {x, y}
  targetPosition: Position
  direction: 'up'|'down'|'left'|'right'
  isMoving: boolean
  color: string           // "#3b82f6"
}
```

### API Transfer Format (Backend)
```typescript
interface MiniWorldBusExport {
  id: string
  name: string
  capacity: number
  currentOccupancy: number
  route: Array<{
    stopId: number
    expectedOccupancy: number
  }>
  currentRouteIndex: number
  position: { x: number; y: number }
  targetPosition: { x: number; y: number }
  direction: 'up' | 'down' | 'left' | 'right'
  isMoving: boolean
  color: string
  occupancyPercent: number  // Calculated: (currentOccupancy/capacity)*100
}
```

### Frontend Display Format (Main App)
```typescript
interface LiveBusData {
  bus_id: string          // "bus-0"
  bus_name: string        // "TN-40"
  occupancy: number       // 5 (passengers)
  capacity: number        // 15 (seats)
  speed?: number
  current_stop: number    // 9
  position: { x: number; y: number }
  color: string           // "#3b82f6"
  direction: 'up'|'down'|'left'|'right'
  is_moving: boolean
  timestamp: string       // ISO string
  route: Array<{
    stop_id: number
    expected_occupancy: number
  }>
  driver?: string         // "Rajesh Kumar" (added by service)
  conductor?: string      // "Suresh M" (added by service)
  phone?: string         // "+91 98765 43210" (added by service)
}
```

## Request/Response Examples

### 1. MiniWorld → Backend Push
```
POST http://127.0.0.1:8000/miniworld/update-state

Request Body:
{
  "timestamp": "2026-01-22T10:30:00.000Z",
  "gameState": {
    "buses": [
      {
        "id": "bus-0",
        "name": "TN-40",
        "capacity": 15,
        "currentOccupancy": 5,
        "route": [
          {"stopId": 9, "expectedOccupancy": 0},
          {"stopId": 10, "expectedOccupancy": 6}
        ],
        "currentRouteIndex": 1,
        "position": {"x": 450, "y": 300},
        "targetPosition": {"x": 470, "y": 300},
        "direction": "right",
        "isMoving": true,
        "color": "#3b82f6",
        "occupancyPercent": 33.33
      }
    ],
    "busStops": [...],
    "npcs": [...],
    "cars": [...],
    "bikes": [...],
    "trafficLights": [...]
  },
  "stats": {
    "totalBuses": 8,
    "movingBuses": 5,
    "totalPassengers": 45,
    "totalCapacity": 120,
    "averageOccupancy": 37.5
  }
}

Response (200):
{
  "status": "received",
  "timestamp": "2026-01-22T10:30:00.000Z",
  "buses_count": 8
}
```

### 2. Backend → Main App Query
```
GET http://127.0.0.1:8000/miniworld/buses

Response (200):
{
  "count": 8,
  "buses": [
    {
      "bus_id": "bus-0",
      "bus_name": "TN-40",
      "occupancy": 5,
      "capacity": 15,
      "speed": 0.8,
      "current_stop": 10,
      "position": {"x": 450, "y": 300},
      "color": "#3b82f6",
      "direction": "right",
      "is_moving": true,
      "timestamp": "2026-01-22T10:30:00.000Z",
      "route": [
        {"stop_id": 9, "expected_occupancy": 0},
        {"stop_id": 10, "expected_occupancy": 6}
      ],
      "driver": "Rajesh Kumar",
      "conductor": "Suresh M",
      "phone": "+91 98765 43210"
    }
  ],
  "timestamp": "2026-01-22T10:30:00.000Z"
}
```

## Timing Diagram

```
Time  MiniWorld     Backend API    Main App        UI Update
────────────────────────────────────────────────────────────
 0ms  [Game Frame 1]
      └─ Updates game state
      └─ Exports data

200ms [Game Frame 13]
      └─ Updates game state
      └─ Exports data

400ms [Game Frame 27]
      └─ Updates game state
      └─ Exports data

600ms [Game Frame 40]
      └─ Updates game state
      └─ Exports data
      └─ Pushes to Backend ──→ [Receives] ──→ Stores in memory

800ms [Game Frame 53]
      └─ Updates game state
      └─ Exports data

1000ms[Game Frame 67]
      └─ Updates game state
      └─ Exports data
      └─ Pushes to Backend ──→ [Receives] ──→ Stores in memory
                                          ──→ Main App polls ──→ Fetches data
                                                           ──→ Updates state
                                                           ──→ Re-renders UI ✅

1200ms[Game Frame 80]
      └─ Updates game state
      └─ Exports data

1400ms[Game Frame 93]
      └─ Updates game state
      └─ Exports data

1600ms[Game Frame 107]
      └─ Updates game state
      └─ Exports data
      └─ Pushes to Backend ──→ [Receives] ──→ Stores in memory

1800ms[Game Frame 120]
      └─ Updates game state
      └─ Exports data

2000ms[Game Frame 133]
      └─ Updates game state
      └─ Exports data
      └─ Pushes to Backend ──→ [Receives] ──→ Stores in memory
                                          ──→ Main App polls ──→ Fetches data
                                                           ──→ Updates state
                                                           ──→ Re-renders UI ✅
```

**Total Latency: 1-3 seconds from game change to UI update**

## Error Handling Flow

```
Main App Poll
    ↓
Try: GET /miniworld/buses ──→ Success (200)
    └─ Return live data from MiniWorld ✅
    
    ↓
Timeout or Fail
    ├─ Try: GET /simulation/buses/live ──→ Success (200)
    │   └─ Return cached data ✅
    │
    ├─ Timeout
    │   └─ Use previously cached data
    │   └─ Show "Data may be stale" warning
    │
    └─ Network Error
        └─ Log error to console
        └─ Keep showing last known data
        └─ Retry on next poll interval
```

## Component Dependency Tree

```
App (main.tsx)
├─ Router
│  └─ Routes
│     ├─ Splash
│     ├─ Auth
│     ├─ Map
│     │  ├─ useLiveBuses hook ─────┐
│     │  │  ├─ realtimeBusService  │
│     │  │  │  ├─ miniWorldClient  │
│     │  │  │  │  └─ fetch API     │
│     │  │  │  └─ polling          │
│     │  │  └─ subscriber          │
│     │  └─ CustomMiniWorldMap      │
│     │                             │
│     ├─ TripPlanner               │
│     │  └─ useLiveBuses hook ────┤
│     │                             │
│     ├─ BusRoutes                 │
│     │  ├─ useLiveBuses hook ────┤─ All subscribe to
│     │  ├─ useMemo (evaluateBuses)│  same real-time
│     │  └─ Merges live data       │  service
│     │                             │
│     ├─ LiveBusesList             │
│     │  └─ useLiveBuses hook ────┤
│     │     ├─ Bus cards           │
│     │     └─ Real-time updates   │
│     │                             │
│     └─ Chatbot                   │
└─────────────────────────────────┘
```

## Performance Optimization

```
Network Layer:
- Poll interval: 2 seconds
- Each request: ~5KB
- Network usage: ~150KB/minute
- Acceptable for mobile networks ✅

Backend Layer:
- In-memory storage (no DB queries)
- Instant response time <100ms
- Handles 8 buses + metadata efficiently ✅

Frontend Layer:
- Subscriber pattern (minimal renders)
- Only re-renders on data change
- Efficient state updates
- No unnecessary computations ✅
```

---

**This architecture ensures real-time synchronization between MiniWorld simulation and the main application with minimal latency and resource usage.**

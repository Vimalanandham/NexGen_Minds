# Integration Guide - MAKKAL_PERUNTHU

## Technical Architecture: Single Backend, Two Clients

This document explains how the system architecture prevents API drift and ensures consistency across both applications.

---

## 1. The Problem We Solved

### Before (Anti-Pattern ❌)
```
MAKKAL_PERUNTHU_APP/
├── Frontend/
│   └── src/services/BackendService.ts  (Version A)
└── Backend/
    └── app/routers/

MINI_WORLD/
├── MINI_WORLD/
│   ├── src/services/BackendService.ts  (Version B - different!)
│   └── src/game/services/BackendService.ts  (Version C - even more different!)
└── Backend/
    └── app/routers/

PROBLEMS:
- Three different BackendService implementations ⚠️
- Inconsistent API calls across apps
- If backend endpoint changes, need to update multiple files
- Hard to debug which client uses which service
- Judges see fragmented architecture
```

### After (Solution ✅)
```
MAKKAL_PERUNTHU/
├── backend/                        ← SINGLE BACKEND (shared)
│   └── app/routers/
│
├── apps/
│   ├── makkal_perunthu_app/
│   │   └── src/services/BackendService.ts  → imports from shared
│   └── mini_world/
│       ├── src/services/BackendService.ts  → imports from shared
│       └── src/game/services/BackendService.ts  → imports from shared
│
└── shared/                         ← SINGLE SOURCE OF TRUTH
    └── services/backendService.ts

BENEFITS:
- One BackendService implementation ✓
- Both apps call same methods
- Single point of update
- Professional architecture
- Clear data flow to judges
```

---

## 2. Unified Backend Service

### Location
```
MAKKAL_PERUNTHU/shared/services/backendService.ts
```

### Interface Exposed
```typescript
export class BackendService {
  // Simulation endpoints (shared by both apps)
  startSendingUpdates(gameState: GameState): void
  stopSendingUpdates(): void
  sendBusUpdates(gameState: GameState): Promise<void>
  
  // Data retrieval (shared)
  getNearbyBuses(stopId: number): Promise<any[]>
  getSimulationState(): Promise<any>
  getRoutes(): Promise<any[]>
  getBuses(): Promise<any[]>
  getTrips(origin: string, destination: string): Promise<any[]>
  
  // Simulation control (for testing/evaluation)
  resetSimulation(): Promise<any>
  stepSimulation(): Promise<any>
  
  // Navigation
  openApp(playerStopId: number): void
}

export const backendService = new BackendService();
```

### Base URL Configuration
All requests go to: `http://127.0.0.1:8000`

---

## 3. How Both Apps Use It

### makkal_perunthu_app (Main Transport App)

**File**: `apps/makkal_perunthu_app/src/services/BackendService.ts`
```typescript
// This is just a re-export proxy
export { BackendService, backendService } from '../../shared/services/backendService';
```

**Usage Example**:
```typescript
// In any component
import { backendService } from './services/BackendService';

// Get nearby buses at a stop
const buses = await backendService.getNearbyBuses(stopId);

// Get all routes
const routes = await backendService.getRoutes();

// Get trip options
const trips = await backendService.getTrips(origin, destination);
```

### mini_world (Game/Simulation App)

**File**: `apps/mini_world/src/services/BackendService.ts`
```typescript
// Same re-export proxy
export { BackendService, backendService } from '../../shared/services/backendService';
```

**File**: `apps/mini_world/src/game/services/BackendService.ts`
```typescript
// Also re-exports from shared
export { BackendService, backendService } from '../../../shared/services/backendService';
```

**Usage Example**:
```typescript
// In TransportGame.tsx
import { backendService } from './services/BackendService';

// Start sending simulation data to backend
backendService.startSendingUpdates(gameState);

// Get current state from backend
const state = await backendService.getSimulationState();

// Simulate step-by-step
const newState = await backendService.stepSimulation();
```

---

## 4. Data Flow Architecture

### Scenario 1: Game → Backend → Main App

```
┌─────────────────────────────────────┐
│ MINI_WORLD                          │
│ TransportGame.tsx                   │
│                                     │
│ Uses: backendService.sendBusUpdates │
│       backendService.getSimState    │
└────────────────┬────────────────────┘
                 │
                 │ POST /simulation/bus-update
                 │ GET /simulation/state
                 │ (Every 3 seconds)
                 ▼
┌─────────────────────────────────────┐
│ BACKEND (FastAPI)                   │
│ app/routers/simulation.py           │
│                                     │
│ - bus_data_store (in-memory)        │
│ - Updates from game                 │
│ - Serves state to main app          │
└────────────────┬────────────────────┘
                 │
                 │ GET /simulation/buses/live
                 │ GET /simulation/state
                 │ (Polling or WebSocket)
                 ▼
┌─────────────────────────────────────┐
│ MAKKAL_PERUNTHU_APP                 │
│ Pages/BusRoutes.tsx                 │
│                                     │
│ Uses: backendService.getNearbyBuses │
│       backendService.getSimState    │
│                                     │
│ Displays live bus positions         │
│ Shows real-time occupancy           │
└─────────────────────────────────────┘
```

### Scenario 2: Main App → Backend → Game

```
┌─────────────────────────────────────┐
│ MAKKAL_PERUNTHU_APP                 │
│ Pages/TripPlanner.tsx               │
│                                     │
│ Uses: backendService.getTrips       │
│       backendService.getRoutes      │
└────────────────┬────────────────────┘
                 │
                 │ GET /trips?origin=...&destination=...
                 │ GET /routes
                 ▼
┌─────────────────────────────────────┐
│ BACKEND (FastAPI)                   │
│ app/routers/routes.py               │
│ app/routers/trips.py                │
│                                     │
│ - Calculates optimal routes         │
│ - Uses Dijkstra algorithm           │
│ - Considers live bus data           │
└────────────────┬────────────────────┘
                 │
                 │ (Optional: sync state back)
                 │
                 ▼
┌─────────────────────────────────────┐
│ MINI_WORLD                          │
│ (Can display trip on game)          │
└─────────────────────────────────────┘
```

---

## 5. API Contract Specification

### All requests use same base URL
```
BACKEND_URL = 'http://127.0.0.1:8000'
```

### Simulation Endpoints (Core)

#### POST /simulation/bus-update
**Sent by**: mini_world  
**Frequency**: Every 3 seconds  
**Payload**:
```json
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

#### GET /simulation/state
**Used by**: Both apps (for sync)  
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
      "position": {"x": 450, "y": 300},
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

#### POST /simulation/reset
**Used by**: Testing/Evaluation  
**Response**:
```json
{
  "status": "reset",
  "message": "Simulation has been reset to initial state",
  "timestamp": "2026-01-22T10:30:45.123456"
}
```

#### POST /simulation/step
**Used by**: Manual stepping/Evaluation  
**Response**:
```json
{
  "status": "stepped",
  "timestamp": "2026-01-22T10:30:46.123456",
  "buses_count": 5,
  "state": [...]
}
```

---

## 6. CORS Configuration

**File**: `backend/app/main.py`

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",    # makkal_perunthu_app (default Vite port)
        "http://localhost:5174",    # mini_world (next Vite port)
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:8000",    # Backend itself
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Why two Vite ports?**
- Each Vite dev server runs on its own port
- Prevents port conflicts
- Both need CORS access to backend

---

## 7. Error Handling

### Unified Error Handling in BackendService

```typescript
export class BackendService {
  async getNearbyBuses(stopId: number) {
    try {
      const response = await fetch(
        `${BACKEND_URL}/simulation/buses/at-stop/${stopId}`
      );
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching nearby buses:', error);
      return []; // Graceful fallback
    }
  }
}
```

**Both apps get same error behavior** - no inconsistency

---

## 8. Type Safety

### Shared Types (Optional)

Create `shared/types/index.ts` for shared TypeScript interfaces:

```typescript
// shared/types/index.ts
export interface Bus {
  bus_id: string;
  bus_name: string;
  occupancy: number;
  capacity: number;
  current_stop: number;
  position: { x: number; y: number };
  is_moving: boolean;
  timestamp: string;
}

export interface SimulationState {
  timestamp: string;
  buses: Bus[];
  stats: {
    total_buses: number;
    active_buses: number;
    total_passengers: number;
  };
}
```

Then both apps can import:
```typescript
import type { Bus, SimulationState } from '../shared/types';
```

---

## 9. Development Best Practices

### ✅ DO

1. **Always use BackendService for API calls**
   ```typescript
   import { backendService } from './services/BackendService';
   ```

2. **Check shared service before duplicating code**
   ```typescript
   // Good - uses shared service
   const buses = await backendService.getNearbyBuses(stopId);
   ```

3. **Log what you're doing**
   ```typescript
   console.log('✅ Started sending bus data to backend');
   console.error('❌ Error fetching buses:', error);
   ```

4. **Test both apps together**
   - Run backend
   - Run both frontend apps
   - Verify data flows end-to-end

### ❌ DON'T

1. **Don't make direct fetch calls**
   ```typescript
   // Bad - bypasses service layer
   fetch('http://127.0.0.1:8000/buses').then(...)
   ```

2. **Don't duplicate BackendService logic**
   ```typescript
   // Bad - creates API drift
   export class MyCustomBackendService {
     getNearbyBuses() { /* different implementation */ }
   }
   ```

3. **Don't hardcode URLs in components**
   ```typescript
   // Bad - makes it hard to change base URL
   const response = await fetch('http://127.0.0.1:8000/buses');
   ```

4. **Don't forget CORS headers**
   ```typescript
   // Good - CORS handled by shared service
   backendService.getNearbyBuses(5);
   ```

---

## 10. Verification Checklist

Before marking as complete:

- [ ] Backend running on `http://127.0.0.1:8000`
- [ ] Main app running on `http://localhost:5173`
- [ ] Game running on `http://localhost:5174`
- [ ] CORS errors do not appear in browser console
- [ ] Both apps import from `shared/services/backendService.ts`
- [ ] No other BackendService files except re-exports
- [ ] Simulation data flows game → backend → main app
- [ ] API responses consistent across apps
- [ ] Error handling works uniformly
- [ ] Judge can clearly see single backend serving two clients

---

## 11. Explaining to Judges

**Key talking points**:

1. **Architecture**
   - "We have a single FastAPI backend serving both applications"
   - "This eliminates API drift and ensures consistency"

2. **Service Layer**
   - "Both apps import from a unified BackendService"
   - "One change to the service benefits all clients"

3. **Data Flow**
   - "The game sends simulation data to the backend"
   - "The main app queries that same backend for real-time updates"
   - "They're not separate - they're integrated"

4. **Production-Ready**
   - "This architecture scales to multiple clients"
   - "Easy to add mobile app, web admin panel, analytics dashboard"
   - "All would use the same backend and service layer"

---

## 12. Troubleshooting Integration

### Issue: CORS error in browser
**Solution**: Check backend CORS config includes your frontend URL

### Issue: Undefined backendService
**Solution**: Verify import path is correct (check all three locations if in mini_world)

### Issue: API endpoint 404
**Solution**: Check backend router is included in main.py and endpoint path matches

### Issue: Different behavior between apps
**Solution**: Both apps should use same backendService - if different, something is importing a local copy

### Issue: Bus data not updating
**Solution**: 
- Check `/simulation/bus-update` POST request in Network tab
- Verify payload matches API spec
- Check backend console for errors

---

## Summary

By consolidating to a **single backend service**, we achieve:

✅ **Consistency** - Both apps call the same methods  
✅ **Maintainability** - One place to fix bugs  
✅ **Scalability** - Easy to add more clients  
✅ **Professionalism** - Production-grade architecture  
✅ **Clarity** - Judges see integrated system, not separate demos  

This is the correct way to structure a multi-client application.

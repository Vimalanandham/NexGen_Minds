# MAKKAL_PERUNTHU - Smart Public Transport System

## Overview

**MAKKAL_PERUNTHU** is a comprehensive smart public transport solution combining a citizen-facing mobile app with a game-based simulation environment. Both applications share a unified backend API, creating a cohesive transport management system.

### Key Architecture Principle
**Single Backend, Two Clients** - This ensures data consistency, eliminates API drift, and demonstrates a production-ready architecture to evaluators.

---

## Project Structure

```
MAKKAL_PERUNTHU/
├── backend/                    # Single FastAPI backend (REAL + SIMULATION)
│   ├── app/
│   │   ├── routers/
│   │   │   ├── buses.py        # Bus CRUD, occupancy, live tracking
│   │   │   ├── routes.py       # Route definitions & stops
│   │   │   ├── simulation.py   # Simulation engine (shared by both apps)
│   │   │   ├── trips.py        # Trip/itinerary planning
│   │   │   └── auth.py         # Authentication
│   │   ├── models.py           # SQLAlchemy models
│   │   ├── schemas.py          # Pydantic schemas
│   │   ├── database.py         # DB configuration
│   │   ├── deps.py             # Dependency injection
│   │   └── main.py             # FastAPI app + CORS config
│   ├── data/                   # Runtime data and database files
│   ├── requirements.txt        # Python dependencies
│   ├── .env                    # Environment variables
│   └── README.md               # Backend documentation
│
├── apps/
│   ├── makkal_perunthu_app/    # Main Transport Application (Citizen/Admin)
│   │   ├── src/
│   │   │   ├── components/     # React components
│   │   │   ├── pages/          # Page components
│   │   │   ├── services/
│   │   │   │   ├── BackendService.ts       # Re-exports shared service
│   │   │   │   ├── BusService.ts
│   │   │   │   ├── RealtimeBusService.ts
│   │   │   │   └── SimulationService.ts
│   │   │   ├── ai/             # Route optimization, evaluation
│   │   │   ├── data/           # Bus routes & stop data
│   │   │   ├── constants/      # App constants
│   │   │   ├── hooks/          # React hooks
│   │   │   ├── lib/            # Utility functions
│   │   │   └── App.tsx         # Root component
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tsconfig.json
│   │   └── README.md
│   │
│   └── mini_world/             # Simulation & Game Client
│       ├── src/
│       │   ├── game/
│       │   │   ├── components/
│       │   │   ├── services/
│       │   │   │   ├── BackendService.ts   # Re-exports shared service
│       │   │   │   ├── GameBackendService.ts
│       │   │   │   ├── constants.ts
│       │   │   │   ├── types.ts
│       │   │   │   └── utils.ts
│       │   │   ├── hooks/
│       │   │   ├── types.ts
│       │   │   └── TransportGame.tsx
│       │   ├── pages/
│       │   ├── components/
│       │   ├── services/
│       │   └── App.tsx
│       ├── package.json
│       ├── vite.config.ts
│       ├── tsconfig.json
│       └── README.md
│
├── shared/
│   └── services/
│       └── backendService.ts   # UNIFIED BACKEND SERVICE (Single Source of Truth)
│
├── docs/                       # Project documentation
│   ├── API_DOCUMENTATION.md
│   ├── INTEGRATION.md
│   ├── QUICK_START.md
│   ├── START_HERE.md
│   └── SYSTEM_ARCHITECTURE.md
├── tests/                      # Test scripts and fixtures
│   ├── test_backend.py
│   ├── test_saved_models.py
│   └── fixtures/
└── README.md                   # This file

```

---

## Technology Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: SQLAlchemy + SQLite
- **API Style**: RESTful JSON
- **Authentication**: JWT (optional)

### Frontend - Main App (makkal_perunthu_app)
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: TailwindCSS
- **Map Library**: Mapbox GL
- **State**: React hooks + Context API
- **Port**: http://localhost:5173

### Frontend - Simulation (mini_world)
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Components**: shadcn/ui + Radix UI
- **Styling**: TailwindCSS
- **Game Canvas**: Custom Canvas-based rendering
- **Port**: http://localhost:5174

---

## Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+ & npm/bun
- Git

### Backend Setup

```powershell
cd backend

# Create a virtual environment
python -m venv .venv

# Activate it in PowerShell
.\.venv\Scripts\Activate.ps1

# If PowerShell blocks script execution, run this once:
# Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend will be available at: **http://127.0.0.1:8000**

Health check:

```powershell
curl http://127.0.0.1:8000/health
```

### Main App Setup (makkal_perunthu_app)

```powershell
cd ..\apps\makkal_perunthu_app

# Install dependencies
npm install

# Run development server
npm run dev
```

App will be available at: **http://localhost:5173**

### Simulation App Setup (mini_world)

```powershell
cd ..\apps\mini_world

# Install dependencies
npm install

# Run development server
npm run dev
```

Game will be available at: **http://localhost:5174**

---

## Unified Backend Service

### Architecture Advantage
Both frontend apps import from a **single `backendService.ts`** (in `/shared/services/`):

**makkal_perunthu_app/src/services/BackendService.ts**
```typescript
export { BackendService, backendService } from '../../shared/services/backendService';
```

**mini_world/src/services/BackendService.ts**
```typescript
export { BackendService, backendService } from '../../shared/services/backendService';
```

**mini_world/src/game/services/BackendService.ts**
```typescript
export { BackendService, backendService } from '../../../shared/services/backendService';
```

### Benefits
✅ **No API Drift** - Single source of truth  
✅ **Easy Maintenance** - Update once, both apps get fixes  
✅ **Consistency** - Guaranteed same behavior across apps  
✅ **Production Ready** - Demonstrates professional architecture  

---

## API Endpoints

### Simulation Endpoints (Shared)
All endpoints are prefixed with `/simulation`

| Method | Endpoint | Description | Used By |
|--------|----------|-------------|---------|
| POST | `/simulation/bus-update` | Send/update bus data | mini_world |
| GET | `/simulation/buses/live` | Get all live buses | Both apps |
| GET | `/simulation/buses/at-stop/{stop_id}` | Get buses at stop | Both apps |
| GET | `/simulation/state` | Get complete state | mini_world sync |
| POST | `/simulation/reset` | Reset simulation | Testing |
| POST | `/simulation/step` | Step simulation | Testing |
| GET | `/simulation/stats` | Get statistics | Monitoring |
| DELETE | `/simulation/buses/clear` | Clear all data | Testing |

### Bus Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/buses` | List all buses |
| GET | `/buses/{bus_id}` | Get bus details |
| POST | `/buses` | Create bus |
| PUT | `/buses/{bus_id}` | Update bus |
| GET | `/buses/sort` | Sort buses by criteria |
| GET | `/buses/ai-rank` | Get AI-ranked buses |

### Route Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/routes` | List all routes |
| GET | `/routes/{route_id}` | Get route details |
| POST | `/routes` | Create route |
| PUT | `/routes/{route_id}` | Update route |

### Trip Planning
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/trips` | Plan trip (query: origin, destination) |
| POST | `/trips` | Book trip |

---

## CORS Configuration

The backend is configured to accept requests from:
- **makkal_perunthu_app**: `http://localhost:5173`
- **mini_world**: `http://localhost:5174`
- **Backend**: `http://localhost:8000` (for internal testing)

```python
# backend/app/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## Data Flow

### Simulation Workflow (mini_world → backend → makkal_perunthu_app)

```
┌─────────────┐
│  MINI_WORLD │
│  (Game UI)  │
└──────┬──────┘
       │
       │ POST /simulation/bus-update
       │ (Bus positions, occupancy, route)
       │
       ▼
┌──────────────────────┐
│  BACKEND (FastAPI)   │
│ - Updates bus_data   │
│ - Validates data     │
│ - Stores state       │
└──────┬───────────────┘
       │
       │ GET /simulation/state
       │ GET /simulation/buses/live
       │
       ▼
┌──────────────────────┐
│ MAKKAL_PERUNTHU_APP  │
│ - Shows live buses   │
│ - Trip planning      │
│ - Real-time updates  │
└──────────────────────┘
```

### Key Points
1. **mini_world sends bus data** every 3 seconds to `/simulation/bus-update`
2. **Backend stores state** in memory (with optional DB persistence)
3. **makkal_perunthu_app queries state** via `/simulation/buses/live` or `/simulation/state`
4. **Both apps use identical BackendService** for consistency

---

## Development Workflow

### Running Everything Together

**Terminal 1 - Backend**
```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 - Main App**
```bash
cd apps/makkal_perunthu_app
npm run dev
```

**Terminal 3 - Simulation**
```bash
cd apps/mini_world
npm run dev
```

Then open:
- Main App: http://localhost:5173
- Game: http://localhost:5174

---

## Evaluation Checklist

✅ **Single Unified Backend** - No API drift, all logic centralized  
✅ **Shared Service Layer** - Both apps use same BackendService  
✅ **Real + Simulation Combined** - Game data flows to main app  
✅ **Production Architecture** - Proper CORS, error handling, state management  
✅ **Clear Integration** - Judge can see how apps communicate  
✅ **Scalable Design** - Easy to add more clients/services  

---

## Troubleshooting

### CORS Errors
- Ensure backend CORS config includes your frontend URLs
- Check ports match (5173, 5174, 8000)

### Bus Data Not Updating
- Check network tab in browser DevTools
- Verify `/simulation/bus-update` POST requests are succeeding
- Check backend console for errors

### Simulation State Mismatch
- Clear browser cache and refresh
- Hit `/simulation/reset` endpoint
- Check timestamps in `/simulation/state`

---

## Production Deployment

### Backend
- Use production ASGI server (Gunicorn + Uvicorn)
- Switch to PostgreSQL for reliability
- Enable JWT authentication
- Set proper CORS origins
- Use environment variables for config

### Frontend
- Build apps: `npm run build`
- Deploy to CDN or static hosting
- Use environment variables for API URL
- Enable code splitting and minification

---

## Documentation

- [Backend API Documentation](./docs/API_DOCUMENTATION.md)
- [Integration Guide](./docs/INTEGRATION.md)
- [Backend README](./backend/README.md)
- [Main App README](./apps/makkal_perunthu_app/README.md)
- [Game/Simulation README](./apps/mini_world/README.md)

---

## Support

For issues or questions:
1. Check the logs in both backend and frontend terminals
2. Review API endpoints in `/simulation` for data format
3. Verify CORS configuration
4. Check network requests in browser DevTools

---

## License

[Your License Here]

---

**Last Updated**: January 22, 2026  
**Architecture**: Unified Monorepo - Single Backend, Two Clients

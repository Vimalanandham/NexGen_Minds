import { Position, BusStop, Bus, Person, Car, Bike, TrafficLight, Direction } from './types';
import { GRID_WIDTH, GRID_HEIGHT, CELL_SIZE, BUS_ROUTES, BUS_COLORS, CAR_COLORS, BIKE_COLORS } from './constants';

// Get grid position (1-35) from x,y coordinates
export function getGridPosition(x: number, y: number): number {
  const col = Math.floor(x / CELL_SIZE);
  const row = Math.floor(y / CELL_SIZE);
  return row * GRID_WIDTH + col + 1;
}

// Get x,y coordinates from grid position (1-35)
export function getCoordinatesFromPosition(pos: number): Position {
  const index = pos - 1;
  const col = index % GRID_WIDTH;
  const row = Math.floor(index / GRID_WIDTH);
  return {
    x: col * CELL_SIZE + CELL_SIZE / 2,
    y: row * CELL_SIZE + CELL_SIZE / 2
  };
}

// Check if position is on a road (intersections and paths between them)
export function isOnRoad(x: number, y: number): boolean {
  const cellX = x % CELL_SIZE;
  const cellY = y % CELL_SIZE;
  const roadBuffer = 35;
  
  // Check if on horizontal or vertical road through cell center
  const onHorizontalRoad = cellY > CELL_SIZE / 2 - roadBuffer && cellY < CELL_SIZE / 2 + roadBuffer;
  const onVerticalRoad = cellX > CELL_SIZE / 2 - roadBuffer && cellX < CELL_SIZE / 2 + roadBuffer;
  
  return onHorizontalRoad || onVerticalRoad;
}

// Initialize bus stops (all 35 positions are bus stops in this simplified version)
export function initializeBusStops(): BusStop[] {
  const stops: BusStop[] = [];
  for (let i = 1; i <= 35; i++) {
    const coords = getCoordinatesFromPosition(i);
    stops.push({
      id: i,
      position: coords,
      waitingPassengers: Math.floor(Math.random() * 5)
    });
  }
  return stops;
}

// Initialize buses with their routes
export function initializeBuses(): Bus[] {
  return BUS_ROUTES.map((route, index) => {
    const startPos = getCoordinatesFromPosition(route.route[0].stopId);
    return {
      id: `bus-${index}`,
      name: route.name,
      capacity: route.capacity,
      currentOccupancy: 0,
      route: route.route,
      currentRouteIndex: 0,
      position: { ...startPos },
      targetPosition: { ...startPos },
      direction: 'right' as Direction,
      isMoving: false,
      color: BUS_COLORS[index % BUS_COLORS.length]
    };
  });
}

// Initialize NPCs
export function initializeNPCs(count: number): Person[] {
  const npcs: Person[] = [];
  for (let i = 0; i < count; i++) {
    const startStop = Math.floor(Math.random() * 35) + 1;
    const coords = getCoordinatesFromPosition(startStop);
    // Add slight random offset so NPCs don't stack
    const offset = {
      x: (Math.random() - 0.5) * 30,
      y: (Math.random() - 0.5) * 30
    };
    npcs.push({
      id: `npc-${i}`,
      position: { x: coords.x + offset.x, y: coords.y + offset.y },
      targetPosition: { x: coords.x + offset.x, y: coords.y + offset.y },
      isOnBus: false,
      currentBusId: null,
      destinationStopId: null,
      direction: ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)] as Direction,
      isMoving: false,
      type: 'npc'
    });
  }
  return npcs;
}

// Initialize cars
export function initializeCars(count: number): Car[] {
  const cars: Car[] = [];
  for (let i = 0; i < count; i++) {
    const startStop = Math.floor(Math.random() * 35) + 1;
    const coords = getCoordinatesFromPosition(startStop);
    cars.push({
      id: `car-${i}`,
      position: { ...coords },
      targetPosition: { ...coords },
      direction: ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)] as Direction,
      isMoving: false,
      color: CAR_COLORS[i % CAR_COLORS.length]
    });
  }
  return cars;
}

// Initialize bikes
export function initializeBikes(count: number): Bike[] {
  const bikes: Bike[] = [];
  for (let i = 0; i < count; i++) {
    const startStop = Math.floor(Math.random() * 35) + 1;
    const coords = getCoordinatesFromPosition(startStop);
    bikes.push({
      id: `bike-${i}`,
      position: { ...coords },
      targetPosition: { ...coords },
      direction: ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)] as Direction,
      isMoving: false,
      color: BIKE_COLORS[i % BIKE_COLORS.length]
    });
  }
  return bikes;
}

// Initialize traffic lights at intersections
export function initializeTrafficLights(): TrafficLight[] {
  const lights: TrafficLight[] = [];
  // Place traffic lights at strategic intersections
  const lightPositions = [2, 4, 6, 9, 11, 13, 16, 18, 20, 23, 25, 27, 30, 32, 34];
  
  lightPositions.forEach((pos, index) => {
    const coords = getCoordinatesFromPosition(pos);
    lights.push({
      id: `light-${index}`,
      position: coords,
      state: index % 2 === 0 ? 'green' : 'red',
      timer: Math.random() * 10000
    });
  });
  
  return lights;
}

// Initialize player
export function initializePlayer(): Person {
  const startPos = getCoordinatesFromPosition(1);
  return {
    id: 'player',
    position: { ...startPos },
    targetPosition: { ...startPos },
    isOnBus: false,
    currentBusId: null,
    destinationStopId: null,
    direction: 'right',
    isMoving: false,
    type: 'player'
  };
}

// Calculate distance between two positions
export function distance(a: Position, b: Position): number {
  return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
}

// Get direction from one position to another
export function getDirection(from: Position, to: Position): Direction {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left';
  } else {
    return dy > 0 ? 'down' : 'up';
  }
}

// Find nearest bus stop to a position
export function findNearestBusStop(position: Position, busStops: BusStop[]): BusStop {
  let nearest = busStops[0];
  let minDist = distance(position, nearest.position);
  
  for (const stop of busStops) {
    const dist = distance(position, stop.position);
    if (dist < minDist) {
      minDist = dist;
      nearest = stop;
    }
  }
  
  return nearest;
}

// Get random adjacent grid position for movement
export function getRandomAdjacentPosition(currentPos: number): number {
  const col = (currentPos - 1) % GRID_WIDTH;
  const row = Math.floor((currentPos - 1) / GRID_WIDTH);
  
  const moves: number[] = [];
  
  if (col > 0) moves.push(currentPos - 1); // left
  if (col < GRID_WIDTH - 1) moves.push(currentPos + 1); // right
  if (row > 0) moves.push(currentPos - GRID_WIDTH); // up
  if (row < GRID_HEIGHT - 1) moves.push(currentPos + GRID_WIDTH); // down
  
  return moves[Math.floor(Math.random() * moves.length)];
}
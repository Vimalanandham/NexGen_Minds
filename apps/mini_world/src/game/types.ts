export interface Position {
  x: number;
  y: number;
}

export interface BusStop {
  id: number;
  position: Position;
  waitingPassengers: number;
}

export interface BusRouteStop {
  stopId: number;
  expectedOccupancy: number;
}

export interface Bus {
  id: string;
  name: string;
  capacity: number;
  currentOccupancy: number;
  route: BusRouteStop[];
  currentRouteIndex: number;
  position: Position;
  targetPosition: Position;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  color: string;
}

export interface Person {
  id: string;
  position: Position;
  targetPosition: Position;
  isOnBus: boolean;
  currentBusId: string | null;
  destinationStopId: number | null;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  type: 'npc' | 'player';
}

export interface Car {
  id: string;
  position: Position;
  targetPosition: Position;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  color: string;
}

export interface Bike {
  id: string;
  position: Position;
  targetPosition: Position;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  color: string;
}

export interface TrafficLight {
  id: string;
  position: Position;
  state: 'red' | 'green' | 'yellow';
  timer: number;
}

export interface GameState {
  player: Person;
  buses: Bus[];
  busStops: BusStop[];
  npcs: Person[];
  cars: Car[];
  bikes: Bike[];
  trafficLights: TrafficLight[];
  gridSize: { width: number; height: number };
  cellSize: number;
  isPaused: boolean;
}

export type Direction = 'up' | 'down' | 'left' | 'right';
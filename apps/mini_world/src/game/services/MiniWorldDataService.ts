/**
 * MiniWorld Data Service
 * Exports complete game state for external consumption
 * This is the single source of truth for all bus and transport data
 */

import { GameState, Bus, BusStop, Person, Car, Bike, TrafficLight } from '../types';

export interface MiniWorldGameExport {
  timestamp: string;
  gameState: {
    buses: MiniWorldBusExport[];
    busStops: MiniWorldBusStopExport[];
    npcs: MiniWorldPersonExport[];
    cars: MiniWorldCarExport[];
    bikes: MiniWorldBikeExport[];
    trafficLights: MiniWorldTrafficLightExport[];
    player: MiniWorldPersonExport;
    gridSize: { width: number; height: number };
    cellSize: number;
    isPaused: boolean;
  };
  stats: {
    totalBuses: number;
    movingBuses: number;
    totalPassengers: number;
    totalCapacity: number;
    averageOccupancy: number;
  };
}

export interface MiniWorldBusExport {
  id: string;
  name: string;
  capacity: number;
  currentOccupancy: number;
  route: Array<{
    stopId: number;
    expectedOccupancy: number;
  }>;
  currentRouteIndex: number;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number };
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  color: string;
  occupancyPercent: number;
}

export interface MiniWorldBusStopExport {
  id: number;
  position: { x: number; y: number };
  waitingPassengers: number;
}

export interface MiniWorldPersonExport {
  id: string;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number };
  isOnBus: boolean;
  currentBusId: string | null;
  destinationStopId: number | null;
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  type: 'npc' | 'player';
}

export interface MiniWorldCarExport {
  id: string;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number };
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  color: string;
}

export interface MiniWorldBikeExport {
  id: string;
  position: { x: number; y: number };
  targetPosition: { x: number; y: number };
  direction: 'up' | 'down' | 'left' | 'right';
  isMoving: boolean;
  color: string;
}

export interface MiniWorldTrafficLightExport {
  id: string;
  position: { x: number; y: number };
  state: 'red' | 'green' | 'yellow';
  timer: number;
}

/**
 * Export complete game state for consumption by other services
 */
export function exportGameState(gameState: GameState): MiniWorldGameExport {
  // Calculate stats
  const totalPassengers = gameState.buses.reduce((sum, bus) => sum + bus.currentOccupancy, 0);
  const totalCapacity = gameState.buses.reduce((sum, bus) => sum + bus.capacity, 0);
  const averageOccupancy = totalCapacity > 0 ? (totalPassengers / totalCapacity) * 100 : 0;

  return {
    timestamp: new Date().toISOString(),
    gameState: {
      buses: gameState.buses.map(exportBus),
      busStops: gameState.busStops.map(exportBusStop),
      npcs: gameState.npcs.map(exportPerson),
      cars: gameState.cars.map(exportCar),
      bikes: gameState.bikes.map(exportBike),
      trafficLights: gameState.trafficLights.map(exportTrafficLight),
      player: exportPerson(gameState.player),
      gridSize: gameState.gridSize,
      cellSize: gameState.cellSize,
      isPaused: gameState.isPaused,
    },
    stats: {
      totalBuses: gameState.buses.length,
      movingBuses: gameState.buses.filter(b => b.isMoving).length,
      totalPassengers,
      totalCapacity,
      averageOccupancy,
    },
  };
}

/**
 * Export a single bus with occupancy percentage
 */
function exportBus(bus: Bus): MiniWorldBusExport {
  const occupancyPercent = bus.capacity > 0 ? (bus.currentOccupancy / bus.capacity) * 100 : 0;

  return {
    id: bus.id,
    name: bus.name,
    capacity: bus.capacity,
    currentOccupancy: bus.currentOccupancy,
    route: bus.route,
    currentRouteIndex: bus.currentRouteIndex,
    position: { ...bus.position },
    targetPosition: { ...bus.targetPosition },
    direction: bus.direction,
    isMoving: bus.isMoving,
    color: bus.color,
    occupancyPercent,
  };
}

function exportBusStop(stop: BusStop): MiniWorldBusStopExport {
  return {
    id: stop.id,
    position: { ...stop.position },
    waitingPassengers: stop.waitingPassengers,
  };
}

function exportPerson(person: Person): MiniWorldPersonExport {
  return {
    id: person.id,
    position: { ...person.position },
    targetPosition: { ...person.targetPosition },
    isOnBus: person.isOnBus,
    currentBusId: person.currentBusId,
    destinationStopId: person.destinationStopId,
    direction: person.direction,
    isMoving: person.isMoving,
    type: person.type,
  };
}

function exportCar(car: Car): MiniWorldCarExport {
  return {
    id: car.id,
    position: { ...car.position },
    targetPosition: { ...car.targetPosition },
    direction: car.direction,
    isMoving: car.isMoving,
    color: car.color,
  };
}

function exportBike(bike: Bike): MiniWorldBikeExport {
  return {
    id: bike.id,
    position: { ...bike.position },
    targetPosition: { ...bike.targetPosition },
    direction: bike.direction,
    isMoving: bike.isMoving,
    color: bike.color,
  };
}

function exportTrafficLight(light: TrafficLight): MiniWorldTrafficLightExport {
  return {
    id: light.id,
    position: { ...light.position },
    state: light.state,
    timer: light.timer,
  };
}

/**
 * Get only bus data from game state
 */
export function exportBusesOnly(gameState: GameState): MiniWorldBusExport[] {
  return gameState.buses.map(exportBus);
}

/**
 * Get only bus stops with their waiting passengers
 */
export function exportBusStopsOnly(gameState: GameState): MiniWorldBusStopExport[] {
  return gameState.busStops.map(exportBusStop);
}

/**
 * Get simulation statistics
 */
export function getSimulationStats(gameState: GameState) {
  const totalPassengers = gameState.buses.reduce((sum, bus) => sum + bus.currentOccupancy, 0);
  const totalCapacity = gameState.buses.reduce((sum, bus) => sum + bus.capacity, 0);
  const averageOccupancy = totalCapacity > 0 ? (totalPassengers / totalCapacity) * 100 : 0;

  return {
    totalBuses: gameState.buses.length,
    movingBuses: gameState.buses.filter(b => b.isMoving).length,
    stoppedBuses: gameState.buses.filter(b => !b.isMoving).length,
    totalPassengers,
    totalCapacity,
    averageOccupancy: Math.round(averageOccupancy * 100) / 100,
    npcCount: gameState.npcs.length,
    carCount: gameState.cars.length,
    bikeCount: gameState.bikes.length,
  };
}

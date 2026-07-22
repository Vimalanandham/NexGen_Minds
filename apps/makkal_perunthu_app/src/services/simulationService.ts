// Frontend/src/services/simulationService.ts
/**
 * Simulation Service - Fetches live data from backend
 * This connects to mini world simulation running on backend
 */
import API from "./api";

/**
 * Get all live buses from backend (updated from mini world)
 * This is the KEY method - called repeatedly to get fresh data
 */
export const getLiveBuses = async () => {
  try {
    const res = await API.get("/simulation/buses/live");
    console.log('✅ Fetched live buses:', res.data);
    return res.data;
  } catch (error) {
    console.error("❌ Error fetching live buses:", error);
    return { count: 0, buses: [] };
  }
};

/**
 * Get complete simulation state
 * Returns all buses and statistics
 */
export const getSimulationState = async () => {
  try {
    const res = await API.get("/simulation/state");
    console.log('✅ Fetched simulation state:', res.data);
    return res.data;
  } catch (error) {
    console.error("❌ Error fetching simulation state:", error);
    return null;
  }
};

/**
 * Get buses at a specific stop
 * Used when user is at a bus stop
 */
export const getBusesAtStop = async (stopId: number) => {
  try {
    const res = await API.get(`/simulation/buses/at-stop/${stopId}`);
    console.log(`✅ Fetched buses at stop ${stopId}:`, res.data);
    return res.data;
  } catch (error) {
    console.error(`❌ Error fetching buses at stop ${stopId}:`, error);
    return { stop_id: stopId, buses_count: 0, buses: [] };
  }
};

/**
 * Get simulation statistics
 * Congestion, occupancy, etc.
 */
export const getSimulationStats = async () => {
  try {
    const res = await API.get("/simulation/stats");
    console.log('✅ Fetched simulation stats:', res.data);
    return res.data;
  } catch (error) {
    console.error("❌ Error fetching simulation stats:", error);
    return null;
  }
};

/**
 * Transform mini world bus data to match your frontend format
 */
export const transformBusData = (miniworldBus: any) => {
  return {
    id: miniworldBus.bus_id,
    bus_number: miniworldBus.bus_name,
    occupancy: Math.round((miniworldBus.occupancy / miniworldBus.capacity) * 100),
    capacity: miniworldBus.capacity,
    current_passengers: miniworldBus.occupancy,
    cost: calculateCost(miniworldBus),
    travel_time_minutes: estimateTravelTime(miniworldBus),
    color: miniworldBus.color,
    position: miniworldBus.position,
    current_stop: miniworldBus.current_stop,
    route: miniworldBus.route,
    is_moving: miniworldBus.is_moving
  };
};

/**
 * Calculate bus cost based on route
 * This is a simple estimation - adjust as needed
 */
const calculateCost = (bus: any): number => {
  if (!bus.route || bus.route.length === 0) return 25;
  
  // Base fare + per stop charge
  const baseFare = 10;
  const perStopFare = 2;
  const stops = bus.route.length;
  
  return baseFare + (stops * perStopFare);
};

/**
 * Estimate travel time based on route and bus speed
 */
const estimateTravelTime = (bus: any): number => {
  if (!bus.route || bus.route.length === 0) return 15;
  
  // Each stop takes ~3 minutes (including 6 sec wait + travel)
  const timePerStop = 3;
  const remainingStops = bus.route.length - bus.route.findIndex((s: any) => s.stop_id === bus.current_stop);
  
  return Math.max(5, remainingStops * timePerStop);
};
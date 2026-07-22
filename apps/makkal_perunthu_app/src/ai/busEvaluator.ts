import { BusRoute } from "@/data/busRoutes";
import { cityGraph } from "@/ai/cityGraph";
import { dijkstra } from "@/ai/dijkstra";

/* ---------------------------------------------
   Evaluation Result (what UI will consume)
---------------------------------------------- */
export interface EvaluatedBus {
  busId: number;
  busName: string;

  totalTime: number; // minutes
  totalCost: number; // ₹

  pickupStop: number;
  dropStop: number;

  routeTaken: number[];
  
  occupancy: number; // percentage (fixed, no randomness)
}

/* ---------------------------------------------
   Core AI Evaluation Function
---------------------------------------------- */
export function evaluateBuses(
  buses: BusRoute[],
  userStart: number,
  userDestination: number
): EvaluatedBus[] {
  const results: EvaluatedBus[] = [];

  for (const bus of buses) {
    /* -----------------------------------------
       1️⃣ Find best pickup stop on this bus
    ------------------------------------------ */
    let bestPickup: number | null = null;
    let bestPickupTime = Infinity;

    for (const stop of bus.routeStops) {
      const { distance } = dijkstra(cityGraph, userStart, stop);
      if (distance < bestPickupTime) {
        bestPickupTime = distance;
        bestPickup = stop;
      }
    }

    if (bestPickup === null) continue;

    /* -----------------------------------------
       2️⃣ Find best drop stop on this bus
    ------------------------------------------ */
    let bestDrop: number | null = null;
    let bestDropTime = Infinity;

    for (const stop of bus.routeStops) {
      const { distance } = dijkstra(cityGraph, stop, userDestination);
      if (distance < bestDropTime) {
        bestDropTime = distance;
        bestDrop = stop;
      }
    }

    if (bestDrop === null) continue;

    /* -----------------------------------------
       3️⃣ Validate order (pickup before drop)
    ------------------------------------------ */
    const pickupIndex = bus.routeStops.indexOf(bestPickup);
    const dropIndex = bus.routeStops.indexOf(bestDrop);

    if (pickupIndex === -1 || dropIndex === -1) continue;
    if (pickupIndex >= dropIndex) continue; // invalid direction

    /* -----------------------------------------
       4️⃣ Compute in-bus travel
    ------------------------------------------ */
    const stopsTravelled = dropIndex - pickupIndex;
    const inBusTime = stopsTravelled * bus.timePerStop;
    const inBusCost = stopsTravelled * bus.costPerStop;

    /* -----------------------------------------
       5️⃣ TOTAL TIME (critical requirement)
       NOTE: exactly as you specified
    ------------------------------------------ */
    const totalTime =
      bestPickupTime + inBusTime + bestDropTime;

    const totalCost = inBusCost;

    /* -----------------------------------------
       6️⃣ Get occupancy at pickup stop
       Uses actual occupancy data from occupancyByStop
    ------------------------------------------ */
    const occupancy = bus.occupancyByStop[bestPickup] || 0;

    /* -----------------------------------------
       7️⃣ Store evaluated result
    ------------------------------------------ */
    results.push({
      busId: bus.id,
      busName: bus.name,

      totalTime,
      totalCost,

      pickupStop: bestPickup,
      dropStop: bestDrop,

      routeTaken: bus.routeStops.slice(
        pickupIndex,
        dropIndex + 1
      ),
      
      occupancy, // Fixed occupancy, no randomness
    });
  }

  return results;
}
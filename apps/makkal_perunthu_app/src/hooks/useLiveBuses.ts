// src/hooks/useLiveBuses.ts
/**
 * React Hook for Real-Time Bus Data
 * Automatically syncs with backend and updates component whenever data changes
 * This is the core of making the app dynamic
 */

import { useEffect, useState } from 'react';
import { realtimeBusService, LiveBusData } from '../services/RealtimeBusService';

export const useLiveBuses = (enabled: boolean = true) => {
  const [buses, setBuses] = useState<LiveBusData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  useEffect(() => {
    if (!enabled) return;

    setIsLoading(true);
    console.log('🎣 useLiveBuses hook mounted - starting real-time sync');

    // Subscribe to real-time bus updates
    const unsubscribe = realtimeBusService.subscribe((liveBuses: LiveBusData[]) => {
      console.log(`📊 useLiveBuses received ${liveBuses.length} buses`);
      setBuses(liveBuses);
      setLastUpdate(Date.now());
      setIsLoading(false);
      setError(null);
    });

    // Start polling if not already running
    realtimeBusService.startPolling(2000);

    return () => {
      console.log('🎣 useLiveBuses hook unmounted - cleanup');
      unsubscribe();
    };
  }, [enabled]);

  return {
    buses,
    isLoading,
    error,
    lastUpdate,
    getBusById: (busId: string) => buses.find(b => b.bus_id.toString() === busId),
    getBusByName: (busName: string) => buses.find(b => b.bus_name === busName),
    getBusesAtStop: (stopId: number) => buses.filter(b => 
      b.route.some(stop => stop.stop_id === stopId)
    ),
    getTotalOccupancy: () => buses.reduce((sum, b) => sum + b.occupancy, 0),
    getTotalCapacity: () => buses.reduce((sum, b) => sum + b.capacity, 0),
    getAverageOccupancy: () => {
      const total = buses.reduce((sum, b) => sum + b.occupancy, 0);
      const capacity = buses.reduce((sum, b) => sum + b.capacity, 0);
      return capacity > 0 ? (total / capacity) * 100 : 0;
    },
  };
};

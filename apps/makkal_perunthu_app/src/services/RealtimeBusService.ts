// src/services/RealtimeBusService.ts
/**
 * Real-time Bus Data Service
 * Continuously syncs with MiniWorld API to get live data
 * This makes the app dynamic - changes in mini world reflect in real-time
 * PRIMARY SOURCE: MiniWorld API (via backend relay)
 */

import { miniWorldClient, MiniWorldBus } from './miniWorldClient';

export interface LiveBusData {
  bus_id: string;
  bus_name: string;
  occupancy: number;
  capacity: number;
  speed?: number;
  current_stop: number;
  position: {
    x: number;
    y: number;
  };
  color: string;
  direction: 'up' | 'down' | 'left' | 'right';
  is_moving: boolean;
  timestamp: string;
  route: Array<{
    stop_id: number;
    expected_occupancy: number;
  }>;
  driver?: string;
  conductor?: string;
  phone?: string;
}

class RealtimeBusService {
  private BACKEND_URL = 'http://127.0.0.1:8000';
  private pollingInterval: number | null = null;
  private listeners: Set<(buses: LiveBusData[]) => void> = new Set();
  private cachedBuses: LiveBusData[] = [];
  private lastUpdate: number = 0;
  private isRunning: boolean = false;

  // Driver/Conductor data
  private busCrewData: Record<string, { driver: string; conductor: string; phone: string }> = {
    'TN-40': { driver: 'Rajesh Kumar', conductor: 'Suresh M', phone: '+91 98765 43210' },
    'TN-41': { driver: 'Venkat S', conductor: 'Ravi P', phone: '+91 98765 43211' },
    'TN-42': { driver: 'Kumar R', conductor: 'Mohan K', phone: '+91 98765 43212' },
    'TN-43': { driver: 'Arun M', conductor: 'Dinesh T', phone: '+91 98765 43213' },
    'TN-44': { driver: 'Prakash V', conductor: 'Senthil A', phone: '+91 98765 43214' },
    'TN-45': { driver: 'Ganesh B', conductor: 'Karthik L', phone: '+91 98765 43215' },
    'TN-46': { driver: 'Vijay N', conductor: 'Anand S', phone: '+91 98765 43216' },
    'TN-47': { driver: 'Manoj K', conductor: 'Prasad R', phone: '+91 98765 43217' },
  };

  /**
   * Start polling for real-time bus data
   * This ensures the app always has the latest data from mini world
   */
  startPolling(intervalMs: number = 2000) {
    if (this.isRunning) {
      console.warn('⚠️ Polling already running');
      return;
    }

    this.isRunning = true;
    console.log('✅ Starting real-time bus polling (every ' + intervalMs + 'ms)');
    (window as any).realtimeBusServiceStatus = {
      isRunning: true,
      startTime: new Date(),
      intervalMs: intervalMs,
      pollingAttempts: 0,
      lastSuccessfulFetch: null,
      busCount: 0,
    };
    
    // Fetch immediately
    this.fetchAllBuses();
    
    // Then fetch at regular intervals
    this.pollingInterval = window.setInterval(() => {
      (window as any).realtimeBusServiceStatus.pollingAttempts++;
      this.fetchAllBuses();
    }, intervalMs);
  }

  /**
   * Stop polling for bus data
   */
  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      this.isRunning = false;
      console.log('⏹️ Stopped real-time bus polling');
    }
  }

  /**
   * Subscribe to bus data updates
   * Every time new data arrives, the callback is called
   * This is how the UI stays in sync with mini world
   */
  subscribe(callback: (buses: LiveBusData[]) => void) {
    this.listeners.add(callback);
    
    // Send cached data immediately if available
    if (this.cachedBuses.length > 0) {
      callback(this.cachedBuses);
    }

    // Return unsubscribe function
    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Fetch all live buses from MiniWorld API
   * This is called repeatedly by the polling interval
   * PRIMARY SOURCE: MiniWorld Client
   */
  private async fetchAllBuses() {
    try {
      console.log('📡 RealtimeBusService.fetchAllBuses() starting...');
      
      // First try to get from MiniWorld API directly
      const miniWorldBuses = await miniWorldClient.getBuses();
      console.log('📦 Got from miniWorldClient:', miniWorldBuses.length, 'buses');
      
      if (miniWorldBuses && miniWorldBuses.length > 0) {
        console.log('✅ Converting', miniWorldBuses.length, 'buses to live data');
        const liveData = this.convertMiniWorldBusesToLiveData(miniWorldBuses);
        this.cachedBuses = liveData;
        this.lastUpdate = Date.now();
        console.log('🔔 Notifying', this.listeners.size, 'listeners with', liveData.length, 'buses');
        this.listeners.forEach(callback => callback(liveData));
        console.log(`✅ Fetched ${liveData.length} live buses from MiniWorld API`);
        (window as any).realtimeBusServiceStatus.lastSuccessfulFetch = new Date();
        (window as any).realtimeBusServiceStatus.busCount = liveData.length;
        return;
      }

      // Fallback to backend if MiniWorld API returns no data
      console.log('ℹ️  MiniWorld API returned no buses, trying backend fallback...');
      const response = await fetch(`${this.BACKEND_URL}/simulation/buses/live`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const buses: LiveBusData[] = data.buses || [];
      
      console.log(`✅ Fetched ${buses.length} live buses from backend fallback`);
      
      // Enrich buses with crew data
      const enrichedBuses = buses.map((bus: any) => ({
        ...bus,
        driver: this.busCrewData[bus.bus_name]?.driver || 'Unknown',
        conductor: this.busCrewData[bus.bus_name]?.conductor || 'Unknown',
        phone: this.busCrewData[bus.bus_name]?.phone || 'N/A',
      }));

      // Update cache
      this.cachedBuses = enrichedBuses;
      this.lastUpdate = Date.now();

      // Notify all subscribers of the update
      this.listeners.forEach(callback => callback(enrichedBuses));

    } catch (error) {
      console.error('❌ Error fetching live bus data:', error);
      if (this.cachedBuses.length === 0) {
        console.error('   No data available. Ensure:');
        console.error('   - MiniWorld is running');
        console.error('   - Backend is running on port 8000');
      }
    }
  }

  /**
   * Convert MiniWorld bus format to LiveBusData format
   */
  private convertMiniWorldBusesToLiveData(miniWorldBuses: MiniWorldBus[]): LiveBusData[] {
    return miniWorldBuses.map(bus => {
      const crew = this.busCrewData[bus.name] || {
        driver: 'Unknown',
        conductor: 'Unknown',
        phone: 'N/A',
      };

      return {
        bus_id: bus.id,
        bus_name: bus.name,
        occupancy: bus.currentOccupancy,
        capacity: bus.capacity,
        speed: 0.8,
        current_stop: bus.currentRouteIndex < bus.route.length 
          ? bus.route[bus.currentRouteIndex].stopId 
          : 0,
        position: bus.position,
        color: bus.color,
        direction: bus.direction,
        is_moving: bus.isMoving,
        timestamp: new Date().toISOString(),
        route: bus.route.map(r => ({
          stop_id: r.stopId,
          expected_occupancy: r.expectedOccupancy,
        })),
        driver: crew.driver,
        conductor: crew.conductor,
        phone: crew.phone,
      };
    });
  }

  /**
   * Get cached buses (latest known state)
   */
  getCachedBuses(): LiveBusData[] {
    return this.cachedBuses;
  }

  getBusByName(busName: string): LiveBusData | undefined {
    return this.cachedBuses.find(b => b.bus_name === busName);
  }

  getBusesAtStop(stopId: number): LiveBusData[] {
    return this.cachedBuses.filter(bus =>
      bus.route.some(stop => stop.stop_id === stopId)
    );
  }

  getTimeSinceUpdate(): number {
    return Date.now() - this.lastUpdate;
  }

  isDataStale(): boolean {
    return this.getTimeSinceUpdate() > 5000;
  }
}

export const realtimeBusService = new RealtimeBusService();
/**
 * MiniWorld Client Service
 * Fetches real-time data from MiniWorld backend API
 * This is the primary data source for the main app
 */

export interface MiniWorldBus {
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

export interface MiniWorldBusStop {
  id: number;
  position: { x: number; y: number };
  waitingPassengers: number;
}

export interface MiniWorldGameState {
  buses: MiniWorldBus[];
  busStops: MiniWorldBusStop[];
  stats: {
    totalBuses: number;
    movingBuses: number;
    totalPassengers: number;
    totalCapacity: number;
    averageOccupancy: number;
  };
  timestamp: string;
}

class MiniWorldClient {
  private API_URL = 'http://127.0.0.1:8000/miniworld';
  private timeout = 5000; // 5 seconds

  /**
   * Get all buses from MiniWorld
   */
  async getBuses(): Promise<MiniWorldBus[]> {
    try {
      console.log('🔄 MiniWorldClient.getBuses() - Fetching from', this.API_URL + '/buses');
      (window as any).lastMiniworldClientCall = { startTime: new Date(), status: 'pending' };
      
      const response = await fetch(`${this.API_URL}/buses`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      console.log('📊 Response status:', response.status, response.statusText);
      (window as any).lastMiniworldClientCall.status = `HTTP ${response.status}`;
      
      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getBuses failed: ${response.status}`);
        (window as any).lastMiniworldClientCall.error = `HTTP ${response.status}`;
        return [];
      }

      const data = await response.json();
      console.log('✅ MiniWorldClient.getBuses() - Got', data.buses?.length || 0, 'buses');
      if (data.buses && data.buses.length > 0) {
        console.log('   First bus:', data.buses[0].name, 'occupancy:', data.buses[0].currentOccupancy);
      }
      (window as any).lastMiniworldClientCall.success = true;
      (window as any).lastMiniworldClientCall.busCount = data.buses?.length || 0;
      return data.buses || [];
    } catch (error) {
      console.error('❌ Error fetching buses from MiniWorld:', error);
      (window as any).lastMiniworldClientCall.error = String(error);
      (window as any).lastMiniworldClientCall.errorType = (error as any).name;
      return [];
    }
  }

  /**
   * Get a specific bus by ID
   */
  async getBusById(busId: string): Promise<MiniWorldBus | null> {
    try {
      const response = await fetch(`${this.API_URL}/buses/${busId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getBusById failed: ${response.status}`);
        return null;
      }

      const data = await response.json();
      return data.bus || null;
    } catch (error) {
      console.error(`❌ Error fetching bus ${busId} from MiniWorld:`, error);
      return null;
    }
  }

  /**
   * Get buses at a specific stop
   */
  async getBusesAtStop(stopId: number): Promise<MiniWorldBus[]> {
    try {
      const response = await fetch(`${this.API_URL}/buses/at-stop/${stopId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getBusesAtStop failed: ${response.status}`);
        return [];
      }

      const data = await response.json();
      return data.buses || [];
    } catch (error) {
      console.error(`❌ Error fetching buses at stop ${stopId} from MiniWorld:`, error);
      return [];
    }
  }

  /**
   * Get all bus stops
   */
  async getBusStops(): Promise<MiniWorldBusStop[]> {
    try {
      const response = await fetch(`${this.API_URL}/bus-stops`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getBusStops failed: ${response.status}`);
        return [];
      }

      const data = await response.json();
      return data.stops || [];
    } catch (error) {
      console.error('❌ Error fetching bus stops from MiniWorld:', error);
      return [];
    }
  }

  /**
   * Get a specific bus stop
   */
  async getBusStop(stopId: number): Promise<MiniWorldBusStop | null> {
    try {
      const response = await fetch(`${this.API_URL}/bus-stops/${stopId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getBusStop failed: ${response.status}`);
        return null;
      }

      const data = await response.json();
      return data.stop || null;
    } catch (error) {
      console.error(`❌ Error fetching stop ${stopId} from MiniWorld:`, error);
      return null;
    }
  }

  /**
   * Get complete game state
   */
  async getGameState(): Promise<MiniWorldGameState | null> {
    try {
      const response = await fetch(`${this.API_URL}/state`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getGameState failed: ${response.status}`);
        return null;
      }

      const data = await response.json();
      const gameState = data.gameState || {};

      return {
        buses: gameState.buses || [],
        busStops: gameState.busStops || [],
        stats: data.stats || {},
        timestamp: data.timestamp || new Date().toISOString(),
      };
    } catch (error) {
      console.error('❌ Error fetching game state from MiniWorld:', error);
      return null;
    }
  }

  /**
   * Get simulation statistics
   */
  async getStats(): Promise<any> {
    try {
      const response = await fetch(`${this.API_URL}/stats`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        console.warn(`⚠️ MiniWorld getStats failed: ${response.status}`);
        return null;
      }

      const data = await response.json();
      return data.stats || null;
    } catch (error) {
      console.error('❌ Error fetching stats from MiniWorld:', error);
      return null;
    }
  }

  /**
   * Check if MiniWorld is running and accessible
   */
  async isHealthy(): Promise<boolean> {
    try {
      const response = await fetch(`${this.API_URL}/state`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      return response.ok;
    } catch (error) {
      console.warn('⚠️ MiniWorld API is not accessible');
      return false;
    }
  }
}

export const miniWorldClient = new MiniWorldClient();

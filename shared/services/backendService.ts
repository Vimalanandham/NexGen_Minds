/**
 * Unified Backend Service
 * Single source of truth for all backend API calls
 * Used by both makkal_perunthu_app and mini_world
 */

const BACKEND_URL = 'http://127.0.0.1:8000';

export class BackendService {
  private updateInterval: number | null = null;
  private currentGameState: any = null;

  /**
   * Update the stored game state
   * Called whenever game state changes in React component
   */
  updateGameState(gameState: any) {
    this.currentGameState = gameState;
  }

  /**
   * Start sending game state to miniworld endpoint on backend
   * Used by MINI_WORLD to push all game data
   */
  startPushingToMiniWorld(intervalMs: number = 1000) {
    if (this.updateInterval) {
      console.warn('⚠️ Push to miniworld already running');
      return;
    }

    console.log('✅ Starting to push game state to backend /miniworld/update-state');
    console.log('📊 Current game state at startup:', this.currentGameState ? 'has state' : 'no state yet');

    // Send every interval
    this.updateInterval = window.setInterval(() => {
      if (this.currentGameState) {
        console.log('📤 Pushing game state with', this.currentGameState.buses?.length || 0, 'buses');
        this.pushGameStateToMiniWorld();
      } else {
        console.log('⏳ Waiting for game state...');
      }
    }, intervalMs);
  }

  /**
   * Push game state to miniworld endpoint
   */
  private async pushGameStateToMiniWorld() {
    if (!this.currentGameState) return;

    try {
      const busCount = this.currentGameState.buses?.length || 0;
      const totalOccupancy = this.currentGameState.buses?.reduce((sum: number, bus: any) => sum + bus.currentOccupancy, 0) || 0;
      
      const response = await fetch(`${BACKEND_URL}/miniworld/update-state`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          gameState: this.currentGameState,
          timestamp: new Date().toISOString(),
          stats: {
            totalBuses: busCount,
            totalOccupancy: totalOccupancy
          }
        })
      });

      if (response.ok) {
        console.log(`✅ Pushed ${busCount} buses with ${totalOccupancy} total passengers`);
      } else {
        console.error('❌ Failed to push game state:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('❌ Error pushing game state to miniworld:', error);
    }
  }

  /**
   * Start sending bus updates to backend
   * Used by MINI_WORLD for simulation
   */
  startSendingUpdates(gameState: any) {
    if (this.updateInterval) {
      console.warn('⚠️ Updates already running');
      return;
    }

    console.log('✅ Started sending bus data to backend');

    // Initial send
    this.sendBusUpdates(gameState);

    // Then send every 3 seconds
    this.updateInterval = window.setInterval(() => {
      this.sendBusUpdates(gameState);
    }, 3000);
  }

  /**
   * Stop sending updates
   */
  stopSendingUpdates() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
      console.log('⏹️ Stopped sending bus data to backend');
    }
  }

  /**
   * Send all bus data to backend
   * Called from MINI_WORLD or directly from makkal_perunthu_app
   */
  async sendBusUpdates(gameState: any) {
    try {
      const buses = gameState.buses;

      for (const bus of buses) {
        const currentStop = bus.route[bus.currentRouteIndex];
        
        await fetch(`${BACKEND_URL}/simulation/bus-update`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bus_id: bus.id,
            bus_name: bus.name,
            occupancy: bus.currentOccupancy,
            capacity: bus.capacity,
            speed: 0.8,
            current_stop: currentStop.stopId,
            position: {
              x: bus.position.x,
              y: bus.position.y
            },
            color: bus.color,
            direction: bus.direction,
            is_moving: bus.isMoving,
            route: bus.route.map((stop: any) => ({
              stop_id: stop.stopId,
              expected_occupancy: stop.expectedOccupancy
            }))
          })
        });
      }
    } catch (error) {
      console.error('❌ Error sending bus updates:', error);
    }
  }

  /**
   * Get nearby buses from backend at a specific stop
   * Used by both apps
   */
  async getNearbyBuses(stopId: number) {
    try {
      const response = await fetch(
        `${BACKEND_URL}/simulation/buses/at-stop/${stopId}`
      );
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching nearby buses:', error);
      return [];
    }
  }

  /**
   * Get current simulation state from backend
   * Used by MINI_WORLD to sync with main app
   */
  async getSimulationState() {
    try {
      const response = await fetch(`${BACKEND_URL}/simulation/state`);
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching simulation state:', error);
      return null;
    }
  }

  /**
   * Reset simulation on backend
   * Used for debugging and testing
   */
  async resetSimulation() {
    try {
      const response = await fetch(`${BACKEND_URL}/simulation/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return await response.json();
    } catch (error) {
      console.error('❌ Error resetting simulation:', error);
      return null;
    }
  }

  /**
   * Step simulation forward (manual stepping)
   */
  async stepSimulation() {
    try {
      const response = await fetch(`${BACKEND_URL}/simulation/step`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return await response.json();
    } catch (error) {
      console.error('❌ Error stepping simulation:', error);
      return null;
    }
  }

  /**
   * Get all routes from backend
   */
  async getRoutes() {
    try {
      const response = await fetch(`${BACKEND_URL}/routes`);
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching routes:', error);
      return [];
    }
  }

  /**
   * Get all buses from backend
   */
  async getBuses() {
    try {
      const response = await fetch(`${BACKEND_URL}/buses`);
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching buses:', error);
      return [];
    }
  }

  /**
   * Get trips/itineraries from backend
   */
  async getTrips(origin: string, destination: string) {
    try {
      const response = await fetch(
        `${BACKEND_URL}/trips?origin=${origin}&destination=${destination}`
      );
      return await response.json();
    } catch (error) {
      console.error('❌ Error fetching trips:', error);
      return [];
    }
  }

  /**
   * Open main app with player location
   * Used by MINI_WORLD
   */
  openApp(playerStopId: number) {
    const appURL = `http://localhost:5173/map?stop=${playerStopId}`;
    window.open(appURL, '_blank');
    console.log(`🚀 Opening main app at stop ${playerStopId}`);
  }
}

// Export singleton instance
export const backendService = new BackendService();

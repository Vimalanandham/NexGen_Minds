/**
 * Unified Backend Service - Re-exported from shared location
 * This file re-exports the single source of truth for backend API calls
 */

export { BackendService, backendService } from '../../../../../shared/services/backendService';

/**
 * MiniWorld Game State Push Service
 * Continuously sends game state to backend for external consumption
 */
import { GameState } from '../types';
import { exportGameState } from './MiniWorldDataService';

class MiniWorldGameService {
  private BACKEND_URL = 'http://127.0.0.1:8000';
  private updateInterval: number | null = null;
  private currentGameState: GameState | null = null;

  /**
   * Start pushing game state to backend
   * Called from TransportGame component
   */
  startPushingGameState(gameState: GameState, intervalMs: number = 1000) {
    if (this.updateInterval) {
      console.warn('⚠️ Game state push already running');
      return;
    }

    console.log('✅ Started pushing mini world game state to backend');
    this.currentGameState = gameState;

    // Push immediately
    this.pushGameState();

    // Then push at regular intervals
    this.updateInterval = window.setInterval(() => {
      this.pushGameState();
    }, intervalMs);
  }

  /**
   * Update the current game state (call this after state changes)
   */
  updateGameState(gameState: GameState) {
    this.currentGameState = gameState;
  }

  /**
   * Stop pushing game state
   */
  stopPushingGameState() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
      console.log('⏹️ Stopped pushing game state to backend');
    }
  }

  /**
   * Push complete game state to backend
   */
  private async pushGameState() {
    if (!this.currentGameState) {
      return;
    }

    try {
      const exportedState = exportGameState(this.currentGameState);

      const response = await fetch(`${this.BACKEND_URL}/miniworld/update-state`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(exportedState),
      });

      if (!response.ok) {
        console.warn(`⚠️ Failed to push game state: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Error pushing game state:', error);
    }
  }
}

export const miniWorldGameService = new MiniWorldGameService();

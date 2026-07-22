import React, { useState, useEffect } from 'react';
import { GameState } from './types';
import { GameCanvas } from './components/GameCanvas';
import { useGameLoop } from './hooks/useGameLoop';
import { usePlayerControls } from './hooks/usePlayerControls';
import { backendService } from './services/BackendService';
import { exportGameState, exportBusesOnly, getSimulationStats } from './services/MiniWorldDataService';
import { RELOAD_TEST } from '../test_hot_reload';
import { 
  initializeBusStops, 
  initializeBuses, 
  initializeNPCs, 
  initializeCars, 
  initializeBikes, 
  initializeTrafficLights,
  initializePlayer 
} from './utils';

// Increased size for bigger world with more spacing
const CELL_SIZE = 150; // Much bigger cells for more space between roads and stops
const GRID_WIDTH = 12; // Increased from default
const GRID_HEIGHT = 8; // Increased from default

// Note: You also need to update constants.ts:
// - Change BUS_SPEED from 1.5 to 0.8 for slower buses
// - Change CELL_SIZE to 150 for bigger spacing

export const TransportGame: React.FC = () => {
  console.log('🎮 TransportGame component is rendering');
  const [gameState, setGameState] = useState<GameState>(() => ({
    player: initializePlayer(),
    buses: initializeBuses(),
    busStops: initializeBusStops(),
    npcs: initializeNPCs(100),
    cars: initializeCars(20),
    bikes: initializeBikes(15),
    trafficLights: initializeTrafficLights(),
    gridSize: { width: GRID_WIDTH, height: GRID_HEIGHT },
    cellSize: CELL_SIZE,
    isPaused: false
  }));

  useGameLoop(gameState, setGameState);
  usePlayerControls(gameState, setGameState);

  // Export game data to window object for API access
  useEffect(() => {
    (window as any).miniWorldGameState = gameState;
    (window as any).miniWorldDataExport = () => exportGameState(gameState);
    (window as any).miniWorldBusesOnly = () => exportBusesOnly(gameState);
    (window as any).miniWorldStats = () => getSimulationStats(gameState);
    
    // Keep backend service updated with latest game state
    console.log('🎮 Game state updated -', gameState.buses.length, 'buses');
    backendService.updateGameState(gameState);
  }, [gameState]);

  // Start pushing game state to backend when component mounts
  useEffect(() => {
    console.log('🚀 Initializing backend push service');
    backendService.startPushingToMiniWorld(1000);
    
    return () => {
      // Note: We don't have a stop method, so updates will continue
      // This is OK since we update gameState every interval
    };
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <GameCanvas gameState={gameState} />
    </div>
  );
};
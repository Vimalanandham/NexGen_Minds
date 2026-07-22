import { useEffect, useCallback } from 'react';
import { GameState, Direction } from '../types';
import { CELL_SIZE, GRID_WIDTH, GRID_HEIGHT } from '../constants';
import { distance, findNearestBusStop } from '../utils';

export function usePlayerControls(
  gameState: GameState,
  setGameState: React.Dispatch<React.SetStateAction<GameState>>
) {

  const movePlayer = useCallback((direction: Direction) => {
    setGameState(prev => {
      if (prev.player.isOnBus) return prev;

      const moveAmount = 8;
      let newX = prev.player.position.x;
      let newY = prev.player.position.y;

      switch (direction) {
        case 'up':
          newY = Math.max(10, prev.player.position.y - moveAmount);
          break;
        case 'down':
          newY = Math.min(GRID_HEIGHT * CELL_SIZE - 10, prev.player.position.y + moveAmount);
          break;
        case 'left':
          newX = Math.max(10, prev.player.position.x - moveAmount);
          break;
        case 'right':
          newX = Math.min(GRID_WIDTH * CELL_SIZE - 10, prev.player.position.x + moveAmount);
          break;
      }

      // 🔴 EMIT PLAYER MOVEMENT
      window.dispatchEvent(
        new CustomEvent("player-moved", {
          detail: { position: { x: newX, y: newY } }
        })
      );

      return {
        ...prev,
        player: {
          ...prev.player,
          position: { x: newX, y: newY },
          targetPosition: { x: newX, y: newY },
          direction,
          isMoving: true
        }
      };
    });
  }, [setGameState]);

  const enterBus = useCallback(() => {
    setGameState(prev => {
      if (prev.player.isOnBus) return prev;

      let nearestBus = null;
      let minDist = Infinity;

      for (const bus of prev.buses) {
        const dist = distance(prev.player.position, bus.position);
        if (dist < 40 && dist < minDist) {
          minDist = dist;
          nearestBus = bus;
        }
      }

      if (!nearestBus) return prev;

      const pos = { ...nearestBus.position };

      window.dispatchEvent(
        new CustomEvent("player-moved", {
          detail: { position: pos }
        })
      );

      return {
        ...prev,
        player: {
          ...prev.player,
          isOnBus: true,
          currentBusId: nearestBus.id,
          position: pos,
          targetPosition: pos
        }
      };
    });
  }, [setGameState]);

  const exitBus = useCallback(() => {
    setGameState(prev => {
      if (!prev.player.isOnBus) return prev;

      const bus = prev.buses.find(b => b.id === prev.player.currentBusId);
      if (!bus) return prev;

      const pos = { x: bus.position.x + 20, y: bus.position.y + 20 };

      window.dispatchEvent(
        new CustomEvent("player-moved", {
          detail: { position: pos }
        })
      );

      return {
        ...prev,
        player: {
          ...prev.player,
          isOnBus: false,
          currentBusId: null,
          position: pos,
          targetPosition: pos
        }
      };
    });
  }, [setGameState]);

  /* ✅ FINAL FIX — PASS STOP IN URL + STORAGE */
  const openURL = useCallback(() => {
    const nearestStop = findNearestBusStop(
      gameState.player.position,
      gameState.busStops
    );

    const stopId = nearestStop.id.toString();

    // Persist for safety
    localStorage.setItem("pendingStopId", stopId);

    // 🔴 PASS STOP EXPLICITLY
    const appURL = `http://localhost:8080/auth?stop=${stopId}`;
    window.open(appURL, "_blank");

    console.log(`🚀 Opening app at Bus Stop ${stopId}`);
  }, [gameState.player.position, gameState.busStops]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w': movePlayer('up'); break;
        case 's': movePlayer('down'); break;
        case 'a': movePlayer('left'); break;
        case 'd': movePlayer('right'); break;
        case 'e': enterBus(); break;
        case 'x': exitBus(); break;
        case 'o': openURL(); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, enterBus, exitBus, openURL]);

  return { movePlayer, enterBus, exitBus, openURL };
}

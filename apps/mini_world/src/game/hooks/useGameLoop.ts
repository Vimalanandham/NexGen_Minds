import { useEffect, useRef, useCallback } from 'react';
import { GameState, Direction, Position } from '../types';
import { 
  CELL_SIZE, 
  VEHICLE_SPEED, 
  PERSON_SPEED, 
  BUS_SPEED,
  TRAFFIC_RED_DURATION,
  TRAFFIC_GREEN_DURATION,
  TRAFFIC_YELLOW_DURATION,
  GRID_WIDTH,
  GRID_HEIGHT
} from '../constants';
import { 
  getCoordinatesFromPosition, 
  distance, 
  getDirection,
  getRandomAdjacentPosition,
  getGridPosition,
  findNearestBusStop
} from '../utils';

export function useGameLoop(
  gameState: GameState,
  setGameState: React.Dispatch<React.SetStateAction<GameState>>
) {
  const lastTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);

  const updateTrafficLights = useCallback((deltaTime: number) => {
    setGameState(prev => ({
      ...prev,
      trafficLights: prev.trafficLights.map(light => {
        let newTimer = light.timer + deltaTime;
        let newState = light.state;

        if (light.state === 'green' && newTimer >= TRAFFIC_GREEN_DURATION) {
          newState = 'yellow';
          newTimer = 0;
        } else if (light.state === 'yellow' && newTimer >= TRAFFIC_YELLOW_DURATION) {
          newState = 'red';
          newTimer = 0;
        } else if (light.state === 'red' && newTimer >= TRAFFIC_RED_DURATION) {
          newState = 'green';
          newTimer = 0;
        }

        return { ...light, timer: newTimer, state: newState };
      })
    }));
  }, [setGameState]);

  const isAtTrafficLight = useCallback((position: Position, gameState: GameState): boolean => {
    for (const light of gameState.trafficLights) {
      if (distance(position, light.position) < 30 && light.state === 'red') {
        return true;
      }
    }
    return false;
  }, []);

  const moveTowardsTarget = useCallback((
    current: Position,
    target: Position,
    speed: number,
    deltaTime: number
  ): Position => {
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < speed) {
      return { ...target };
    }

    const moveX = (dx / dist) * speed * (deltaTime / 16);
    const moveY = (dy / dist) * speed * (deltaTime / 16);

    return {
      x: current.x + moveX,
      y: current.y + moveY
    };
  }, []);

  const updateBuses = useCallback((deltaTime: number) => {
    setGameState(prev => ({
      ...prev,
      buses: prev.buses.map(bus => {
        // Check if at target (bus stop)
        if (distance(bus.position, bus.targetPosition) < 5) {
          // Initialize or update wait timer
          const waitTimer = (bus as any).waitTimer || 0;
          const newWaitTimer = waitTimer + deltaTime;
          
          // Wait for 6 seconds (6000ms) at the bus stop
          if (newWaitTimer < 6000) {
            // Update occupancy on first arrival (when timer was 0)
            const currentRouteStop = bus.route[bus.currentRouteIndex];
            const newOccupancy = waitTimer === 0 ? currentRouteStop.expectedOccupancy : bus.currentOccupancy;
            
            return {
              ...bus,
              currentOccupancy: newOccupancy,
              isMoving: false,
              waitTimer: newWaitTimer
            } as any;
          }
          
          // After 10 seconds, move to next stop in route
          const nextIndex = (bus.currentRouteIndex + 1) % bus.route.length;
          const nextStop = bus.route[nextIndex];
          const nextPosition = getCoordinatesFromPosition(nextStop.stopId);

          return {
            ...bus,
            currentRouteIndex: nextIndex,
            targetPosition: nextPosition,
            direction: getDirection(bus.position, nextPosition),
            isMoving: true,
            waitTimer: 0
          } as any;
        }

        // Check traffic light
        if (isAtTrafficLight(bus.position, prev)) {
          return { ...bus, isMoving: false };
        }

        // Move towards target
        const newPosition = moveTowardsTarget(bus.position, bus.targetPosition, BUS_SPEED, deltaTime);
        return {
          ...bus,
          position: newPosition,
          direction: getDirection(bus.position, bus.targetPosition),
          isMoving: true
        };
      })
    }));
  }, [setGameState, isAtTrafficLight, moveTowardsTarget]);

  const updateCars = useCallback((deltaTime: number) => {
    setGameState(prev => ({
      ...prev,
      cars: prev.cars.map(car => {
        // Check if at target
        if (distance(car.position, car.targetPosition) < 5) {
          // Pick new random target
          const currentGridPos = getGridPosition(car.position.x, car.position.y);
          const newGridPos = getRandomAdjacentPosition(currentGridPos);
          const newTarget = getCoordinatesFromPosition(newGridPos);

          return {
            ...car,
            targetPosition: newTarget,
            direction: getDirection(car.position, newTarget),
            isMoving: true
          };
        }

        // Check traffic light
        if (isAtTrafficLight(car.position, prev)) {
          return { ...car, isMoving: false };
        }

        // Move towards target
        const newPosition = moveTowardsTarget(car.position, car.targetPosition, VEHICLE_SPEED, deltaTime);
        return {
          ...car,
          position: newPosition,
          isMoving: true
        };
      })
    }));
  }, [setGameState, isAtTrafficLight, moveTowardsTarget]);

  const updateBikes = useCallback((deltaTime: number) => {
    setGameState(prev => ({
      ...prev,
      bikes: prev.bikes.map(bike => {
        // Check if at target
        if (distance(bike.position, bike.targetPosition) < 5) {
          // Pick new random target
          const currentGridPos = getGridPosition(bike.position.x, bike.position.y);
          const newGridPos = getRandomAdjacentPosition(currentGridPos);
          const newTarget = getCoordinatesFromPosition(newGridPos);

          return {
            ...bike,
            targetPosition: newTarget,
            direction: getDirection(bike.position, newTarget),
            isMoving: true
          };
        }

        // Check traffic light
        if (isAtTrafficLight(bike.position, prev)) {
          return { ...bike, isMoving: false };
        }

        // Move towards target
        const newPosition = moveTowardsTarget(bike.position, bike.targetPosition, VEHICLE_SPEED * 1.2, deltaTime);
        return {
          ...bike,
          position: newPosition,
          isMoving: true
        };
      })
    }));
  }, [setGameState, isAtTrafficLight, moveTowardsTarget]);

  const updateNPCs = useCallback((deltaTime: number) => {
    setGameState(prev => ({
      ...prev,
      npcs: prev.npcs.map(npc => {
        // If on bus, move with bus
        if (npc.isOnBus && npc.currentBusId) {
          const bus = prev.buses.find(b => b.id === npc.currentBusId);
          if (bus) {
            // Check if should exit at destination
            const currentStop = bus.route[bus.currentRouteIndex];
            if (npc.destinationStopId === currentStop.stopId && distance(bus.position, bus.targetPosition) < 10) {
              // Exit bus
              return {
                ...npc,
                position: { ...bus.position },
                targetPosition: { ...bus.position },
                isOnBus: false,
                currentBusId: null,
                destinationStopId: null,
                isMoving: false
              };
            }
            return {
              ...npc,
              position: { ...bus.position }
            };
          }
        }

        // Walking NPCs - try to board buses
        if (!npc.isOnBus) {
          // Check for nearby bus to board
          for (const bus of prev.buses) {
            if (distance(npc.position, bus.position) < 25 && !bus.isMoving) {
              // Board the bus with some probability
              if (Math.random() < 0.1) {
                const futureStops = bus.route.slice(bus.currentRouteIndex + 1);
                if (futureStops.length > 0) {
                  const destStop = futureStops[Math.floor(Math.random() * futureStops.length)];
                  return {
                    ...npc,
                    isOnBus: true,
                    currentBusId: bus.id,
                    destinationStopId: destStop.stopId,
                    position: { ...bus.position }
                  };
                }
              }
            }
          }

          // Random walking
          if (distance(npc.position, npc.targetPosition) < 5) {
            // Pick new random target nearby
            if (Math.random() < 0.02) {
              const currentGridPos = getGridPosition(npc.position.x, npc.position.y);
              const newGridPos = getRandomAdjacentPosition(currentGridPos);
              const newTarget = getCoordinatesFromPosition(newGridPos);
              // Add random offset
              newTarget.x += (Math.random() - 0.5) * 30;
              newTarget.y += (Math.random() - 0.5) * 30;

              return {
                ...npc,
                targetPosition: newTarget,
                direction: getDirection(npc.position, newTarget),
                isMoving: true
              };
            }
            return { ...npc, isMoving: false };
          }

          // Move towards target
          const newPosition = moveTowardsTarget(npc.position, npc.targetPosition, PERSON_SPEED, deltaTime);
          return {
            ...npc,
            position: newPosition,
            direction: getDirection(npc.position, npc.targetPosition),
            isMoving: true
          };
        }

        return npc;
      })
    }));
  }, [setGameState, moveTowardsTarget]);

  const updatePlayer = useCallback((deltaTime: number) => {
    setGameState(prev => {
      const player = prev.player;
      
      // If on bus, move with bus
      if (player.isOnBus && player.currentBusId) {
        const bus = prev.buses.find(b => b.id === player.currentBusId);
        if (bus) {
          return {
            ...prev,
            player: {
              ...player,
              position: { ...bus.position }
            }
          };
        }
      }

      // Move towards target if walking
      if (!player.isOnBus && distance(player.position, player.targetPosition) > 2) {
        const newPosition = moveTowardsTarget(player.position, player.targetPosition, PERSON_SPEED * 2, deltaTime);
        return {
          ...prev,
          player: {
            ...player,
            position: newPosition,
            isMoving: true
          }
        };
      }

      return {
        ...prev,
        player: {
          ...player,
          isMoving: false
        }
      };
    });
  }, [setGameState, moveTowardsTarget]);

  const gameLoop = useCallback((currentTime: number) => {
    if (!lastTimeRef.current) {
      lastTimeRef.current = currentTime;
    }

    const deltaTime = currentTime - lastTimeRef.current;
    lastTimeRef.current = currentTime;

    if (!gameState.isPaused) {
      updateTrafficLights(deltaTime);
      updateBuses(deltaTime);
      updateCars(deltaTime);
      updateBikes(deltaTime);
      updateNPCs(deltaTime);
      updatePlayer(deltaTime);
    }

    animationFrameRef.current = requestAnimationFrame(gameLoop);
  }, [gameState.isPaused, updateTrafficLights, updateBuses, updateCars, updateBikes, updateNPCs, updatePlayer]);

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameLoop]);

  return null;
}
import React, { useRef, useEffect } from 'react';
import { GameState } from '../types';
import { CELL_SIZE, GRID_WIDTH, GRID_HEIGHT } from '../constants';

interface GameCanvasProps {
  gameState: GameState;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#2d4a3e'; // Grass color
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw roads
    ctx.fillStyle = '#1a1a2e';
    const roadWidth = 50;

    // Horizontal roads
    for (let row = 0; row < GRID_HEIGHT; row++) {
      ctx.fillRect(0, row * CELL_SIZE + CELL_SIZE / 2 - roadWidth / 2, canvas.width, roadWidth);
    }

    // Vertical roads
    for (let col = 0; col < GRID_WIDTH; col++) {
      ctx.fillRect(col * CELL_SIZE + CELL_SIZE / 2 - roadWidth / 2, 0, roadWidth, canvas.height);
    }

    // Draw road markings
    ctx.strokeStyle = '#f4d03f';
    ctx.setLineDash([15, 10]);
    ctx.lineWidth = 2;

    // Horizontal markings
    for (let row = 0; row < GRID_HEIGHT; row++) {
      ctx.beginPath();
      ctx.moveTo(0, row * CELL_SIZE + CELL_SIZE / 2);
      ctx.lineTo(canvas.width, row * CELL_SIZE + CELL_SIZE / 2);
      ctx.stroke();
    }

    // Vertical markings
    for (let col = 0; col < GRID_WIDTH; col++) {
      ctx.beginPath();
      ctx.moveTo(col * CELL_SIZE + CELL_SIZE / 2, 0);
      ctx.lineTo(col * CELL_SIZE + CELL_SIZE / 2, canvas.height);
      ctx.stroke();
    }

    ctx.setLineDash([]);

    // Draw buildings in grid cells
    ctx.fillStyle = '#8b4513';
    const buildingPadding = 35;
    for (let row = 0; row < GRID_HEIGHT; row++) {
      for (let col = 0; col < GRID_WIDTH; col++) {
        // Skip some cells for variety
        if ((row + col) % 3 === 0) continue;
        
        const bx = col * CELL_SIZE + buildingPadding;
        const by = row * CELL_SIZE + buildingPadding;
        const bw = CELL_SIZE - buildingPadding * 2 - 20;
        const bh = CELL_SIZE - buildingPadding * 2 - 20;
        
        if (bw > 0 && bh > 0) {
          // Building shadow
          ctx.fillStyle = '#5d3a1a';
          ctx.fillRect(bx + 3, by + 3, bw, bh);
          
          // Building body
          ctx.fillStyle = '#a0522d';
          ctx.fillRect(bx, by, bw, bh);
          
          // Windows
          ctx.fillStyle = '#f4d03f';
          const windowSize = 6;
          const windowGap = 10;
          for (let wy = by + 5; wy < by + bh - 5; wy += windowGap) {
            for (let wx = bx + 5; wx < bx + bw - 5; wx += windowGap) {
              ctx.fillRect(wx, wy, windowSize, windowSize);
            }
          }
        }
      }
    }

    // Draw bus stops
    gameState.busStops.forEach(stop => {
      ctx.fillStyle = '#f4d03f';
      ctx.beginPath();
      ctx.arc(stop.position.x, stop.position.y, 12, 0, Math.PI * 2);
      ctx.fill();
      
      // Stop number
      ctx.fillStyle = '#1a1a2e';
      ctx.font = 'bold 10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stop.id.toString(), stop.position.x, stop.position.y);
    });

    // Draw traffic lights
    gameState.trafficLights.forEach(light => {
      const lightRadius = 8;
      ctx.fillStyle = '#333';
      ctx.fillRect(light.position.x - 6, light.position.y - 20, 12, 24);
      
      // Light color
      ctx.beginPath();
      ctx.arc(light.position.x, light.position.y - 10, lightRadius, 0, Math.PI * 2);
      ctx.fillStyle = light.state === 'red' ? '#ef4444' : 
                      light.state === 'yellow' ? '#f59e0b' : '#22c55e';
      ctx.fill();
      
      // Glow effect
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    });

    // Draw NPCs (not on bus)
    gameState.npcs.filter(npc => !npc.isOnBus).forEach(npc => {
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.arc(npc.position.x, npc.position.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw cars
    gameState.cars.forEach(car => {
      ctx.save();
      ctx.translate(car.position.x, car.position.y);
      
      // Rotate based on direction
      const rotation = car.direction === 'up' ? -Math.PI / 2 :
                       car.direction === 'down' ? Math.PI / 2 :
                       car.direction === 'left' ? Math.PI : 0;
      ctx.rotate(rotation);
      
      // Car body
      ctx.fillStyle = car.color;
      ctx.fillRect(-12, -7, 24, 14);
      
      // Car roof
      ctx.fillStyle = '#333';
      ctx.fillRect(-5, -5, 10, 10);
      
      // Headlights
      ctx.fillStyle = '#fff';
      ctx.fillRect(10, -5, 3, 4);
      ctx.fillRect(10, 1, 3, 4);
      
      ctx.restore();
    });

    // Draw bikes
    gameState.bikes.forEach(bike => {
      ctx.save();
      ctx.translate(bike.position.x, bike.position.y);
      
      const rotation = bike.direction === 'up' ? -Math.PI / 2 :
                       bike.direction === 'down' ? Math.PI / 2 :
                       bike.direction === 'left' ? Math.PI : 0;
      ctx.rotate(rotation);
      
      // Bike body
      ctx.fillStyle = bike.color;
      ctx.fillRect(-8, -3, 16, 6);
      
      // Wheels
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.arc(-5, 0, 4, 0, Math.PI * 2);
      ctx.arc(5, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });

    // Draw buses
    gameState.buses.forEach(bus => {
      ctx.save();
      ctx.translate(bus.position.x, bus.position.y);
      
      const rotation = bus.direction === 'up' ? -Math.PI / 2 :
                       bus.direction === 'down' ? Math.PI / 2 :
                       bus.direction === 'left' ? Math.PI : 0;
      ctx.rotate(rotation);
      
      // Bus shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-18, -10, 40, 22);
      
      // Bus body
      ctx.fillStyle = bus.color;
      ctx.fillRect(-20, -12, 40, 24);
      
      // Windows
      ctx.fillStyle = '#87ceeb';
      for (let i = -15; i < 12; i += 8) {
        ctx.fillRect(i, -10, 6, 8);
        ctx.fillRect(i, 2, 6, 8);
      }
      
      // Front
      ctx.fillStyle = '#fff';
      ctx.fillRect(16, -8, 4, 6);
      ctx.fillRect(16, 2, 4, 6);
      
      ctx.restore();
      
      // Occupancy indicator
      const isOvercrowded = bus.currentOccupancy > bus.capacity;
      ctx.fillStyle = isOvercrowded ? '#ef4444' : '#22c55e';
      ctx.font = 'bold 9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`${bus.currentOccupancy}/${bus.capacity}`, bus.position.x, bus.position.y - 18);
      
      // Bus name
      ctx.fillStyle = '#fff';
      ctx.fillText(bus.name, bus.position.x, bus.position.y - 28);
    });

    // Draw player
    const player = gameState.player;
    if (!player.isOnBus) {
      // Player glow
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = 15;
      
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 10, 0, Math.PI * 2);
      ctx.fill();
      
      // Player inner
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#d8b4fe';
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Direction indicator
      ctx.fillStyle = '#fff';
      const arrowOffset = 12;
      let arrowX = player.position.x;
      let arrowY = player.position.y;
      
      switch (player.direction) {
        case 'up': arrowY -= arrowOffset; break;
        case 'down': arrowY += arrowOffset; break;
        case 'left': arrowX -= arrowOffset; break;
        case 'right': arrowX += arrowOffset; break;
      }
      
      ctx.beginPath();
      ctx.arc(arrowX, arrowY, 3, 0, Math.PI * 2);
      ctx.fill();
    }

  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={GRID_WIDTH * CELL_SIZE}
      height={GRID_HEIGHT * CELL_SIZE}
      className="game-canvas rounded-lg shadow-2xl border-4 border-muted"
    />
  );
};
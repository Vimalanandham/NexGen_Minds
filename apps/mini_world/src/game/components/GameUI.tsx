import React from 'react';
import { GameState } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bus, Users, Car, Bike, MapPin, TrafficCone } from 'lucide-react';

interface GameUIProps {
  gameState: GameState;
}

export const GameUI: React.FC<GameUIProps> = ({ gameState }) => {
  const player = gameState.player;
  const currentBus = player.isOnBus ? gameState.buses.find(b => b.id === player.currentBusId) : null;

  return (
    <div className="space-y-4">
      {/* Player Status */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3">
          <CardTitle className="text-sm flex items-center gap-2 text-primary">
            <Users className="w-4 h-4" />
            Player Status
          </CardTitle>
        </CardHeader>
        <CardContent className="py-2">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Position:</span>
              <span className="text-foreground font-mono">
                ({Math.round(player.position.x)}, {Math.round(player.position.y)})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant={player.isOnBus ? "default" : "secondary"}>
                {player.isOnBus ? `On ${currentBus?.name}` : 'Walking'}
              </Badge>
            </div>
            {currentBus && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bus Occupancy:</span>
                <span className={currentBus.currentOccupancy > currentBus.capacity ? 'text-destructive' : 'text-accent'}>
                  {currentBus.currentOccupancy}/{currentBus.capacity}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Controls */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3">
          <CardTitle className="text-sm text-primary">Controls</CardTitle>
        </CardHeader>
        <CardContent className="py-2">
          <div className="grid grid-cols-3 gap-1 text-center mb-3">
            <div></div>
            <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">W</kbd>
            <div></div>
            <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">A</kbd>
            <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">S</kbd>
            <kbd className="px-2 py-1 bg-muted rounded text-xs font-mono">D</kbd>
          </div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <kbd className="px-2 py-0.5 bg-muted rounded font-mono">E</kbd>
              <span>Enter Bus</span>
            </div>
            <div className="flex justify-between">
              <kbd className="px-2 py-0.5 bg-muted rounded font-mono">X</kbd>
              <span>Exit Bus</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3">
          <CardTitle className="text-sm text-primary">City Stats</CardTitle>
        </CardHeader>
        <CardContent className="py-2">
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bus className="w-3 h-3 text-secondary" />
                <span className="text-muted-foreground">Buses</span>
              </div>
              <span className="text-foreground">{gameState.buses.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-3 h-3 text-primary" />
                <span className="text-muted-foreground">Bus Stops</span>
              </div>
              <span className="text-foreground">{gameState.busStops.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-3 h-3 text-accent" />
                <span className="text-muted-foreground">NPCs</span>
              </div>
              <span className="text-foreground">{gameState.npcs.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Car className="w-3 h-3 text-destructive" />
                <span className="text-muted-foreground">Cars</span>
              </div>
              <span className="text-foreground">{gameState.cars.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bike className="w-3 h-3 text-secondary" />
                <span className="text-muted-foreground">Bikes</span>
              </div>
              <span className="text-foreground">{gameState.bikes.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrafficCone className="w-3 h-3 text-primary" />
                <span className="text-muted-foreground">Traffic Lights</span>
              </div>
              <span className="text-foreground">{gameState.trafficLights.length}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Buses */}
      <Card className="bg-card border-border">
        <CardHeader className="py-3">
          <CardTitle className="text-sm text-primary">Nearby Buses</CardTitle>
        </CardHeader>
        <CardContent className="py-2">
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {gameState.buses.slice(0, 8).map(bus => (
              <div key={bus.id} className="flex items-center justify-between text-xs py-1 border-b border-border last:border-0">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded" 
                    style={{ backgroundColor: bus.color }}
                  />
                  <span className="font-mono text-foreground">{bus.name}</span>
                </div>
                <Badge 
                  variant={bus.currentOccupancy > bus.capacity ? "destructive" : "outline"}
                  className="text-[10px] px-1 py-0"
                >
                  {bus.currentOccupancy}/{bus.capacity}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
// Frontend/src/components/ui/RealtimeBusMap.tsx

import React, { useState, useEffect } from 'react';
import { X, Phone, Users, Navigation } from 'lucide-react';
import { realtimeBusService, LiveBusData } from '@/services/RealtimeBusService';

interface RealtimeBusMapProps {
  width?: number;
  height?: number;
  cellSize?: number;
}

const RealtimeBusMap: React.FC<RealtimeBusMapProps> = ({
  width = 1050,
  height = 750,
  cellSize = 150
}) => {
  const [buses, setBuses] = useState<LiveBusData[]>([]);
  const [selectedBus, setSelectedBus] = useState<LiveBusData | null>(null);
  const [hoveredBus, setHoveredBus] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = realtimeBusService.subscribe((liveBuses) => {
      setBuses(liveBuses);
    });

    return unsubscribe;
  }, []);

  const stopIdToPosition = (stopId: number) => {
    const row = Math.floor((stopId - 1) / 7);
    const col = (stopId - 1) % 7;
    return {
      x: col * cellSize + cellSize / 2,
      y: row * cellSize + cellSize / 2,
    };
  };

  const renderBusStops = () => {
    const stops = [];
    for (let i = 1; i <= 35; i++) {
      const pos = stopIdToPosition(i);
      stops.push(
        <g key={`stop-${i}`} transform={`translate(${pos.x}, ${pos.y})`}>
          <circle r="12" fill="#f4d03f" />
          <text
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#1a1a2e"
            fontSize="10"
            fontWeight="bold"
          >
            {i}
          </text>
        </g>
      );
    }
    return stops;
  };

  const renderBus = (bus: LiveBusData) => {
    const isHovered = hoveredBus === bus.bus_id;
    const isSelected = selectedBus?.bus_id === bus.bus_id;
    const scale = isHovered ? 1.2 : 1;
    
    const pos = bus.position;

    return (
      <g
        key={`bus-${bus.bus_id}`}
        transform={`translate(${pos.x}, ${pos.y})`}
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHoveredBus(bus.bus_id)}
        onMouseLeave={() => setHoveredBus(null)}
        onClick={() => setSelectedBus(bus)}
      >
        {isSelected && (
          <circle r="35" fill="none" stroke="#3b82f6" strokeWidth="3" opacity="0.6">
            <animate
              attributeName="r"
              values="30;35;30"
              dur="1.5s"
              repeatCount="indefinite"
            />
          </circle>
        )}

        <ellipse
          cx="0"
          cy="22"
          rx={18 * scale}
          ry={6 * scale}
          fill="black"
          opacity="0.2"
        />

        <g
          transform={`rotate(${
            bus.direction === 'up' ? -90 :
            bus.direction === 'down' ? 90 :
            bus.direction === 'left' ? 180 : 0
          }) scale(${scale})`}
        >
          <rect
            x="-20"
            y="-12"
            width="40"
            height="24"
            rx="4"
            fill={bus.color}
            stroke="white"
            strokeWidth="2"
          />

          <rect x="-15" y="-10" width="6" height="8" rx="1" fill="#87ceeb" />
          <rect x="-5" y="-10" width="6" height="8" rx="1" fill="#87ceeb" />
          <rect x="5" y="-10" width="6" height="8" rx="1" fill="#87ceeb" />
          
          <rect x="-15" y="2" width="6" height="8" rx="1" fill="#87ceeb" />
          <rect x="-5" y="2" width="6" height="8" rx="1" fill="#87ceeb" />
          <rect x="5" y="2" width="6" height="8" rx="1" fill="#87ceeb" />

          <rect x="16" y="-8" width="4" height="6" fill="#fff" />
          <rect x="16" y="2" width="4" height="6" fill="#fff" />
        </g>

        <text
          y="-25"
          textAnchor="middle"
          fill="white"
          fontSize="10"
          fontWeight="bold"
          stroke="#1a1a2e"
          strokeWidth="3"
          paintOrder="stroke"
        >
          {bus.bus_name}
        </text>

        <text
          y="-35"
          textAnchor="middle"
          fill={bus.occupancy > bus.capacity * 0.75 ? '#ef4444' : '#22c55e'}
          fontSize="9"
          fontWeight="bold"
        >
          {bus.occupancy}/{bus.capacity}
        </text>

        {bus.is_moving && (
          <circle cx="20" cy="-20" r="4" fill="#22c55e">
            <animate
              attributeName="opacity"
              values="1;0.3;1"
              dur="1s"
              repeatCount="indefinite"
            />
          </circle>
        )}

        {isHovered && (
          <g>
            <rect
              x="-60"
              y="25"
              width="120"
              height="40"
              rx="6"
              fill="white"
              stroke={bus.color}
              strokeWidth="2"
              opacity="0.95"
            />
            <text
              y="40"
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#1a1a2e"
            >
              {bus.bus_name}
            </text>
            <text
              y="52"
              textAnchor="middle"
              fontSize="8"
              fill="#666"
            >
              Stop {bus.current_stop} • {bus.occupancy}/{bus.capacity} passengers
            </text>
            <text
              y="62"
              textAnchor="middle"
              fontSize="7"
              fill="#3b82f6"
            >
              Click for details
            </text>
          </g>
        )}
      </g>
    );
  };

  return (
    <>
      <svg
        width={width}
        height={height}
        style={{ background: '#2d4a3e', borderRadius: '8px' }}
      >
        <defs>
          <pattern id="grid" width={cellSize} height={cellSize} patternUnits="userSpaceOnUse">
            <rect width={cellSize} height={cellSize} fill="none" stroke="#1a1a2e" strokeWidth="1" opacity="0.3" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#grid)" />

        <g opacity="0.8">
          {[0, 1, 2, 3, 4].map(row => (
            <rect
              key={`h-road-${row}`}
              x="0"
              y={row * cellSize + cellSize / 2 - 25}
              width={width}
              height="50"
              fill="#1a1a2e"
            />
          ))}

          {[0, 1, 2, 3, 4, 5, 6].map(col => (
            <rect
              key={`v-road-${col}`}
              x={col * cellSize + cellSize / 2 - 25}
              y="0"
              width="50"
              height={height}
              fill="#1a1a2e"
            />
          ))}
        </g>

        <g stroke="#f4d03f" strokeWidth="2" strokeDasharray="15,10" opacity="0.6">
          {[0, 1, 2, 3, 4].map(row => (
            <line
              key={`h-line-${row}`}
              x1="0"
              y1={row * cellSize + cellSize / 2}
              x2={width}
              y2={row * cellSize + cellSize / 2}
            />
          ))}
          {[0, 1, 2, 3, 4, 5, 6].map(col => (
            <line
              key={`v-line-${col}`}
              x1={col * cellSize + cellSize / 2}
              y1="0"
              x2={col * cellSize + cellSize / 2}
              y2={height}
            />
          ))}
        </g>

        {renderBusStops()}
        {buses.map(renderBus)}
      </svg>

      {selectedBus && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 relative">
            <button
              onClick={() => setSelectedBus(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-4">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ backgroundColor: selectedBus.color }}
              >
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <rect x="8" y="12" width="32" height="24" rx="4" fill="white" />
                  <rect x="12" y="16" width="10" height="8" rx="2" fill={selectedBus.color} />
                  <rect x="26" y="16" width="10" height="8" rx="2" fill={selectedBus.color} />
                  <circle cx="16" cy="38" r="3" fill="white" />
                  <circle cx="32" cy="38" r="3" fill="white" />
                </svg>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-center mb-2">{selectedBus.bus_name}</h2>
            
            <div className="flex justify-center mb-6">
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                selectedBus.is_moving
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
              }`}>
                <Navigation className="w-4 h-4" />
                {selectedBus.is_moving ? 'Moving' : 'Stopped'}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Driver</p>
                <p className="text-lg font-semibold text-gray-900">{selectedBus.driver}</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Conductor</p>
                <p className="text-lg font-semibold text-gray-900">{selectedBus.conductor}</p>
              </div>

              <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Contact</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedBus.phone}</p>
                </div>
                <Phone className="w-6 h-6 text-blue-600" />
              </div>

              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-gray-500 mb-1">Current Location</p>
                <p className="text-lg font-semibold text-blue-900">Stop {selectedBus.current_stop}</p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    <p className="text-sm font-medium text-gray-700">Live Occupancy</p>
                  </div>
                  <p className="text-2xl font-bold text-blue-600">
                    {selectedBus.occupancy}/{selectedBus.capacity}
                  </p>
                </div>
                
                <div className="bg-gray-200 h-3 rounded-full overflow-hidden">
                  <div
                    className="h-3 rounded-full transition-all duration-500"
                    style={{
                      width: `${(selectedBus.occupancy / selectedBus.capacity) * 100}%`,
                      backgroundColor:
                        selectedBus.occupancy / selectedBus.capacity > 0.75
                          ? "#ef4444"
                          : selectedBus.occupancy / selectedBus.capacity > 0.5
                          ? "#f59e0b"
                          : "#06b6d4",
                    }}
                  />
                </div>
                
                <p className="text-xs text-gray-600 mt-2 text-center">
                  {Math.round((selectedBus.occupancy / selectedBus.capacity) * 100)}% full
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RealtimeBusMap;
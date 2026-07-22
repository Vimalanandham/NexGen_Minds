// src/pages/LiveBusesMap.tsx
/**
 * Live Buses Map Page
 * Shows all buses in real-time with their current positions, occupancy, and status
 * Updates automatically as mini world simulation changes
 */

import { useEffect, useState } from 'react';
import { useLiveBuses } from '../hooks/useLiveBuses';

export const LiveBusesMap = () => {
  const { buses, isLoading, lastUpdate, getAverageOccupancy } = useLiveBuses(true);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const getOccupancyColor = (occupancy: number, capacity: number) => {
    const percentage = (occupancy / capacity) * 100;
    if (percentage < 33) return '#22c55e'; // Green - Low
    if (percentage < 66) return '#eab308'; // Yellow - Medium
    return '#ef4444'; // Red - High
  };

  const getMovingStatus = (bus: any) => {
    return bus.is_moving ? '🚌 Moving' : '⏸️ Stopped';
  };

  return (
    <div className="w-full h-screen bg-gray-900 text-white p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 bg-gray-800 p-4 rounded-lg">
        <div>
          <h1 className="text-2xl font-bold">Live Bus Tracking</h1>
          <p className="text-sm text-gray-400">
            Real-time data from mini world (Updated: {new Date(lastUpdate).toLocaleTimeString()})
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold">{buses.length} buses active</p>
          <p className="text-sm text-yellow-400">
            Avg Occupancy: {getAverageOccupancy().toFixed(1)}%
          </p>
        </div>
      </div>

      {isLoading && buses.length === 0 ? (
        <div className="flex items-center justify-center h-96">
          <p className="text-gray-400">Loading real-time bus data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {buses.map((bus) => {
            const occupancyPercent = (bus.occupancy / bus.capacity) * 100;
            
            return (
              <div
                key={bus.bus_id}
                className="bg-gray-800 rounded-lg p-4 border-l-4"
                style={{ borderColor: getOccupancyColor(bus.occupancy, bus.capacity) }}
              >
                {/* Bus Header */}
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-bold">{bus.bus_name}</h3>
                    <p className="text-xs text-gray-400">ID: {bus.bus_id}</p>
                  </div>
                  <span className="bg-blue-600 px-2 py-1 rounded text-xs">
                    {getMovingStatus(bus)}
                  </span>
                </div>

                {/* Position & Status */}
                <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                  <div>
                    <p className="text-gray-400">Position</p>
                    <p className="font-mono text-green-400">
                      ({bus.position.x}, {bus.position.y})
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Speed</p>
                    <p className="font-bold">{bus.speed.toFixed(2)} m/s</p>
                  </div>
                </div>

                {/* Current Stop */}
                <div className="mb-3 p-2 bg-gray-700 rounded text-sm">
                  <p className="text-gray-400">Current Stop: {bus.current_stop}</p>
                </div>

                {/* Occupancy Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <p className="text-gray-400">Occupancy</p>
                    <p className="font-bold">{bus.occupancy}/{bus.capacity}</p>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${occupancyPercent}%`,
                        backgroundColor: getOccupancyColor(bus.occupancy, bus.capacity),
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {occupancyPercent.toFixed(0)}% Full
                  </p>
                </div>

                {/* Driver Info */}
                <div className="border-t border-gray-700 pt-2 text-xs">
                  <p className="text-gray-400">Driver</p>
                  <p className="font-semibold">{bus.driver || 'Unknown'}</p>
                  {bus.phone && (
                    <p className="text-blue-400">{bus.phone}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Panel */}
      <div className="mt-6 bg-gray-800 p-4 rounded-lg text-sm text-gray-400">
        <p>
          ✅ This page shows <strong>LIVE</strong> data from mini world simulation
        </p>
        <p>
          🔄 Updates every 2 seconds as buses move, change occupancy, and players interact
        </p>
        <p>
          📊 All changes in mini world are reflected here in real-time
        </p>
      </div>
    </div>
  );
};

export default LiveBusesMap;

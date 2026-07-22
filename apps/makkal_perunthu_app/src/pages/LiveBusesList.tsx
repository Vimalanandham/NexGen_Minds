import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { User, ArrowLeft, Clock, DollarSign } from "lucide-react";
import { useLiveBuses } from "@/hooks/useLiveBuses";

/**
 * LIVE BUSES PAGE - Shows real-time bus data directly
 * This page displays ALL buses with their live occupancy
 * Perfect for testing that dynamic data is working!
 */

const LiveBusesList = () => {
  const navigate = useNavigate();
  const { buses: liveBuses, isLoading, lastUpdate } = useLiveBuses(true);

  const formatTime = (minutes: number) => {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins === 0 ? `${hrs} hrs` : `${hrs} hrs ${mins} min`;
  };

  return (
    <div className="min-h-screen w-full bg-white relative p-6">
      {/* BACK */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 w-12 h-12 bg-white border rounded-full shadow flex items-center justify-center z-50"
      >
        <ArrowLeft />
      </button>

      {/* USER */}
      <div className="absolute top-6 right-6 z-50">
        <User />
      </div>

      {/* TITLE */}
      <div className="max-w-4xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold">🔴 LIVE BUSES</h1>
        <p className="text-gray-600">Real-time bus data from mini world simulation</p>
      </div>

      {/* LOADING */}
      {isLoading && (
        <div className="max-w-4xl mx-auto mt-8 text-center text-blue-600">
          📡 Loading live bus data...
        </div>
      )}

      {/* LIVE BUSES LIST */}
      <div className="max-w-4xl mx-auto mt-8 space-y-4">
        {liveBuses.length === 0 ? (
          <div className="text-center text-red-600 text-lg">
            ❌ No buses found! Make sure mini world is running.
          </div>
        ) : (
          <>
            <div className="text-center text-sm text-gray-500">
              Showing {liveBuses.length} buses
            </div>
            {liveBuses.map((bus) => {
              const occupancyPercent = bus.capacity > 0 
                ? Math.round((bus.occupancy / bus.capacity) * 100) 
                : 0;
              
              return (
                <Card key={bus.bus_id} className="p-6 hover:shadow-lg transition">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="font-bold text-lg text-blue-600">{bus.bus_name}</h3>
                      <p className="text-xs text-gray-500">ID: {bus.bus_id}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-bold text-red-600">
                        🔴 {bus.occupancy}/{bus.capacity} passengers
                      </p>
                      <p className="text-sm font-bold">{occupancyPercent}%</p>
                    </div>
                  </div>

                  {/* Occupancy Bar */}
                  <div className="bg-gray-100 h-3 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${occupancyPercent}%`,
                        background:
                          occupancyPercent > 75
                            ? "#ef4444"
                            : occupancyPercent > 50
                            ? "#f59e0b"
                            : "#06b6d4",
                      }}
                    />
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Position</p>
                      <p className="font-mono">({bus.position.x.toFixed(0)}, {bus.position.y.toFixed(0)})</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Speed</p>
                      <p className="font-mono">{bus.speed.toFixed(2)} m/s</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Status</p>
                      <p className="font-mono">{bus.is_moving ? '🟢 Moving' : '🔴 Stopped'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Stop</p>
                      <p className="font-mono">#{bus.current_stop}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Driver</p>
                      <p className="font-mono">{bus.driver}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Conductor</p>
                      <p className="font-mono">{bus.conductor}</p>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <p className="text-xs text-gray-400 mt-3">
                    Last updated: {new Date(bus.timestamp).toLocaleTimeString()}
                  </p>
                </Card>
              );
            })}
          </>
        )}
      </div>

      {/* Last Update Info */}
      {lastUpdate && (
        <div className="max-w-4xl mx-auto mt-6 text-center text-xs text-gray-500">
          Page last updated: {new Date(lastUpdate).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

export default LiveBusesList;

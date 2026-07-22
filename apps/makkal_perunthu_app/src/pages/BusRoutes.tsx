import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { User, Clock, DollarSign, ArrowLeft } from "lucide-react";

import CustomMiniWorldMap from "@/components/ui/CustomMiniWorldMap";
import BusRoutesCanvas from "@/components/ui/BusRoutesCanvas";
import { BUS_ROUTES, BusRoute, getOccupancyAtStop } from "@/data/busRoutes";
import { evaluateBuses } from "@/ai/busEvaluator";
import { useLiveBuses } from "@/hooks/useLiveBuses";

/* ------------------ Helpers ------------------ */
const formatTime = (minutes: number) => {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hrs} hrs` : `${hrs} hrs ${mins} min`;
};

/* ================== MAIN ================== */
const BusRoutes = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from || 1;
  const to = (location.state as any)?.to || 29;

  const [mode, setMode] = useState<"time" | "cost">("time");
  
  // Get REAL-TIME bus data
  const { buses: liveBuses, isLoading, lastUpdate } = useLiveBuses(true);

  // Debug logging on component mount
  useEffect(() => {
    console.log('✅ BusRoutes component mounted');
    console.log('🚌 BUS_ROUTES data:', BUS_ROUTES);
    console.log('   Sample - First bus (TN-40):', BUS_ROUTES[0]);
    console.log('   Sample - Driver:', BUS_ROUTES[0].driver);
    console.log('   Sample - Conductor:', BUS_ROUTES[0].conductor);
    console.log('   Sample - Phone:', BUS_ROUTES[0].phone);
  }, []);
  
  // STEP 3 — Change bus click logic to use LIVE occupancy
  const [selectedBusId, setSelectedBusId] = useState<number | null>(null);
  const [selectedStop, setSelectedStop] = useState<number | null>(null);

  /* ---------------- STOP → MAP COORDINATES ---------------- */
  const stopIdToPosition = (stopId: number) => {
    const cellSize = 150;
    const row = Math.floor((stopId - 1) / 7);
    const col = (stopId - 1) % 7;
    return {
      x: col * cellSize + cellSize / 2,
      y: row * cellSize + cellSize / 2,
    };
  };

  /* ---------------- EVALUATE BUSES USING AI + MERGE WITH LIVE DATA ---------------- */
  const evaluatedBuses = useMemo(() => {
    console.log('🔄 Re-evaluating buses. Live buses:', liveBuses.length);
    
    // Use the AI evaluator to get proper evaluation
    const aiEvaluated = evaluateBuses(BUS_ROUTES, from, to);
    
    // Map AI results to match our UI structure and MERGE WITH LIVE DATA
    return aiEvaluated.map(evaluated => {
      const bus = BUS_ROUTES.find(b => b.id === evaluated.busId);
      if (!bus) return null;
      
      // Get LIVE occupancy from real-time bus service
      const liveBusData = liveBuses.find(b => b.bus_name === bus.name);
      
      // Determine occupancy - prefer live data, fallback to static data from occupancyByStop
      let displayOccupancy = 0;
      let displayCapacity = bus.seatingCapacity;
      
      if (liveBusData) {
        console.log(`✅ Found live data for ${bus.name}: occupancy=${liveBusData.occupancy}/${liveBusData.capacity}`);
        displayOccupancy = liveBusData.occupancy;
        displayCapacity = liveBusData.capacity;
      } else {
        console.log(`⚠️ No live data for ${bus.name}, using static occupancy data from pickup stop ${evaluated.pickupStop}`);
        displayOccupancy = bus.occupancyByStop[evaluated.pickupStop] || 0;
        displayCapacity = bus.seatingCapacity;
      }
      
      const occupancyPercent = displayCapacity > 0 ? Math.round((displayOccupancy / displayCapacity) * 100) : 0;
      
      return {
        ...bus,
        totalCost: evaluated.totalCost,
        totalTime: evaluated.totalTime,
        occupancy: occupancyPercent,
        liveOccupancy: displayOccupancy,
        liveCapacity: displayCapacity,
        pickupStop: evaluated.pickupStop,
        dropStop: evaluated.dropStop,
        routeTaken: evaluated.routeTaken,
      };
    }).filter(Boolean) as any[];
  }, [from, to, liveBuses]);

  /* ---------------- SORT (NO AI RE-RUN) ---------------- */
  const sortedBuses = useMemo(() => {
    const copy = [...evaluatedBuses];
    if (mode === "cost") {
      copy.sort((a, b) => a.totalCost - b.totalCost);
    } else {
      copy.sort((a, b) => a.totalTime - b.totalTime);
    }
    return copy;
  }, [evaluatedBuses, mode]);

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
      <div className="max-w-3xl mx-auto text-center space-y-4">
        <h1 className="text-3xl font-bold">Let&apos;s Travel</h1>

        <div className="bg-gray-100 rounded-full py-4 px-6">
          <b>From :</b> {from}
        </div>
        <div className="bg-gray-100 rounded-full py-4 px-6">
          <b>To :</b> {to}
        </div>
      </div>

      {/* MINI WORLD MAP (CENTERED) */}
      <div className="max-w-6xl mx-auto mt-10 flex justify-center">
        <div
          className="relative"
          style={{ width: 1050, height: 750 }}
        >
          <CustomMiniWorldMap />

          {/* STEP 4 — Pass click handler to canvas */}
          <BusRoutesCanvas
            buses={BUS_ROUTES}
            stopIdToPosition={stopIdToPosition}
            selectedBusId={selectedBusId}
            onBusClick={(busId) => {
              setSelectedBusId(busId);
              setSelectedStop(to); // show occupancy at destination stop
            }}
          />
        </div>
      </div>

      {/* STEP 5 — Show LIVE bus details on click */}
      {selectedBusId && (() => {
        const bus = BUS_ROUTES.find(b => b.id === selectedBusId);
        if (!bus) return null;

        // Get LIVE data from real-time service
        const liveBusData = liveBuses.find(b => b.bus_name === bus.name);
        const liveOccupancy = liveBusData?.occupancy ?? 0;
        const liveCapacity = liveBusData?.capacity ?? bus.seatingCapacity;

        console.log('🚌 Selected Bus Details:', {
          busId: selectedBusId,
          busName: bus.name,
          driver: bus.driver,
          conductor: bus.conductor,
          phone: bus.phone,
          liveData: liveBusData
        });

        return (
          <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-xl shadow border">
            <h2 className="text-xl font-bold mb-4">{bus.name} ✨ LIVE</h2>

            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div><b>Driver:</b> {(liveBusData?.driver && liveBusData.driver !== 'Unknown') ? liveBusData.driver : bus.driver}</div>
              <div><b>Conductor:</b> {(liveBusData?.conductor && liveBusData.conductor !== 'Unknown') ? liveBusData.conductor : bus.conductor}</div>
              <div><b>Phone:</b> {(liveBusData?.phone && liveBusData.phone !== 'N/A') ? liveBusData.phone : bus.phone}</div>
              <div><b>Seating:</b> {liveCapacity}</div>
              <div><b>🔴 Occupancy (LIVE):</b> {liveOccupancy}/{liveCapacity}</div>
              <div><b>Available:</b> {liveCapacity - liveOccupancy}</div>
            </div>

            {/* Live Status */}
            {liveBusData && (
              <div className="p-3 bg-blue-50 rounded border border-blue-200 text-sm">
                <p><b>Current Position:</b> Stop {liveBusData.current_stop || 'Unknown'}</p>
                <p><b>Speed:</b> {liveBusData.speed?.toFixed(2) || 0} m/s</p>
                <p><b>Status:</b> {liveBusData.is_moving ? '🟢 Moving' : '🔴 Stopped'}</p>
                <p><b>Last Updated:</b> {new Date(liveBusData.timestamp).toLocaleTimeString()}</p>
              </div>
            )}
          </div>
        );
      })()}

      {/* SORT BUTTONS */}
      <div className="flex justify-center gap-4 mt-6">
        <button
          onClick={() => setMode("cost")}
          className={`px-4 py-2 rounded-full border ${
            mode === "cost" ? "bg-black text-white" : ""
          }`}
        >
          <DollarSign className="inline w-4 h-4" /> On Cost
        </button>

        <button
          onClick={() => setMode("time")}
          className={`px-4 py-2 rounded-full border ${
            mode === "time" ? "bg-black text-white" : ""
          }`}
        >
          <Clock className="inline w-4 h-4" /> On Time
        </button>
      </div>

      {/* BUS LIST WITH LIVE DATA */}
      <div className="max-w-4xl mx-auto mt-8 space-y-4">
        {isLoading && (
          <div className="text-center text-gray-500 py-8">
            📡 Loading live bus data...
          </div>
        )}
        {sortedBuses.map((bus, index) => (
          <Card key={bus.id} className="p-4 cursor-pointer hover:shadow-lg transition" onClick={() => setSelectedBusId(bus.id)}>
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-semibold">{bus.name}</h3>
                <p className="text-xs text-gray-500">Rank #{index + 1}</p>
              </div>

              <div className="text-right">
                <p className="text-sm">{formatTime(bus.totalTime)}</p>
                <p className="text-sm">₹ {bus.totalCost}</p>
                <p className="text-sm font-bold text-blue-600">
                  🔴 {bus.liveOccupancy}/{bus.liveCapacity} ({bus.occupancy}%)
                </p>
              </div>
            </div>

            <div className="mt-3 bg-gray-100 h-3 rounded-full overflow-hidden">
              <div
                className="h-3 rounded-full transition-all duration-500"
                style={{
                  width: `${bus.occupancy}%`,
                  background:
                    bus.occupancy > 75
                      ? "#ef4444"
                      : bus.occupancy > 50
                      ? "#f59e0b"
                      : "#06b6d4",
                }}
              />
            </div>
          </Card>
        ))}
      </div>

      {/* Last Update Info */}
      {lastUpdate && (
        <div className="max-w-4xl mx-auto mt-6 text-center text-xs text-gray-500">
          Last updated: {new Date(lastUpdate).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

export default BusRoutes;
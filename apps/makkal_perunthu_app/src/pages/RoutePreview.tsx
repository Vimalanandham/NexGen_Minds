import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { User } from "lucide-react";

import { cityGraph } from "@/ai/cityGraph";
import { dijkstra } from "@/ai/dijkstra";
import RouteCanvas from "@/components/ui/RouteCanvas";
import CustomMiniWorldMap from "@/components/ui/CustomMiniWorldMap";

const GRID_WIDTH = 1050; // 7 × 150
const GRID_HEIGHT = 750; // 5 × 150

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";

const RoutePreview = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { from, to } = location.state || {};

  const [progressIndex, setProgressIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  /* 🚫 Block direct access */
  useEffect(() => {
    if (!from || !to) {
      navigate("/trip-planner", { replace: true });
    }
  }, [from, to, navigate]);

  /* 🔴 AI SHORTEST PATH */
  const { path, distance } = useMemo(() => {
    if (!from || !to) return { path: [], distance: 0 };
    return dijkstra(cityGraph, Number(from), Number(to));
  }, [from, to]);

  /* 🔴 STOP → MAP COORDINATES */
  const stopIdToPosition = (stopId: number) => {
    const cellSize = 150;
    const row = Math.floor((stopId - 1) / 7);
    const col = (stopId - 1) % 7;
    return {
      x: col * cellSize + cellSize / 2,
      y: row * cellSize + cellSize / 2,
    };
  };

  /* 🔁 STEP DIRECTION */
  const getDirection = (a: number, b: number): Direction => {
    if (b === a + 1) return "RIGHT";
    if (b === a - 1) return "LEFT";
    if (b === a + 7) return "DOWN";
    if (b === a - 7) return "UP";
    throw new Error("Invalid step");
  };

  /* 🧭 TURN-BY-TURN TEXT */
  const instruction = useMemo(() => {
    if (!isNavigating || progressIndex === 0) {
      return `Start from Bus Stop ${from}`;
    }

    if (progressIndex >= path.length - 1) {
      return `Arrived at Bus Stop ${to}`;
    }

    const prev = path[progressIndex - 1];
    const curr = path[progressIndex];
    const next = path[progressIndex + 1];

    const dir1 = getDirection(prev, curr);
    const dir2 = getDirection(curr, next);

    if (dir1 === dir2) return "Continue straight";
    return `Turn ${dir2.toLowerCase()}`;
  }, [isNavigating, progressIndex, path, from, to]);

  /* 🚍 NAVIGATION ANIMATION */
  useEffect(() => {
    if (!isNavigating) return;
    if (progressIndex >= path.length - 1) return;

    const timer = setTimeout(() => {
      setProgressIndex((p) => p + 1);
    }, 700);

    return () => clearTimeout(timer);
  }, [isNavigating, progressIndex, path.length]);

  if (!from || !to) return null;

  return (
    <div className="fixed inset-0 bg-white overflow-hidden">

      {/* BACK */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 w-12 h-12 bg-white border 
                   rounded-full shadow text-2xl z-50"
      >
        ←
      </button>

      {/* USER */}
      <div className="absolute top-6 right-6 z-50">
        <User size={30} />
      </div>

      {/* TURN-BY-TURN BANNER */}
      {isNavigating && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 
                        bg-black text-white px-6 py-3 rounded-xl 
                        shadow-xl z-50 text-lg font-bold">
          {instruction}
        </div>
      )}

      {/* MAP */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative"
          style={{ width: GRID_WIDTH, height: GRID_HEIGHT }}
        >
          <CustomMiniWorldMap />

          {path.length > 1 && (
            <RouteCanvas
              path={path.slice(0, progressIndex + 1)} // 🔥 KEY FIX
              stopIdToPosition={stopIdToPosition}
            />
          )}
        </div>
      </div>

      {/* INFO */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 
                      bg-white rounded-2xl shadow-xl px-8 py-4 z-50 text-center">
        <p className="text-sm text-gray-600">
          From <b>{from}</b> → To <b>{to}</b>
        </p>

        <p className="text-xl font-bold mt-1">
          {distance * 2} min ({distance} km)
        </p>

        <button
          onClick={() => {
            setProgressIndex(0);
            setIsNavigating(true);
          }}
          className="mt-3 bg-black text-white px-10 py-3 rounded-full 
                     shadow-lg text-lg font-bold"
        >
          START
        </button>
      </div>

    </div>
  );
};

export default RoutePreview;

import { useLocation, useNavigate } from "react-router-dom";
import logo from "@/assets/logo.png";
import { User } from "lucide-react";
import { useLiveBuses } from "@/hooks/useLiveBuses";

const TripOptionSelector = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { buses: liveBuses, lastUpdate } = useLiveBuses(true);

  const from = location.state?.from || "";
  const to = location.state?.to || "";

  // Handle navigation separately for bus and route
  const handleSelect = (type: "bus" | "route") => {
    if (type === "bus") {
      navigate("/bus-routes", {
        state: { from, to, mode: "bus" },
      });
    } else {
      navigate("/route-preview", {
        state: { from, to },
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-white relative flex flex-col items-center p-6">

      {/* ---------- BACK BUTTON (TOP LEFT) ---------- */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 w-12 h-12 bg-white border border-gray-400 rounded-full 
                   shadow flex items-center justify-center text-black text-2xl font-bold z-50"
      >
        ←
      </button>

      {/* ---------- TOP RIGHT BUTTONS ---------- */}
      <div className="absolute top-6 right-6 flex flex-col items-center gap-4 z-20">
        <button className="w-14 h-14 bg-white border border-gray-400 rounded-full shadow-xl flex items-center justify-center">
          <User size={30} className="text-black" />
        </button>

        <button
          onClick={() => navigate("/chatbot")}
          className="w-20 h-14 bg-white border border-gray-400 rounded-xl shadow-xl flex flex-col items-center justify-center"
        >
          <span className="text-black text-sm font-bold" style={{ fontFamily: "Fredoka One" }}>
            Any
          </span>
          <span className="text-black text-sm font-bold" style={{ fontFamily: "Fredoka One" }}>
            Help?
          </span>
        </button>
      </div>

      {/* ---------- BACKGROUND WATERMARK ---------- */}
      <img
        src={logo}
        className="absolute opacity-10 w-2/4 top-1/4 left-1/2 -translate-x-1/2 pointer-events-none"
        alt="bg"
      />

      {/* ---------- TITLE ---------- */}
      <h1
        className="text-4xl font-bold text-black mt-10 text-left w-full"
        style={{ fontFamily: "Fredoka One, cursive" }}
      >
        Let’s <br /> Travel
      </h1>

      {/* ---------- MAIN OPTIONS ---------- */}
      <div className="flex flex-col items-center gap-16 mt-20">

        {/* BUSES BUTTON */}
        <button
          onClick={() => handleSelect("bus")}
          className="w-60 h-60 rounded-full bg-gray-200 shadow-xl flex items-center justify-center hover:bg-gray-300 transition text-black text-2xl font-bold"
          style={{ fontFamily: "Fredoka One" }}
        >
          Buses
        </button>

        {/* ROUTE BUTTON */}
        <button
          onClick={() => handleSelect("route")}
          className="w-60 h-60 rounded-full bg-gray-200 shadow-xl flex items-center justify-center hover:bg-gray-300 transition text-black text-2xl font-bold"
          style={{ fontFamily: "Fredoka One" }}
        >
          Route
        </button>
      </div>
    </div>
  );
};

export default TripOptionSelector;
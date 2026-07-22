import { useNavigate, useLocation } from "react-router-dom";
import logo from "@/assets/logo.png";
import { User, ArrowLeft } from "lucide-react";

/**
 * MapPlaceholder - same placeholder, replace later with real map
 */
const MapPlaceholder = ({ from, to, highlight }: { from?: string; to?: string; highlight?: boolean }) => {
  return (
    <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/Openstreetmap_map.png/640px-Openstreetmap_map.png')] bg-cover bg-center relative">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <img src={logo} alt="logo" className="opacity-8 w-48" />
      </div>

      {highlight && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M10 20 C 30 30, 70 70, 90 80" stroke="#0ea5e9" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const BusDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bus, busList = [], mode } = (location.state as any) || {};

  if (!bus) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-500">No bus selected</p>
          <button className="mt-4 px-6 py-2 bg-black text-white rounded-full" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const formatTimeA = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) return `${hrs} Hrs`;
    return `${hrs} Hrs + ${mins} Mins`;
  };

  return (
    <div className="min-h-screen w-full bg-white relative">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 w-12 h-12 bg-white border border-gray-300 rounded-full shadow flex items-center justify-center z-50"
      >
        <ArrowLeft className="w-5 h-5 text-black" />
      </button>

      {/* Top-right */}
      <div className="absolute top-6 right-6 flex flex-col items-center gap-4 z-50">
        <button className="w-14 h-14 bg-white border border-gray-300 rounded-full shadow flex items-center justify-center">
          <User className="w-6 h-6 text-black" />
        </button>

        <button
          onClick={() => navigate("/chatbot")}
          className="w-20 h-14 bg-white border border-gray-300 rounded-xl shadow flex flex-col items-center justify-center"
        >
          <span className="text-sm font-semibold">Any</span>
          <span className="text-sm font-semibold">Help?</span>
        </button>
      </div>

      {/* Map */}
      <div className="w-full h-80 bg-gray-200 overflow-hidden relative">
        <MapPlaceholder from={bus?.from} to={bus?.to} highlight />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/60 px-6 py-3 rounded-full shadow text-black font-bold text-lg">
          {mode === "cost" ? "Cheapest" : "Fastest"}
        </div>
      </div>

      {/* Grey info sheet */}
      <div className="w-full mt-[-20px] bg-gray-200 rounded-t-3xl p-6 pb-20 relative z-10 shadow-inner">
        {/* single bus card style matching your UI */}
        <div className="bg-white rounded-xl p-4 shadow flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="text-lg font-bold">??</div>
            <div>
              <div className="font-semibold text-lg">{bus.number}</div>
              <div className="text-sm text-gray-600">{bus.route || `${bus.from || ""} ? ${bus.to || ""}`}</div>
            </div>
          </div>

          <div className="text-right">
            <div className="font-bold text-lg">{mode === "cost" ? `Rs.${bus.cost}` : formatTimeA(bus.timeMinutes)}</div>
            <div className="text-sm text-gray-600">Occupancy</div>
          </div>

          <div className="ml-4 w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center font-bold">
            {bus.occupancy}
          </div>
        </div>

        {/* START button */}
        <div className="mt-4">
          <button
            onClick={() => {
              // placeholder action — later integrate navigation/tracking start
              alert("Navigation / Start triggered (demo)");
            }}
            className="w-full bg-black text-white py-3 rounded-full font-bold"
          >
            START
          </button>
        </div>

        {/* optional: quick list of other buses (smaller) */}
        {Array.isArray(busList) && busList.length > 0 && (
          <div className="mt-6 space-y-3">
            {busList.slice(0, 4).map((b: any, i: number) => (
              <div key={b.id || i} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg shadow">
                <div className="flex items-center gap-3">
                  <div className="text-sm font-semibold">{b.number}</div>
                </div>
                <div className="text-sm text-gray-700">{mode === "cost" ? `Rs.${b.cost}` : formatTimeA(b.timeMinutes)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusDetails;
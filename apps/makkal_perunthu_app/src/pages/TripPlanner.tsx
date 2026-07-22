import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mic, User } from "lucide-react";
import logo from "@/assets/logo.png";
import { useLiveBuses } from "@/hooks/useLiveBuses";

const TripPlanner = () => {
  const navigate = useNavigate();
  const { buses: liveBuses, lastUpdate } = useLiveBuses(true);

  const [fromPlace, setFromPlace] = useState("");
  const [toPlace, setToPlace] = useState("");

  const recentPlaces = [
    "5",
    "3",
    "35",
    "24",
    "14",
  ];

  const showGo = fromPlace.trim() !== "" && toPlace.trim() !== "";

  const handleGo = () => {
    navigate("/trip-options", {
      state: { from: fromPlace, to: toPlace },
    });
  };

  return (
    <div className="min-h-screen w-full bg-white relative flex flex-col items-center justify-start p-6">

      {/* ---------- BACK BUTTON (TOP LEFT) ---------- */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 w-12 h-12 bg-white border border-gray-400 rounded-full 
                   shadow flex items-center justify-center text-black text-2xl font-bold z-50"
      >
        ←
      </button>

      {/* ---------- TOP RIGHT FLOATING BUTTONS ---------- */}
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

      {/* ---------- MAIN CENTER CONTAINER ---------- */}
      <div className="flex flex-col items-center w-full max-w-lg mt-16">

        <h1
          className="text-4xl font-bold text-black mb-10 text-center leading-tight"
          style={{ fontFamily: "Fredoka One, cursive" }}
        >
          Let’s <br /> Travel
        </h1>

        {/* INPUT FIELDS */}
        <div className="flex flex-col gap-6 w-full items-center">

          <div className="bg-gray-200 p-4 rounded-full flex items-center shadow-inner w-full max-w-md">
            <span className="text-black text-lg mr-3" style={{ fontFamily: "Fredoka One" }}>
              From :
            </span>

            <Input
              value={fromPlace}
              onChange={(e) => setFromPlace(e.target.value)}
              className="flex-1 bg-gray-200 border-none focus-visible:ring-0 text-black"
            />

            <Mic className="text-black ml-3" />
          </div>

          <div className="bg-gray-200 p-4 rounded-full flex items-center shadow-inner w-full max-w-md">
            <span className="text-black text-lg mr-3" style={{ fontFamily: "Fredoka One" }}>
              To :
            </span>

            <Input
              value={toPlace}
              onChange={(e) => setToPlace(e.target.value)}
              className="flex-1 bg-gray-200 border-none focus-visible:ring-0 text-black"
            />

            <Mic className="text-black ml-3" />
          </div>
        </div>

        {/* GO BUTTON */}
        {showGo && (
          <button
            onClick={handleGo}
            className="mt-6 bg-black text-white px-10 py-3 rounded-full shadow-lg text-lg font-bold"
            style={{ fontFamily: "Fredoka One" }}
          >
            GO
          </button>
        )}

        {/* ---------- SUGGESTION BOX ---------- */}
        <div className="mt-12 relative w-full max-w-md flex justify-center">

          {/* ⭐ UPDATED LOGO – Bigger + More Visible */}
          <img
            src={logo}
            className="absolute inset-0 w-[150%] opacity-10 object-contain scale-[2.5] pointer-events-none"
            alt="bg"
          />

          <div className="bg-gray-200/70 p-6 rounded-xl shadow-inner w-full relative z-10">
            <h2
              className="text-xl text-center mb-4 text-black"
              style={{ fontFamily: "Fredoka One" }}
            >
              Recent / Suggestion
            </h2>

            <div className="flex flex-col gap-3">
              {recentPlaces.map((place) => (
                <Card
                  key={place}
                  className="p-3 cursor-pointer bg-white hover:bg-gray-100 transition-all border text-black"
                  onClick={() => {
                    if (!fromPlace) setFromPlace(place);
                    else if (!toPlace) setToPlace(place);
                  }}
                >
                  {place}
                </Card>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TripPlanner;
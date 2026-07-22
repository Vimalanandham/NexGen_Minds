import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { HelpCircle, Send, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CustomMiniWorldMap from "@/components/ui/CustomMiniWorldMap";
import { useLiveBuses } from "@/hooks/useLiveBuses";

const Map = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { buses: liveBuses, lastUpdate } = useLiveBuses(true);

  const [playerStop, setPlayerStop] = useState<number | null>(null);
  const [playerPosition, setPlayerPosition] = useState<{ x: number; y: number } | null>(null);

  const user = { email: "demo@makkalperunthu.com" };

  /* 🔴 STRICT ROUTE GUARD */
  useEffect(() => {
    const stopParam = searchParams.get("stop");

    if (stopParam) {
      const stopId = parseInt(stopParam);
      setPlayerStop(stopId);
      setPlayerPosition(stopIdToPosition(stopId));

      toast({
        title: "Welcome!",
        description: `You're at Bus Stop ${stopId}`,
      });
      return;
    }

    // No stop in URL → try localStorage
    const pendingStop = localStorage.getItem("pendingStopId");

    if (pendingStop) {
      localStorage.removeItem("pendingStopId");
      navigate(`/map?stop=${pendingStop}`, { replace: true });
      return;
    }

    // 🚫 INVALID ACCESS — map without stop is forbidden
    navigate("/auth", { replace: true });
  }, [searchParams, navigate, toast]);

  /* 🔴 LIVE PLAYER POSITION UPDATES */
  useEffect(() => {
    const handler = (e: any) => {
      if (e.detail?.position) {
        setPlayerPosition(e.detail.position);
      }
    };

    window.addEventListener("player-moved", handler);
    return () => window.removeEventListener("player-moved", handler);
  }, []);

  const handleSignOut = () => {
    toast({ title: "Signed out" });
    navigate("/auth", { replace: true });
  };

  if (!playerStop || !playerPosition) return null;

  return (
    <div className="fixed inset-0 overflow-hidden bg-gray-200">
      <CustomMiniWorldMap playerPosition={playerPosition} />

      {/* RIGHT FLOATING PANEL */}
      <div className="absolute right-5 top-5 flex flex-col items-center gap-4 z-20">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-14 h-14 bg-white rounded-full shadow-xl border flex items-center justify-center">
              <Avatar className="w-12 h-12">
                <AvatarFallback className="bg-black text-white text-xl">U</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled className="text-xs">
              {user.email}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          onClick={() => navigate("/trip-planner")}
          className="w-24 h-16 bg-white rounded-xl border shadow-xl flex flex-col items-center justify-center"
        >
          <Send size={18} />
          <span className="text-sm font-bold">Let's Travel</span>
        </button>

        <button
          onClick={() => navigate("/chatbot")}
          className="w-24 h-16 bg-white rounded-xl border shadow-xl flex flex-col items-center justify-center"
        >
          <HelpCircle size={20} />
          <span className="text-sm font-bold">Any Help?</span>
        </button>
      </div>
    </div>
  );
};

const stopIdToPosition = (stopId: number) => {
  const cellSize = 150;
  const row = Math.floor((stopId - 1) / 7);
  const col = (stopId - 1) % 7;
  return { x: col * cellSize + cellSize / 2, y: row * cellSize + cellSize / 2 };
};

export default Map;

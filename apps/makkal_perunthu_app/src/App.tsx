import { Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

/* -------------------- PAGES -------------------- */
import Splash from "./pages/Splash";
import Auth from "./pages/Auth";
import Map from "./pages/Map";
import TripPlanner from "./pages/TripPlanner";
import TripOptionSelector from "./pages/TripOptionSelector";
import BusRoutes from "./pages/BusRoutes";
import BusDetails from "./pages/BusDetails";
import RoutePreview from "./pages/RoutePreview";
import Chatbot from "./pages/Chatbot";
import NotFound from "./pages/NotFound";
import Debug from "./pages/Debug";
import LiveBusesList from "./pages/LiveBusesList";

/* -------------------- QUERY CLIENT -------------------- */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={100}>
        <Toaster />
        <Sonner />

        <Routes>
          {/* PUBLIC */}
          <Route path="/" element={<Splash />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/debug" element={<Debug />} />

          {/* CORE FLOW */}
          <Route path="/map" element={<Map />} />
          <Route path="/trip-planner" element={<TripPlanner />} />
          <Route path="/trip-options" element={<TripOptionSelector />} />
          <Route path="/route-preview" element={<RoutePreview />} />

          {/* BUS INFO */}
          <Route path="/bus-routes" element={<BusRoutes />} />
          <Route path="/bus-details" element={<BusDetails />} />
          <Route path="/live-buses" element={<LiveBusesList />} />

          {/* AI CHAT */}
          <Route path="/chatbot" element={<Chatbot />} />

          {/* FALLBACK */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

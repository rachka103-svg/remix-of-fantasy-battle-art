import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GameLoadingScreen } from "@/components/GameLoadingScreen";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Gallery from "./pages/Gallery";
import GenerateCharacters from "./pages/GenerateCharacters";
import Admin from "./pages/Admin";
import Summon from "./pages/Summon";
import Team from "./pages/Team";
import Battle from "./pages/Battle";
import Campaign from "./pages/Campaign";
import Arena from "./pages/Arena";
import Events from "./pages/Events";
import Leaderboard from "./pages/Leaderboard";
import Shop from "./pages/Shop";
import NotFound from "./pages/NotFound";
import EquipmentGacha from "./pages/EquipmentGacha";

const queryClient = new QueryClient();


const App = () => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        {isLoading && <GameLoadingScreen onLoadComplete={() => setIsLoading(false)} />}
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/generate" element={<GenerateCharacters />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/summon" element={<Summon />} />
            <Route path="/team" element={<Team />} />
            <Route path="/battle" element={<Battle />} />
            <Route path="/campaign" element={<Campaign />} />
            <Route path="/arena" element={<Arena />} />
            <Route path="/events" element={<Events />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/equipment-gacha" element={<EquipmentGacha />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GameLoadingScreen } from "@/components/GameLoadingScreen";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DebugMenu } from "@/components/DebugMenu";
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
            
            {/* Protected game routes */}
            <Route path="/gallery" element={<ProtectedRoute><Gallery /></ProtectedRoute>} />
            <Route path="/generate" element={<ProtectedRoute><GenerateCharacters /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
            <Route path="/summon" element={<ProtectedRoute><Summon /></ProtectedRoute>} />
            <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
            <Route path="/battle" element={<ProtectedRoute><Battle /></ProtectedRoute>} />
            <Route path="/campaign" element={<ProtectedRoute><Campaign /></ProtectedRoute>} />
            <Route path="/arena" element={<ProtectedRoute><Arena /></ProtectedRoute>} />
            <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
            <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
            <Route path="/shop" element={<ProtectedRoute><Shop /></ProtectedRoute>} />
            <Route path="/equipment-gacha" element={<ProtectedRoute><EquipmentGacha /></ProtectedRoute>} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <DebugMenu />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;

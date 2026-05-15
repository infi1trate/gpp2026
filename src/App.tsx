import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SoundProvider } from "@/contexts/SoundContext";
import Index from "./pages/Index.tsx";
// MoltoBenny is a 660-LOC AI assistant that only opens on user request.
// Lazy-load to keep it out of the initial mobile JS bundle.
const MoltoBenny = lazy(() => import("./components/MoltoBenny.tsx"));
import Gallery from "./pages/Gallery.tsx";
import NotFound from "./pages/NotFound.tsx";
import PartnerPage from "./pages/PartnerPage.tsx";
import { preloadRsvpEvents } from "@/lib/rsvpEvents";
import { initAnalytics, RouteTracker } from "@/lib/analytics";

const queryClient = new QueryClient();

// Warm the RSVP event cache on app boot so the first city card opens instantly.
preloadRsvpEvents();
// Initialize PostHog analytics as early as possible.
initAnalytics();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SoundProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteTracker />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/partners/:slug" element={<PartnerPage />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Suspense fallback={null}>
            <MoltoBenny hideLauncher />
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </SoundProvider>
  </QueryClientProvider>
);

export default App;

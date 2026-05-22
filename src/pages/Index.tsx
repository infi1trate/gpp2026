import { useEffect, lazy, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";
import PizzaCounterToast from "@/components/PizzaCounterToast";
import PizzaSharePrompt from "@/components/PizzaSharePrompt";
// Below-the-fold / milestone-gated heavy modals: lazy to shrink initial JS
// parse cost on mobile (each is 400-1200 LOC + framer-motion + sprite imports).
// They never render at first paint — gated by pizza-counter milestones.
const PizzaBlastBonus = lazy(() => import("@/components/PizzaBlastBonus"));
const SkyDrop = lazy(() => import("@/components/SkyDrop"));
const StreakLeaderboard = lazy(() => import("@/components/StreakLeaderboard"));
const StackTheParty = lazy(() => import("@/components/StackTheParty"));
const FinaleOverlay = lazy(() => import("@/components/FinaleOverlay"));
import { PizzaCounterProvider } from "@/contexts/PizzaCounterContext";
import { ModalOrchestratorProvider } from "@/contexts/ModalOrchestratorContext";
import { preloadAudio } from "@/lib/audioPreloader";

import StatsSection from "@/components/StatsSection";
import LiveBroadcastSection from "@/components/LiveBroadcastSection";
import StorySection from "@/components/StorySection";
import PullQuote from "@/components/editorial/PullQuote";
import FullWidthEmphasis from "@/components/editorial/FullWidthEmphasis";
import CityFinder from "@/components/CityFinder";
import GalleryPreviewSection from "@/components/GalleryPreviewSection";
import PartnersSection from "@/components/PartnersSection";
import AboutPizzaDaoSection from "@/components/AboutPizzaDaoSection";
import HostSection from "@/components/HostSection";
import MerchPreorderSection from "@/components/MerchPreorderSection";
import Footer from "@/components/Footer";
import { useCartSync } from "@/hooks/useCartSync";

const Index = () => {
  useCartSync();
  useEffect(() => {
    const run = () => preloadAudio();
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number };
    if (typeof w.requestIdleCallback === "function") {
      w.requestIdleCallback(run, { timeout: 1500 });
    } else {
      const t = setTimeout(run, 800);
      return () => clearTimeout(t);
    }
  }, []);

  return (
    <ModalOrchestratorProvider>
      <PizzaCounterProvider>
        <Helmet>
          <title>Global Pizza Party 2026 — Free pizza in 460+ cities, May 22</title>
          <meta name="description" content="Find your city and RSVP to the Global Pizza Party 2026 by PizzaDAO — free pizza events in 460+ cities celebrating Bitcoin Pizza Day on May 22, 2026." />
          <link rel="canonical" href="https://globalpizza.party/" />
          <meta property="og:title" content="Global Pizza Party 2026 — Free pizza in 460+ cities" />
          <meta property="og:description" content="Find your city and RSVP to a free Global Pizza Party event on May 22, 2026 — the worldwide celebration of Bitcoin Pizza Day." />
          <meta property="og:url" content="https://globalpizza.party/" />
          <meta property="og:type" content="website" />
        </Helmet>
        <div className="min-h-screen bg-background relative overflow-x-hidden">
          <FloatingClouds />
          <FallingPizzaBoxes />
          <Header />
          <HeroSection />
          
          {/* Stats — centered, compact */}
          <StatsSection />

          {/* Live 24-hour broadcast */}
          <LiveBroadcastSection />

          {/* Unified story — narrative + timeline */}
          <StorySection />


          {/* Merch pre-order — collectible campaign drop */}
          <MerchPreorderSection />

          {/* Partners */}
          <PartnersSection />

          {/* About PizzaDAO — community context */}
          <AboutPizzaDaoSection />

          {/* Full-width emphasis — the mission statement */}
          <FullWidthEmphasis
            accent="May 22, 2026"
            headline="This year, we go bigger"
            body="Live music. Local pizzerias. Rooftops, parks, and plazas in every time zone. Find your city and join the party."
          />

          {/* City finder */}
          <CityFinder />

          {/* Gallery — full-width visual break */}
          <GalleryPreviewSection />

          {/* Host — right-heavy with generous padding */}
          <HostSection />

          <Footer />
          <PizzaCounterToast />
          <PizzaSharePrompt />
          {/* Suspense fallback={null} preserves the existing "mounted but invisible
              until milestone" semantics — these components self-gate on phase. */}
          <Suspense fallback={null}>
            <PizzaBlastBonus />
            <SkyDrop />
            <StackTheParty />
            <StreakLeaderboard />
            <FinaleOverlay />
          </Suspense>
        </div>
      </PizzaCounterProvider>
    </ModalOrchestratorProvider>
  );
};

export default Index;

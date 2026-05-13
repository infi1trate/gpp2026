import { useEffect } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";
import PizzaCounterToast from "@/components/PizzaCounterToast";
import PizzaSharePrompt from "@/components/PizzaSharePrompt";
import PizzaBlastBonus from "@/components/PizzaBlastBonus";
import SkyDrop from "@/components/SkyDrop";
import StreakLeaderboard from "@/components/StreakLeaderboard";
import StackTheParty from "@/components/StackTheParty";
import { PizzaCounterProvider } from "@/contexts/PizzaCounterContext";
import { ModalOrchestratorProvider } from "@/contexts/ModalOrchestratorContext";
import { preloadAudio } from "@/lib/audioPreloader";

import StatsSection from "@/components/StatsSection";
import StorySection from "@/components/StorySection";
import PullQuote from "@/components/editorial/PullQuote";
import FullWidthEmphasis from "@/components/editorial/FullWidthEmphasis";
import CityFinder from "@/components/CityFinder";
import GalleryPreviewSection from "@/components/GalleryPreviewSection";
import PartnersSection from "@/components/PartnersSection";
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
        <div className="min-h-screen bg-background relative overflow-x-hidden">
          <FloatingClouds />
          <FallingPizzaBoxes />
          <Header />
          <HeroSection />
          
          {/* Stats — centered, compact */}
          <StatsSection />

          {/* Unified story — narrative + timeline */}
          <StorySection />

          {/* Merch pre-order — collectible campaign drop */}
          <MerchPreorderSection />

          {/* Partners */}
          <PartnersSection />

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
          <PizzaBlastBonus />
          <SkyDrop />
          <StackTheParty />
          <StreakLeaderboard />
        </div>
      </PizzaCounterProvider>
    </ModalOrchestratorProvider>
  );
};

export default Index;

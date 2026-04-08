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
import { PizzaCounterProvider } from "@/contexts/PizzaCounterContext";
import { ModalOrchestratorProvider } from "@/contexts/ModalOrchestratorContext";
import { preloadAudio } from "@/lib/audioPreloader";

import StatsSection from "@/components/StatsSection";
import AboutSection from "@/components/AboutSection";
import StorySection from "@/components/StorySection";
import PullQuote from "@/components/editorial/PullQuote";
import FullWidthEmphasis from "@/components/editorial/FullWidthEmphasis";
import CityFinder from "@/components/CityFinder";
import GalleryPreviewSection from "@/components/GalleryPreviewSection";
import PartnersSection from "@/components/PartnersSection";
import HostSection from "@/components/HostSection";
import Footer from "@/components/Footer";

const Index = () => {
  useEffect(() => {
    const handler = () => { preloadAudio(); window.removeEventListener("pointerdown", handler); };
    window.addEventListener("pointerdown", handler, { once: true });
    return () => window.removeEventListener("pointerdown", handler);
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

          {/* About — left-aligned editorial block */}
          <AboutSection />

          {/* Pull quote — centered breathing room */}
          <PullQuote
            quote="10,000 BTC for two pizzas. The most expensive meal in history became the most generous movement on Earth."
            attribution="The Bitcoin Pizza Legend"
          />

          {/* Story timeline — wide */}
          <StorySection />

          {/* Full-width emphasis — the mission statement */}
          <FullWidthEmphasis
            accent="May 22, 2026"
            headline="The biggest decentralized pizza party on Earth"
            body="Every year, thousands gather in hundreds of cities to celebrate the moment Bitcoin became real. Free pizza, live music, and community — no tickets, no gates, just people."
          />

          {/* City finder */}
          <CityFinder />

          {/* Gallery — full-width visual break */}
          <GalleryPreviewSection />

          {/* Host — right-heavy with generous padding */}
          <HostSection />

          {/* Partners */}
          <PartnersSection />

          <Footer />
          <PizzaCounterToast />
          <PizzaSharePrompt />
          <PizzaBlastBonus />
          <SkyDrop />
          <StreakLeaderboard />
        </div>
      </PizzaCounterProvider>
    </ModalOrchestratorProvider>
  );
};

export default Index;

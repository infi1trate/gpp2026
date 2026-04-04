import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";
import PizzaCounterToast from "@/components/PizzaCounterToast";
import PizzaSharePrompt from "@/components/PizzaSharePrompt";
import PizzaBlastBonus from "@/components/PizzaBlastBonus";
import StreakLeaderboard from "@/components/StreakLeaderboard";
import { PizzaCounterProvider } from "@/contexts/PizzaCounterContext";

import StatsSection from "@/components/StatsSection";
import StorySection from "@/components/StorySection";
import CityFinder from "@/components/CityFinder";
import GalleryPreviewSection from "@/components/GalleryPreviewSection";
import PartnersSection from "@/components/PartnersSection";
import HostSection from "@/components/HostSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <PizzaCounterProvider>
      <div className="min-h-screen bg-background relative overflow-x-hidden">
        <FloatingClouds />
        <FallingPizzaBoxes />
        <Header />
        <HeroSection />
        
        <StatsSection />
        <StorySection />
        <CityFinder />
        <GalleryPreviewSection />
        <HostSection />
        <PartnersSection />
        <Footer />
        <PizzaCounterToast />
        <PizzaSharePrompt />
        <PizzaBlastBonus />
        <StreakLeaderboard />
      </div>
    </PizzaCounterProvider>
  );
};

export default Index;

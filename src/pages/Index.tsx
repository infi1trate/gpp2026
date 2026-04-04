import { lazy, Suspense } from "react";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";
import PizzaCounterToast from "@/components/PizzaCounterToast";
import PizzaSharePrompt from "@/components/PizzaSharePrompt";
import PizzaBlastBonus from "@/components/PizzaBlastBonus";
import { PizzaCounterProvider } from "@/contexts/PizzaCounterContext";

const StatsSection = lazy(() => import("@/components/StatsSection"));
const StorySection = lazy(() => import("@/components/StorySection"));
const CityFinder = lazy(() => import("@/components/CityFinder"));
const PartnersSection = lazy(() => import("@/components/PartnersSection"));
const Footer = lazy(() => import("@/components/Footer"));

const Index = () => {
  return (
    <PizzaCounterProvider>
      <div className="min-h-screen bg-background relative overflow-x-hidden">
        <FloatingClouds />
        <FallingPizzaBoxes />
        <Header />
        <HeroSection />
        
        <Suspense fallback={null}>
          <StatsSection />
          <StorySection />
          <CityFinder />
          <PartnersSection />
          <Footer />
        </Suspense>
        <PizzaCounterToast />
        <PizzaSharePrompt />
        <PizzaBlastBonus />
      </div>
    </PizzaCounterProvider>
  );
};

export default Index;

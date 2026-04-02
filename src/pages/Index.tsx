import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";
import PizzaCounterToast from "@/components/PizzaCounterToast";
import PizzaSharePrompt from "@/components/PizzaSharePrompt";
import { PizzaCounterProvider } from "@/contexts/PizzaCounterContext";

import StatsSection from "@/components/StatsSection";
import StorySection from "@/components/StorySection";
import CityFinder from "@/components/CityFinder";
import PartnersSection from "@/components/PartnersSection";
import Footer from "@/components/Footer";

const Index = () => { // v2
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
        <PartnersSection />
        <Footer />
        <PizzaCounterToast />
        <PizzaSharePrompt />
      </div>
    </PizzaCounterProvider>
  );
};

export default Index;

import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";

import StatsSection from "@/components/StatsSection";
import StorySection from "@/components/StorySection";
import CityFinder from "@/components/CityFinder";
import PartnersSection from "@/components/PartnersSection";
import Footer from "@/components/Footer";

const Index = () => { // v2
  return (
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
    </div>
  );
};

export default Index;

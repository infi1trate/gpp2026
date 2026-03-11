import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import FloatingClouds from "@/components/FloatingClouds";
import FallingPizzaBoxes from "@/components/FallingPizzaBoxes";
import CityMarquee from "@/components/CityMarquee";
import StatsSection from "@/components/StatsSection";
import StorySection from "@/components/StorySection";
import SectionDivider from "@/components/SectionDivider";
import CityFinder from "@/components/CityFinder";
import MerchSection from "@/components/MerchSection";
import PartnersSection from "@/components/PartnersSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background relative">
      <FloatingClouds />
      <FallingPizzaBoxes />
      <Header />
      <HeroSection />
      <CityMarquee />
      <StatsSection />
      <SectionDivider />
      <StorySection />
      <SectionDivider variant="cloud" />
      <CityFinder />
      <SectionDivider variant="cloud" flip />
      <MerchSection />
      <SectionDivider variant="cloud" />
      <PartnersSection />
      <Footer />
    </div>
  );
};

export default Index;

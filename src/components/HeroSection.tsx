import { useState } from "react";
import { motion } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import Confetti from "./Confetti";
import GlobeCanvas from "./globe/GlobeCanvas";
import CityModal from "./globe/CityModal";
import { GlobeCity } from "./globe/globeData";

const HeroSection = () => {
  const [selectedCity, setSelectedCity] = useState<GlobeCity | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleSelectCity = (city: GlobeCity) => {
    setSelectedCity(city);
    setModalOpen(true);
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden pt-20 pb-8 md:pt-24">
      {/* Background confetti */}
      <Confetti />

      {/* Radial spotlight behind content */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 45%, hsla(199,78%,92%,0.6) 0%, transparent 100%)",
        }}
      />

      {/* ── Content layer ── */}
      <div className="relative z-[10] flex flex-col items-center text-center w-full max-w-5xl mx-auto px-4">
        {/* PizzaDAO presents eyebrow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center gap-2 mb-3"
        >
          <img
            src={pizzadaoLogo}
            alt="PizzaDAO"
            className="h-5 md:h-7 w-auto"
          />
          <span className="font-hub text-xs md:text-sm text-primary-foreground/70 tracking-[0.35em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Headline lockup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <h1 className="font-hub-display text-primary-foreground leading-[0.82]">
            <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight">
              GLOBAL
            </span>
            <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-8xl">
              PIZZA PARTY
            </span>
          </h1>
        </motion.div>

        {/* Date */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="font-hub-display text-xl sm:text-2xl md:text-3xl text-primary mt-2 tracking-tight"
        >
          MAY 22 · 2026
        </motion.p>

        {/* Globe container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.6, ease: "easeOut" }}
          className="relative w-full mt-4"
          style={{ height: "min(55vh, 520px)" }}
        >
          {/* Pizza bus – small supporting element */}
          <motion.img
            alt="Pizza balloon bus"
            src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
            className="absolute -top-4 -right-2 md:right-8 lg:right-16 w-24 sm:w-28 md:w-36 z-20 drop-shadow-xl animate-truck-drift"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1.2 }}
          />

          {/* Helper text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-muted-foreground/70 font-body z-20"
          >
            Drag to spin · Click a city to explore
          </motion.p>

          {/* 3D Globe */}
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />
        </motion.div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="flex flex-col sm:flex-row gap-3 mt-4"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3.5 font-display font-bold text-primary-foreground text-base hover:scale-105 transition-transform shadow-lg"
          >
            Find Your Party 🍕
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-8 py-3.5 font-display font-bold text-secondary-foreground text-base border-2 border-border hover:scale-105 transition-transform"
          >
            Host a Party 🎉
          </a>
        </motion.div>
      </div>

      {/* City detail modal */}
      <CityModal
        city={selectedCity}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </section>
  );
};

export default HeroSection;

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
    <section className="relative min-h-screen flex flex-col items-center overflow-hidden">
      <Confetti />

      {/* Soft radial spotlight */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 70% 45% at 50% 38%, hsla(199,78%,94%,0.7) 0%, transparent 100%)",
        }}
      />

      {/* ── Composed hero layout ── */}
      <div className="relative z-[10] flex flex-col items-center w-full max-w-6xl mx-auto px-4 pt-20 md:pt-24">

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center gap-2.5 mb-3"
        >
          <img src={pizzadaoLogo} alt="PizzaDAO" className="h-5 md:h-6 w-auto" />
          <span className="font-hub text-[11px] md:text-xs text-primary-foreground/60 tracking-[0.4em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Title lockup — compact */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="text-center mb-0"
        >
          <h1 className="font-hub-display text-primary-foreground leading-[0.82] tracking-tight">
            <span className="block text-[2.6rem] sm:text-5xl md:text-6xl lg:text-[4.5rem]">
              GLOBAL
            </span>
            <span className="block text-[3.2rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] -mt-1">
              PIZZA PARTY
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="font-hub-display text-lg sm:text-xl md:text-2xl text-primary mt-2 tracking-tight"
          >
            MAY 22 · 2026
          </motion.p>
        </motion.div>

        {/* ── Globe — the main centerpiece ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.93 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
          className="relative w-full flex-1"
          style={{ height: "min(72vh, 680px)" }}
        >
          {/* Bus — ambient looping element */}
          <motion.div
            className="absolute -top-8 left-0 w-full h-12 z-[5] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5, delay: 1.1 }}
          >
            <img
              alt="Pizza balloon bus"
              src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
              className="absolute w-12 sm:w-14 md:w-16 drop-shadow-md animate-bus-cruise"
            />
          </motion.div>

          {/* Globe */}
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />

          {/* Helper text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2 }}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] text-muted-foreground/50 font-body tracking-wide z-20"
          >
            Drag to explore · Click a city
          </motion.p>
        </motion.div>

        {/* ── CTAs ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="flex flex-col sm:flex-row items-center gap-3 mt-1 pb-8"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 font-display font-bold text-[15px] transition-all hover:scale-105 active:scale-[0.98]"
            style={{
              background: "hsl(var(--primary))",
              color: "hsl(var(--primary-foreground))",
              boxShadow: "0 6px 20px -4px hsla(5, 85%, 50%, 0.3)",
            }}
          >
            Explore the Map
            <span className="text-base">🌍</span>
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 font-display font-bold text-[15px] border-2 transition-all hover:scale-105 active:scale-[0.98]"
            style={{
              background: "hsl(var(--secondary))",
              color: "hsl(var(--secondary-foreground))",
              borderColor: "hsl(var(--border))",
            }}
          >
            Host a Party
            <span className="text-base">🍕</span>
          </a>
        </motion.div>
      </div>

      {/* City modal */}
      <CityModal
        city={selectedCity}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </section>
  );
};

export default HeroSection;

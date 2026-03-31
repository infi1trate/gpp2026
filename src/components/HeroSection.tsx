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
    <section className="relative min-h-screen flex flex-col items-center overflow-x-clip">
      <Confetti />

      {/* Soft radial spotlight */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% 45%, hsla(199,78%,94%,0.6) 0%, transparent 100%)",
        }}
      />

      {/* ── Composed hero layout ── */}
      <div className="relative z-[10] flex flex-col items-center w-full max-w-7xl mx-auto px-4 pt-16 md:pt-20">

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center gap-2.5 mb-2"
        >
          <img src={pizzadaoLogo} alt="PizzaDAO" className="h-5 md:h-6 w-auto" />
          <span className="font-hub text-[11px] md:text-xs text-primary-foreground/60 tracking-[0.4em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Title lockup */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="text-center"
        >
          <h1 className="font-hub-display text-primary-foreground leading-[0.82] tracking-tight">
            <span className="block text-[2.4rem] sm:text-[3rem] md:text-[3.5rem] lg:text-[4rem]">
              GLOBAL
            </span>
            <span className="block text-[3rem] sm:text-[3.8rem] md:text-[4.5rem] lg:text-[5rem] -mt-1">
              PIZZA PARTY
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="font-hub-display text-base sm:text-lg md:text-xl text-primary mt-1.5 tracking-tight"
          >
            MAY 22 · 2026
          </motion.p>
        </motion.div>

        {/* ── Bus — large ambient looping character ── */}
        <motion.div
          className="absolute top-0 left-0 w-full pointer-events-none z-[5]"
          style={{ height: "min(62vh, 580px)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, delay: 1.1 }}
        >
          <img
            alt="Pizza balloon bus"
            src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
            className="absolute top-2 sm:top-4 w-24 sm:w-32 md:w-40 lg:w-48 drop-shadow-lg animate-bus-cruise"
          />
        </motion.div>

        {/* ── Globe — the main centerpiece ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full mt-2"
          style={{ height: "min(62vh, 580px)" }}
        >
          {/* Globe */}
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />

          {/* Helper text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2 }}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground/40 font-body tracking-wider z-20"
          >
            Drag to explore · Click a city
          </motion.p>
        </motion.div>

        {/* ── CTAs — tight to globe ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3 }}
          className="flex flex-col sm:flex-row items-center gap-3 pb-6"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3 font-display font-bold text-sm transition-all hover:scale-105 active:scale-[0.98]"
            style={{
              background: "hsl(var(--primary))",
              color: "hsl(var(--primary-foreground))",
              boxShadow: "0 6px 20px -4px hsla(5, 85%, 50%, 0.3)",
            }}
          >
            Find Your Party
            <span className="text-base">🌍</span>
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3 font-display font-bold text-sm border-2 transition-all hover:scale-105 active:scale-[0.98]"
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

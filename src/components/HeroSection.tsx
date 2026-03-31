import { useState } from "react";
import { motion } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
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
    <section className="relative flex flex-col items-center" style={{ overflowX: "clip", overflowY: "visible" }}>

      {/* Soft vignette behind globe */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background: "radial-gradient(ellipse 50% 45% at 50% 52%, hsla(199,78%,96%,0.45) 0%, transparent 100%)",
        }}
      />

      {/* ── Hero composition ── */}
      <div className="relative z-[10] flex flex-col items-center w-full max-w-5xl mx-auto px-4 pt-14 md:pt-18">

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex items-center gap-2.5 mb-2"
        >
          <img src={pizzadaoLogo} alt="PizzaDAO" className="h-5 md:h-6 w-auto" />
          <span className="font-hub text-[11px] md:text-xs text-primary-foreground/50 tracking-[0.4em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="text-center mb-1"
        >
          <h1 className="font-hub-display text-primary-foreground leading-[0.85] tracking-tight">
            <span className="block text-[2rem] sm:text-[2.6rem] md:text-[3rem] lg:text-[3.4rem]">
              GLOBAL
            </span>
            <span className="block text-[2.6rem] sm:text-[3.2rem] md:text-[3.8rem] lg:text-[4.2rem]">
              PIZZA PARTY
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="font-hub-display text-sm sm:text-base md:text-lg text-primary mt-1.5 tracking-tight"
          >
            MAY 22 · 2026
          </motion.p>
        </motion.div>

        {/* ── Bus — large ambient character ── */}
        <motion.div
          className="absolute top-0 left-0 w-full pointer-events-none z-[3]"
          style={{ height: "35%" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.85 }}
          transition={{ duration: 2.5, delay: 1.8 }}
        >
          <img
            alt="Pizza balloon bus"
            src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
            className="absolute top-4 sm:top-6 w-[5.5rem] sm:w-[7rem] md:w-[9rem] lg:w-[11rem] drop-shadow-lg animate-bus-cruise"
          />
        </motion.div>

        {/* ── Globe — centerpiece ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-3xl mx-auto"
          style={{ aspectRatio: "1 / 1", maxHeight: "min(56vh, 520px)", marginTop: "0.5rem" }}
        >
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />
        </motion.div>

        {/* Helper text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
          className="text-[10px] text-muted-foreground/40 font-display tracking-[0.2em] uppercase mt-2 mb-4"
        >
          Drag to explore · Click a city
        </motion.p>

        {/* ── CTAs ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-3 pb-12"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-sm bg-primary text-primary-foreground transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] shadow-lg"
          >
            Find Your Party
            <span className="text-base">🌍</span>
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-sm border-2 border-border bg-secondary/60 text-foreground transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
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

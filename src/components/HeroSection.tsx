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
    <section className="relative flex flex-col items-center overflow-x-clip pb-4">

      {/* Soft radial spotlight focused on globe area */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background: [
            "radial-gradient(ellipse 70% 45% at 50% 52%, hsla(199,78%,94%,0.55) 0%, transparent 100%)",
            "radial-gradient(ellipse 40% 30% at 50% 55%, hsla(199,78%,96%,0.3) 0%, transparent 100%)",
          ].join(", "),
        }}
      />

      {/* ── Composed hero layout ── */}
      <div className="relative z-[10] flex flex-col items-center w-full max-w-7xl mx-auto px-4 pt-14 md:pt-16">

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center gap-2.5 mb-1.5"
        >
          <img src={pizzadaoLogo} alt="PizzaDAO" className="h-5 md:h-6 w-auto" />
          <span className="font-hub text-[11px] md:text-xs text-primary-foreground/55 tracking-[0.4em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Title lockup — tighter spacing */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="text-center mb-0"
        >
          <h1 className="font-hub-display text-primary-foreground leading-[0.82] tracking-tight">
            <span className="block text-[2.2rem] sm:text-[2.8rem] md:text-[3.2rem] lg:text-[3.6rem]">
              GLOBAL
            </span>
            <span className="block text-[2.8rem] sm:text-[3.5rem] md:text-[4.2rem] lg:text-[4.6rem] -mt-0.5">
              PIZZA PARTY
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="font-hub-display text-sm sm:text-base md:text-lg text-primary mt-1 tracking-tight"
          >
            MAY 22 · 2026
          </motion.p>
        </motion.div>

        {/* ── Bus — ambient looping accent ── */}
        <motion.div
          className="absolute top-0 left-0 w-full h-full pointer-events-none z-[3]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 2, delay: 1.5 }}
        >
          <img
            alt="Pizza balloon bus"
            src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
            className="absolute top-3 sm:top-5 w-20 sm:w-28 md:w-36 lg:w-44 drop-shadow-md animate-bus-cruise"
          />
        </motion.div>

        {/* ── Globe stage ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full mt-1"
          style={{ height: "min(64vh, 600px)" }}
        >
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />
        </motion.div>

        {/* Helper text — below globe, subtle but readable */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="text-[11px] text-muted-foreground/50 font-display tracking-widest uppercase -mt-3 mb-4"
        >
          Drag to explore · Click a city
        </motion.p>

        {/* ── CTAs ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-3 pb-8"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-9 py-3.5 font-display font-bold text-sm transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              background: "hsl(var(--primary))",
              color: "hsl(var(--primary-foreground))",
              boxShadow: "0 4px 16px -3px hsla(5, 85%, 50%, 0.35)",
            }}
          >
            Find Your Party
            <span className="text-base">🌍</span>
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full px-9 py-3.5 font-display font-bold text-sm border-2 transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              background: "hsla(0, 0%, 100%, 0.6)",
              color: "hsl(var(--foreground))",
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

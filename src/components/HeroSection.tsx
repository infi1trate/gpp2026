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
    <section
      className="relative w-full flex flex-col"
      style={{ height: "100dvh", overflow: "visible" }}
    >
      {/* Soft radial vignette behind globe */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 50% 52%, hsla(199,78%,96%,0.5) 0%, transparent 100%)",
        }}
      />

      {/* ── Bus — large ambient character in upper hero ── */}
      <motion.div
        className="absolute top-0 left-0 w-full pointer-events-none z-[3]"
        style={{ height: "35%" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.9 }}
        transition={{ duration: 2, delay: 1.5 }}
      >
        <img
          alt="Pizza balloon bus"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="absolute top-6 sm:top-8 w-[7rem] sm:w-[9rem] md:w-[12rem] lg:w-[15rem] drop-shadow-lg animate-bus-cruise"
        />
      </motion.div>

      {/* ── Top: eyebrow + title + date ── */}
      <div className="relative z-[10] flex flex-col items-center pt-20 md:pt-24 shrink-0">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex items-center gap-2.5 mb-3"
        >
          <img src={pizzadaoLogo} alt="PizzaDAO" className="h-5 md:h-6 w-auto" />
          <span className="font-hub text-[11px] md:text-xs text-foreground/50 tracking-[0.4em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="text-center"
        >
          <h1 className="font-hub-display leading-[0.85] tracking-tight">
            <span
              className="block text-[2.2rem] sm:text-[2.8rem] md:text-[3.4rem] lg:text-[3.8rem]"
              style={{
                color: "hsl(var(--foreground))",
                textShadow: "0 2px 12px hsla(199, 78%, 96%, 0.6)",
              }}
            >
              GLOBAL
            </span>
            <span
              className="block text-[2.8rem] sm:text-[3.4rem] md:text-[4.2rem] lg:text-[4.8rem]"
              style={{
                color: "hsl(var(--foreground))",
                textShadow: "0 2px 12px hsla(199, 78%, 96%, 0.6)",
              }}
            >
              PIZZA PARTY
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="font-hub-display text-sm sm:text-base md:text-lg tracking-tight mt-2"
            style={{ color: "hsl(var(--primary))" }}
          >
            MAY 22 · 2026
          </motion.p>
        </motion.div>
      </div>

      {/* ── Center: Globe — fills all remaining vertical space ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-[10] flex-1 min-h-0 w-full"
      >
        <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />
      </motion.div>

      {/* ── Bottom: helper text + CTAs ── */}
      <div className="relative z-[10] flex flex-col items-center shrink-0 pb-6">
        {/* Helper text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
          className="text-xs font-display tracking-[0.15em] uppercase mb-3"
          style={{ color: "hsl(var(--muted-foreground))" }}
        >
          Drag to explore · Click a city
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-sm transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] shadow-lg"
            style={{
              background: "hsl(var(--primary))",
              color: "hsl(var(--primary-foreground))",
              boxShadow: "0 6px 24px hsla(5, 85%, 50%, 0.3)",
            }}
          >
            Find Your Party
            <span className="text-base">🌍</span>
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-sm border-2 transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              borderColor: "hsl(var(--border))",
              background: "hsla(0, 0%, 100%, 0.6)",
              color: "hsl(var(--foreground))",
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

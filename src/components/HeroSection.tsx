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
    <section className="relative flex flex-col items-center overflow-x-clip">

      {/* Layered spotlight — focused on globe center */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background: [
            "radial-gradient(ellipse 65% 50% at 50% 54%, hsla(199,78%,94%,0.5) 0%, transparent 100%)",
            "radial-gradient(ellipse 35% 28% at 50% 56%, hsla(199,78%,97%,0.25) 0%, transparent 100%)",
          ].join(", "),
        }}
      />

      {/* ── Hero composition ── */}
      <div className="relative z-[10] flex flex-col items-center w-full max-w-7xl mx-auto px-4 pt-12 md:pt-14">

        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex items-center gap-2.5 mb-1"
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
          className="text-center"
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
            transition={{ delay: 0.6 }}
            className="font-hub-display text-sm sm:text-base md:text-lg text-primary mt-1 tracking-tight"
          >
            MAY 22 · 2026
          </motion.p>
        </motion.div>

        {/* ── Bus — large ambient character ── */}
        <motion.div
          className="absolute top-0 left-0 w-full h-full pointer-events-none z-[3]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ duration: 2.5, delay: 1.8 }}
        >
          <img
            alt="Pizza balloon bus"
            src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
            className="absolute top-2 sm:top-4 w-28 sm:w-36 md:w-44 lg:w-52 drop-shadow-lg animate-bus-cruise"
          />
        </motion.div>

        {/* ── Globe — centerpiece ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full"
          style={{ height: "min(68vh, 640px)", marginTop: "-0.5rem" }}
        >
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />
        </motion.div>

        {/* Helper text */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
          className="text-[11px] text-muted-foreground/45 font-display tracking-widest uppercase -mt-5 mb-3"
        >
          Drag to explore · Click a city
        </motion.p>

        {/* ── CTAs ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-3 pb-10"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-sm transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              background: "hsl(var(--primary))",
              color: "hsl(var(--primary-foreground))",
              boxShadow: "0 4px 18px -3px hsla(5, 85%, 50%, 0.35)",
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
              background: "hsla(0, 0%, 100%, 0.55)",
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

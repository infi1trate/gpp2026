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

      {/* ── Bus — large signature element cruising across upper hero ── */}
      <motion.div
        className="absolute top-0 left-0 w-full pointer-events-none z-[3]"
        style={{ height: "45%" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.92 }}
        transition={{ duration: 2, delay: 1.5 }}
      >
        <img
          alt="Pizza balloon bus"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="absolute top-8 sm:top-12 md:top-14 w-[14rem] sm:w-[20rem] md:w-[28rem] lg:w-[36rem] drop-shadow-xl animate-bus-cruise"
        />
      </motion.div>

      {/* ── Top: eyebrow + title + date ── */}
      <div className="relative z-[10] flex flex-col items-center pt-28 md:pt-32 lg:pt-36 shrink-0">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex items-center gap-2.5 mb-4"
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
          <h1 className="font-hub-display leading-[0.82] tracking-tight">
            <span
              className="block text-[2.4rem] sm:text-[3rem] md:text-[3.6rem] lg:text-[4.2rem]"
              style={{
                color: "hsl(var(--foreground))",
                textShadow:
                  "0 1px 0 hsla(0,0%,100%,0.5), 0 4px 20px hsla(199, 78%, 92%, 0.7)",
              }}
            >
              GLOBAL
            </span>
            <span
              className="block text-[3rem] sm:text-[3.8rem] md:text-[4.6rem] lg:text-[5.2rem]"
              style={{
                color: "hsl(var(--foreground))",
                textShadow:
                  "0 1px 0 hsla(0,0%,100%,0.5), 0 4px 20px hsla(199, 78%, 92%, 0.7)",
              }}
            >
              PIZZA PARTY
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="font-hub-display text-base sm:text-lg md:text-xl tracking-wide mt-3 font-bold"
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
      <div className="relative z-[10] flex flex-col items-center shrink-0 pb-8 pt-1">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
          className="text-[11px] font-display tracking-[0.2em] uppercase mb-4"
          style={{ color: "hsl(var(--muted-foreground))" }}
        >
          Drag to explore · Click a city
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-3.5"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center gap-2 rounded-full px-12 py-4 font-display font-bold text-[15px] transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              background: "hsl(var(--primary))",
              color: "hsl(var(--primary-foreground))",
              boxShadow:
                "0 8px 28px hsla(5, 85%, 50%, 0.35), 0 2px 6px hsla(5, 85%, 50%, 0.15)",
            }}
          >
            Find Your Party
            <span className="text-lg">🌍</span>
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full px-12 py-4 font-display font-bold text-[15px] border-2 transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
            style={{
              borderColor: "hsl(var(--border))",
              background: "hsla(0, 0%, 100%, 0.7)",
              color: "hsl(var(--foreground))",
              boxShadow: "0 4px 16px hsla(220, 30%, 15%, 0.08)",
            }}
          >
            Host a Party
            <span className="text-lg">🍕</span>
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

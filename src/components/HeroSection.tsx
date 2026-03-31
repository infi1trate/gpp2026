import { useState } from "react";
import { motion } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import GlobeCanvas from "./globe/GlobeCanvas";
import CityModal from "./globe/CityModal";
import { GlobeCity } from "./globe/globeData";

const partners = ["Base", "Brave", "Aavegotchi", "Stand With Crypto"];

const HeroSection = () => {
  const [selectedCity, setSelectedCity] = useState<GlobeCity | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleSelectCity = (city: GlobeCity) => {
    setSelectedCity(city);
    setModalOpen(true);
  };

  return (
    <section
      className="relative w-full"
      style={{ height: "100dvh", overflow: "visible" }}
    >
      {/* Soft vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 65% 50%, hsla(199,78%,96%,0.45) 0%, transparent 100%)",
        }}
      />

      {/* ── Bus BEHIND globe (z-[5], below globe z-[10]) ── */}
      <motion.div
        className="absolute top-0 left-0 w-full pointer-events-none z-[5]"
        style={{ height: "40%" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 2, delay: 2.5 }}
      >
        <img
          alt="Pizza balloon bus (back)"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="absolute top-10 sm:top-14 md:top-16 w-[28rem] sm:w-[36rem] md:w-[48rem] lg:w-[56rem] drop-shadow-lg animate-bus-back"
          style={{ opacity: 0.6 }}
        />
      </motion.div>

      {/* ── Bus IN FRONT of globe (z-[15], above globe z-[10]) ── */}
      <motion.div
        className="absolute top-0 left-0 w-full pointer-events-none z-[15]"
        style={{ height: "40%" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.92 }}
        transition={{ duration: 2, delay: 1.5 }}
      >
        <img
          alt="Pizza balloon bus (front)"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="absolute top-4 sm:top-8 md:top-10 w-[28rem] sm:w-[36rem] md:w-[48rem] lg:w-[56rem] drop-shadow-xl animate-bus-front"
        />
      </motion.div>

      {/* ── Two-column layout ── */}
      <div className="relative z-[10] h-full flex flex-col lg:flex-row items-center">
        {/* ── Left column: narrative ── */}
        <div className="flex flex-col justify-center items-center lg:items-start lg:w-[45%] xl:w-[42%] px-8 sm:px-12 lg:px-16 xl:px-20 pt-28 lg:pt-0 shrink-0">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex items-center gap-2.5 mb-5"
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
            className="text-center lg:text-left"
          >
            <h1 className="font-hub-display leading-[0.82] tracking-tight">
              <span
                className="block text-[2.6rem] sm:text-[3.2rem] md:text-[3.8rem] lg:text-[4rem] xl:text-[4.6rem]"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow:
                    "0 1px 0 hsla(0,0%,100%,0.5), 0 4px 20px hsla(199, 78%, 92%, 0.7)",
                }}
              >
                GLOBAL
              </span>
              <span
                className="block text-[3.2rem] sm:text-[4rem] md:text-[4.8rem] lg:text-[5rem] xl:text-[5.8rem]"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow:
                    "0 1px 0 hsla(0,0%,100%,0.5), 0 4px 20px hsla(199, 78%, 92%, 0.7)",
                }}
              >
                PIZZA
              </span>
              <span
                className="block text-[3.2rem] sm:text-[4rem] md:text-[4.8rem] lg:text-[5rem] xl:text-[5.8rem]"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow:
                    "0 1px 0 hsla(0,0%,100%,0.5), 0 4px 20px hsla(199, 78%, 92%, 0.7)",
                }}
              >
                PARTY
              </span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="font-hub-display text-lg sm:text-xl md:text-2xl tracking-wide mt-4 font-bold"
              style={{ color: "hsl(var(--primary))" }}
            >
              MAY 22 · 2026
            </motion.p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center lg:items-start gap-3.5 mt-8"
          >
            <a
              href="#cities"
              className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-[15px] transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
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
              className="inline-flex items-center justify-center gap-2 rounded-full px-10 py-3.5 font-display font-bold text-[15px] border-2 transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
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

          {/* Mini partners row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="mt-10 flex items-center gap-4 text-center lg:text-left"
          >
            <span className="text-[10px] font-hub tracking-[0.3em] uppercase text-foreground/30">
              Partners
            </span>
            <div className="flex items-center gap-3">
              {partners.map((p) => (
                <span
                  key={p}
                  className="text-[11px] font-hub font-medium text-foreground/40"
                >
                  {p}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Right column: globe ── */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex-1 min-h-0 w-full lg:w-auto h-[55vh] lg:h-full p-4 lg:p-8"
        >
          {/* Subtle spotlight behind globe */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, hsla(199,78%,94%,0.4) 0%, transparent 65%)",
            }}
          />
          <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />

          {/* Helper text */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2 }}
            className="absolute bottom-4 left-0 right-0 text-center text-[11px] font-display tracking-[0.2em] uppercase pointer-events-none"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            Drag to explore · Click a city
          </motion.p>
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

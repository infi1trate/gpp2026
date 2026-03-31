import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import GlobeCanvas from "./globe/GlobeCanvas";
import CityModal from "./globe/CityModal";
import { GlobeCity } from "./globe/globeData";

const partners = ["Base", "Brave", "Aavegotchi", "Stand With Crypto"];

const HeroSection = () => {
  const [selectedCity, setSelectedCity] = useState<GlobeCity | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [busBehindGlobe, setBusBehindGlobe] = useState(false);
  const busRef = useRef<HTMLImageElement>(null);

  const handleBusLoop = useCallback(() => {
    setBusBehindGlobe((prev) => !prev);
  }, []);

  useEffect(() => {
    const el = busRef.current;
    if (!el) return;
    el.addEventListener("animationiteration", handleBusLoop);
    return () => el.removeEventListener("animationiteration", handleBusLoop);
  }, [handleBusLoop]);

  const handleSelectCity = (city: GlobeCity) => {
    setSelectedCity(city);
    setModalOpen(true);
  };

  return (
    <section
      className="relative w-full"
      style={{ height: "100dvh", overflow: "visible" }}
    >
      {/* Soft vignette + depth layer */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 62% 48%, hsla(199,78%,96%,0.3) 0%, transparent 100%)",
        }}
      />
      {/* Subtle edge vignette for depth */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 55%, hsla(199,60%,70%,0.12) 100%)",
        }}
      />

      {/* ── Single bus — alternates z-index each loop ── */}
      <motion.div
        className="absolute top-0 right-0 pointer-events-none"
        style={{
          width: "55%",
          height: "40%",
          zIndex: busBehindGlobe ? 5 : 15,
          transition: "z-index 0s",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 2.5, delay: 2 }}
      >
        <img
          ref={busRef}
          alt="Pizza balloon bus"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="absolute top-4 sm:top-8 md:top-10 w-[15rem] sm:w-[20rem] md:w-[26rem] lg:w-[30rem] drop-shadow-lg animate-bus-front"
        />
      </motion.div>

      {/* ── Two-column layout ── */}
      <div className="relative z-[10] h-full w-full flex flex-col lg:flex-row items-stretch overflow-visible">
        {/* ── Left column: narrative ── */}
        <div className="flex flex-col justify-center items-start lg:w-[45%] xl:w-[42%] px-8 sm:px-12 lg:px-16 xl:px-20 pt-28 lg:pt-0 shrink-0">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex items-center gap-2.5 mb-4"
          >
            <img src={pizzadaoLogo} alt="PizzaDAO" className="h-5 md:h-6 w-auto" />
            <span className="font-hub text-[11px] md:text-xs text-foreground/40 tracking-[0.4em] uppercase">
              presents
            </span>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <h1 className="font-hub-display leading-[0.82] tracking-[-0.03em]">
              <span
                className="block text-[2.6rem] sm:text-[3.2rem] md:text-[3.8rem] lg:text-[4.2rem] xl:text-[5rem]"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: "0 1px 0 hsla(0,0%,100%,0.7), 0 3px 20px hsla(220,30%,10%,0.3)",
                }}
              >
                GLOBAL
              </span>
              <span
                className="block text-[3.2rem] sm:text-[4rem] md:text-[5rem] lg:text-[5.4rem] xl:text-[6.2rem] -mt-1"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: "0 1px 0 hsla(0,0%,100%,0.7), 0 3px 20px hsla(220,30%,10%,0.3)",
                }}
              >
                PIZZA
              </span>
              <span
                className="block text-[3.2rem] sm:text-[4rem] md:text-[5rem] lg:text-[5.4rem] xl:text-[6.2rem] -mt-1"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: "0 1px 0 hsla(0,0%,100%,0.7), 0 3px 20px hsla(220,30%,10%,0.3)",
                }}
              >
                PARTY
              </span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="font-hub-display text-xl sm:text-2xl md:text-3xl tracking-[0.14em] mt-3 font-bold uppercase"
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
            className="flex flex-row items-start gap-3 mt-7"
          >
            <a
              href="#cities"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full px-11 sm:px-14 py-[1.15rem] font-display font-bold text-[1.08rem] whitespace-nowrap transition-all duration-300 hover:scale-[1.04] hover:-translate-y-0.5 active:scale-[0.97]"
              style={{
                background: "hsl(var(--primary))",
                color: "hsl(var(--primary-foreground))",
                boxShadow:
                  "0 6px 24px hsla(5, 85%, 50%, 0.35), 0 2px 6px hsla(5, 85%, 50%, 0.2)",
              }}
            >
              Find Your Party
              <span className="text-lg transition-transform duration-300 group-hover:rotate-12">🌍</span>
            </a>
            <a
              href="https://www.rsv.pizza/gpp"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full px-8 sm:px-11 py-[1.05rem] font-display font-semibold text-[0.95rem] border whitespace-nowrap transition-all duration-300 hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.97]"
              style={{
                borderColor: "hsl(var(--border))",
                background: "hsla(0, 0%, 100%, 0.6)",
                color: "hsl(var(--foreground) / 0.75)",
                boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.06)",
              }}
            >
              Host a Party
              <span className="text-base transition-transform duration-300 group-hover:rotate-6">🍕</span>
            </a>
          </motion.div>

          {/* Partner trust strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.8 }}
            className="mt-10 flex flex-col gap-2"
          >
            <span className="text-[9px] font-hub tracking-[0.2em] uppercase text-foreground/20">
              In collaboration with
            </span>
            <div className="flex items-center gap-5">
              {partners.map((p) => (
                <span
                  key={p}
                  className="text-[10px] font-hub tracking-[0.06em] uppercase text-foreground/22"
                  style={{ color: "hsl(var(--foreground) / 0.22)" }}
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
          className="relative flex-1 min-h-0 w-full lg:w-auto px-4 pb-8 lg:px-8 lg:py-8 flex items-center justify-center overflow-visible"
        >
          <div className="relative w-full max-w-[38rem] lg:max-w-[40rem] aspect-square overflow-visible">
            {/* Radial glow behind globe */}
            <div
              className="absolute inset-[-15%] pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, hsla(199,78%,92%,0.5) 0%, hsla(199,78%,88%,0.15) 40%, transparent 70%)",
              }}
            />
            <GlobeCanvas onSelectCity={handleSelectCity} selectedSlug={selectedCity?.slug ?? null} />

            {/* Helper text */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
              className="absolute -bottom-1 left-0 right-0 text-center text-[11.5px] font-display tracking-[0.18em] uppercase pointer-events-none"
              style={{ color: "hsl(var(--foreground) / 0.38)" }}
            >
              Drag to explore · Click a city
            </motion.p>
          </div>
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

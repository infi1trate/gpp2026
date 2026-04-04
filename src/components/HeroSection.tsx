import { useState, useCallback, useRef, useEffect, useLayoutEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import GlobeCanvas from "./globe/GlobeCanvas";
import CityCard from "./CityCard";
import PartnerLogoStrip from "./PartnerLogoStrip";
import HeroBus from "./HeroBus";
import Countdown from "./Countdown";
import PizzaRain from "./PizzaRain";
import BonusReadyTag from "./BonusReadyTag";
import OrbitingPizzas from "./OrbitingPizzas";
import { GlobeCity } from "./globe/globeData";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useInViewport } from "@/hooks/use-performance";

const HeroSection = () => {
  const isMobile = useIsMobile();
  const [cardCity, setCardCity] = useState<GlobeCity | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroInView = useInViewport(heroRef);
  const globeWrapperRef = useRef<HTMLDivElement>(null);
  const [globeTransform, setGlobeTransform] = useState({ tx: 0, ty: 0, scale: 1 });

  const [rainTrigger] = useState(0);
  const { bonusReady, claimBonus, setSelectedCitySlug, blastRoundActive, pinActivityLevel, blastState } = usePizzaCounter();
  const isBlastTransition = blastState === "transitioningToBonus" || blastState === "bonus" || blastState === "transitioningOut";
  const isBonusStage = isBlastTransition || blastRoundActive;

  // FLIP: compute transform to move globe from its flow position to viewport center
  useLayoutEffect(() => {
    if (!globeWrapperRef.current) return;
    if (isBonusStage) {
      const rect = globeWrapperRef.current.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      // Target: center of viewport
      const targetCx = vw / 2;
      const targetCy = vh / 2;
      // Current center of globe in viewport
      const currentCx = rect.left + rect.width / 2;
      const currentCy = rect.top + rect.height / 2;
      // Target size: min(70vmin, 44rem) — compute the scale
      const targetSize = Math.min(vw * 0.7, vh * 0.7, 704); // 44rem = 704px
      const currentSize = rect.width;
      const scale = currentSize > 0 ? targetSize / currentSize : 1;

      setGlobeTransform({
        tx: targetCx - currentCx,
        ty: targetCy - currentCy,
        scale: Math.min(scale, 1.06), // cap scale to avoid over-enlargement
      });
    } else {
      setGlobeTransform({ tx: 0, ty: 0, scale: 1 });
    }
  }, [isBonusStage]);

  // Recalc on resize while in blast mode
  useEffect(() => {
    if (!isBonusStage) return;
    const onResize = () => {
      if (!globeWrapperRef.current) return;
      const rect = globeWrapperRef.current.getBoundingClientRect();
      // During blast the transform is applied, so we need the "natural" position
      // We can't easily get it, so recalc from current + inverse of current transform
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      // Use viewport center as target
      setGlobeTransform(prev => {
        // Current visual center = natural center + prev transform
        // natural center = visual center - prev transform
        const naturalCx = (rect.left + rect.width / 2) - prev.tx;
        const naturalCy = (rect.top + rect.height / 2) - prev.ty;
        const targetSize = Math.min(vw * 0.7, vh * 0.7, 704);
        const naturalSize = rect.width / prev.scale;
        const scale = naturalSize > 0 ? targetSize / naturalSize : 1;
        return {
          tx: vw / 2 - naturalCx,
          ty: vh / 2 - naturalCy,
          scale: Math.min(scale, 1.06),
        };
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isBonusStage]);

  const playSound = useCallback(() => {
    const audio = new Audio("/sounds/globalpizzaparty.ogg");
    audio.volume = 0.3;
    audio.play().catch(() => {});
  }, []);

  const handleTitleClick = useCallback(() => {
    if (bonusReady) {
      claimBonus();
      const audio = new Audio("/sounds/wow.mp3");
      audio.volume = 0.4;
      audio.play().catch(() => {});
    } else {
      playSound();
    }
  }, [bonusReady, claimBonus, playSound]);

  const handleSelectCity = useCallback((city: GlobeCity) => {
    if (blastState !== "normal") return;
    setCardCity(city);
    setCardOpen(true);
    setSelectedCitySlug(city.slug);
  }, [setSelectedCitySlug, blastState]);

  return (
    <section
      ref={heroRef}
      className="relative w-full"
      style={{ minHeight: "100dvh", overflow: isBonusStage ? "visible" : "hidden" }}
    >
      {/* Soft vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 62% 48%, hsla(199,78%,96%,0.3) 0%, transparent 100%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 55%, hsla(199,60%,70%,0.12) 100%)",
        }}
      />

      {heroInView && !isBlastTransition && !blastRoundActive && <HeroBus />}

      <div
        className={`w-full flex flex-col lg:flex-row transition-all duration-500 ${
          isBonusStage
            ? "fixed inset-0 z-[10] min-h-screen items-center justify-center overflow-visible pointer-events-none"
            : "relative z-[10] min-h-[100dvh] items-stretch overflow-hidden"
        }`}
      >
        {/* Left / Top column: text + CTAs — hide during blast */}
        <div className={`flex flex-col justify-center items-center lg:items-start lg:w-[45%] xl:w-[42%] 2xl:w-[40%] px-5 sm:px-10 lg:px-16 xl:px-24 2xl:px-28 pt-20 sm:pt-24 lg:pt-0 pb-2 sm:pb-6 lg:pb-0 shrink-0 transition-all duration-300 ${isBonusStage ? "opacity-0 pointer-events-none absolute" : "opacity-100"}`}>
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex items-center gap-2 sm:gap-2.5 mb-3 sm:mb-5"
          >
            <img src={pizzadaoLogo} alt="PizzaDAO" className="h-4 sm:h-5 md:h-6 w-auto" />
            <span className="font-hub text-[9px] sm:text-[11px] md:text-xs text-foreground/40 tracking-[0.35em] sm:tracking-[0.4em] uppercase">
              presents
            </span>
          </motion.div>

          {/* Title block */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="text-center lg:text-left"
          >
            {/* Bonus-ready radiance — tight warm gradient, not blurry */}
            <AnimatePresence>
              {bonusReady && (
                <motion.div
                  className="absolute pointer-events-none"
                  style={{
                    inset: "-18% -12%",
                    background: "conic-gradient(from 200deg at 50% 55%, hsla(35, 95%, 55%, 0.14) 0deg, hsla(25, 90%, 50%, 0.08) 90deg, hsla(42, 90%, 58%, 0.14) 180deg, hsla(25, 90%, 50%, 0.08) 270deg, hsla(35, 95%, 55%, 0.14) 360deg)",
                    zIndex: 0,
                  }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{
                    opacity: [0.6, 1, 0.6],
                    rotate: [0, 8, 0],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                />
              )}
            </AnimatePresence>

            {/* Bonus-ready pulse ring — sharp edge */}
            <AnimatePresence>
              {bonusReady && (
                <motion.div
                  className="absolute pointer-events-none rounded-xl"
                  style={{
                    inset: "-6%",
                    border: "1.5px solid hsla(35, 90%, 55%, 0.35)",
                    zIndex: 0,
                  }}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{
                    opacity: [0, 0.6, 0],
                    scale: [0.98, 1.06, 1.12],
                  }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", repeatDelay: 0.8 }}
                />
              )}
            </AnimatePresence>

            <motion.h1
              className="font-hub-display leading-[0.82] sm:leading-[0.85] tracking-[-0.03em] select-none relative z-[1]"
              style={{
                cursor: bonusReady ? "pointer" : "pointer",
              }}
              whileHover={
                bonusReady
                  ? { scale: 1.03, y: -2, transition: { duration: 0.2, ease: "easeOut" } }
                  : { rotate: [0, -2, 2, -1, 1, 0], transition: { duration: 0.5 } }
              }
              whileTap={{ scale: 0.97 }}
              onClick={handleTitleClick}
              animate={
                bonusReady
                  ? {
                      scale: [1, 1.06, 0.98, 1.02, 1],
                      transition: { duration: 0.7, ease: "easeOut" },
                    }
                  : { scale: 1 }
              }
            >
              {/* Initial shimmer sweep — runs once on unlock, then ambient glow breathe */}
              {bonusReady && (
                <span
                  className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg"
                  style={{ zIndex: 2 }}
                >
                  <span
                    className="absolute inset-0"
                    style={{
                      background: "linear-gradient(105deg, transparent 38%, hsla(38, 95%, 68%, 0.3) 46%, hsla(0, 0%, 100%, 0.5) 50%, hsla(38, 95%, 68%, 0.3) 54%, transparent 62%)",
                      animation: "shimmer-sweep 3.5s ease-in-out infinite",
                    }}
                  />
                </span>
              )}

              {/* Floating bonus tag — pinned to headline top-right */}
              <BonusReadyTag />

              <span
                className="block text-[2.8rem] sm:text-[3.2rem] md:text-[3.8rem] lg:text-[4.2rem] xl:text-[5.2rem] 2xl:text-[5.8rem]"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: bonusReady
                    ? "0 1px 0 hsla(0,0%,100%,0.9), 0 0 8px hsla(35,90%,52%,0.6), 0 0 20px hsla(30,85%,48%,0.25)"
                    : "0 2px 0 hsla(0,0%,100%,0.8), 0 4px 24px hsla(220,30%,10%,0.25)",
                }}
              >
                GLOBAL
              </span>
              <span
                className="block text-[3.4rem] sm:text-[4rem] md:text-[5rem] lg:text-[5.4rem] xl:text-[6.6rem] 2xl:text-[7.4rem] -mt-0.5 sm:-mt-1"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: bonusReady
                    ? "0 1px 0 hsla(0,0%,100%,0.9), 0 0 8px hsla(35,90%,52%,0.6), 0 0 20px hsla(30,85%,48%,0.25)"
                    : "0 2px 0 hsla(0,0%,100%,0.8), 0 4px 24px hsla(220,30%,10%,0.25)",
                }}
              >
                PIZZA
              </span>
              <span
                className="block text-[3.4rem] sm:text-[4rem] md:text-[5rem] lg:text-[5.4rem] xl:text-[6.6rem] 2xl:text-[7.4rem] -mt-0.5 sm:-mt-1"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: bonusReady
                    ? "0 1px 0 hsla(0,0%,100%,0.9), 0 0 8px hsla(35,90%,52%,0.6), 0 0 20px hsla(30,85%,48%,0.25)"
                    : "0 2px 0 hsla(0,0%,100%,0.8), 0 4px 24px hsla(220,30%,10%,0.25)",
                }}
              >
                PARTY
              </span>
            </motion.h1>

            {/* Orbiting pizzas */}
            <div className="relative flex justify-center lg:justify-start mt-3">
              <OrbitingPizzas />
            </div>

            {/* Date + Countdown */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-2 sm:mt-4"
            >
              <span
                className="font-hub-display text-base sm:text-2xl md:text-3xl lg:text-4xl xl:text-[2.6rem] tracking-[0.12em] sm:tracking-[0.14em] font-bold uppercase"
                style={{
                  background: "linear-gradient(180deg, hsla(0,0%,100%,1) 30%, hsla(0,0%,100%,0.75) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  filter: "drop-shadow(0 2px 6px hsla(220,30%,10%,0.3))",
                }}
              >
                MAY 22 · 2026
              </span>
              <Countdown />
            </motion.div>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center lg:items-start gap-2.5 sm:gap-3 mt-5 sm:mt-8 w-full sm:w-auto"
          >
            <a
              href="#cities"
              className="group inline-flex items-center justify-center gap-2.5 rounded-full px-8 sm:px-11 md:px-14 py-[0.95rem] sm:py-[1.15rem] font-display font-bold text-[0.95rem] sm:text-[1.08rem] whitespace-nowrap transition-all duration-300 hover:scale-[1.04] hover:-translate-y-0.5 active:scale-[0.97]"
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
              className="group inline-flex items-center justify-center gap-2.5 rounded-full px-6 sm:px-8 md:px-11 py-[0.85rem] sm:py-[1.05rem] font-display font-semibold text-[0.88rem] sm:text-[0.95rem] border whitespace-nowrap transition-all duration-300 hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.97]"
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

          {/* Partner logos */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="mt-8 sm:mt-10 hidden md:block"
          >
            <PartnerLogoStrip />
          </motion.div>
        </div>

        {/* Right / Bottom: Globe */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={`relative overflow-visible ${
            isBonusStage
              ? "fixed inset-0 z-[11] h-screen w-screen flex items-center justify-center pointer-events-none"
              : "flex min-h-0 w-full flex-1 items-center justify-center px-2 pb-6 sm:px-4 sm:pb-8 lg:w-auto lg:px-8 lg:py-8"
          }`}
          style={{
            transformOrigin: "center center",
            transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          <div
            className={`relative overflow-visible ${
              isBonusStage ? "" : "flex w-full flex-col items-center"
            }`}
          >
            <div
              className={`relative aspect-square overflow-visible ${
                isBonusStage
                  ? ""
                  : "w-full max-w-[18rem] sm:max-w-[24rem] md:max-w-[36rem] lg:max-w-[46rem] xl:max-w-[52rem] 2xl:max-w-[58rem]"
              }`}
              style={{
                transformOrigin: "center center",
                ...(isBonusStage
                  ? {
                      width: "min(70vmin, 70vh, 70vw)",
                      maxWidth: "44rem",
                    }
                  : {}),
                transition: "transform 0.7s cubic-bezier(0.16, 1, 0.3, 1), width 0.7s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <div
                className="absolute inset-[-15%] pointer-events-none transition-all duration-700"
                style={{
                  background: bonusReady
                    ? "radial-gradient(circle at 50% 50%, hsla(42,90%,65%,0.25) 0%, hsla(42,90%,58%,0.12) 30%, hsla(199,78%,92%,0.3) 50%, transparent 70%)"
                    : "radial-gradient(circle at 50% 50%, hsla(199,78%,92%,0.5) 0%, hsla(199,78%,88%,0.15) 40%, transparent 70%)",
                }}
              />
              {/* Bonus-ready globe halo */}
              <AnimatePresence>
                {bonusReady && (
                  <motion.div
                    className="absolute inset-[-20%] pointer-events-none rounded-full"
                    style={{
                      background: "radial-gradient(circle at 50% 50%, hsla(42,90%,60%,0.15) 0%, hsla(42,90%,55%,0.06) 40%, transparent 65%)",
                      boxShadow: "0 0 80px 20px hsla(42,90%,58%,0.08)",
                    }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{
                      opacity: [0.5, 0.85, 0.5],
                      scale: [0.97, 1.02, 0.97],
                    }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                    exit={{ opacity: 0, transition: { duration: 0.3 } }}
                  />
                )}
              </AnimatePresence>
              <div
                className="absolute overflow-visible"
                style={{ inset: isBonusStage ? "-8%" : "0" }}
              >
                <GlobeCanvas
                  onSelectCity={handleSelectCity}
                  selectedSlug={cardCity?.slug ?? null}
                  photoPinSuppressed={blastRoundActive || cardOpen || pinActivityLevel !== "idle"}
                  isMobile={isMobile}
                  onPhotoPinClick={handleSelectCity}
                  pinActivityLevel={pinActivityLevel}
                  isBlastMode={isBonusStage}
                />
              </div>
            </div>

            {!isBonusStage && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.2 }}
                className="mt-4 sm:mt-5 text-center text-[9px] sm:text-[10.5px] font-display tracking-[0.15em] uppercase pointer-events-none"
                style={{ color: "hsl(var(--foreground) / 0.3)" }}
              >
                Drag to explore · Click a city
              </motion.p>
            )}
          </div>
        </motion.div>
      </div>

      <CityCard
        city={cardCity}
        open={cardOpen}
        onClose={() => { setCardOpen(false); setSelectedCitySlug(null); }}
      />

      <PizzaRain trigger={rainTrigger} />
    </section>
  );
};

export default HeroSection;

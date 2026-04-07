import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import GlobeCanvas from "./globe/GlobeCanvas";
import CityCard from "./CityCard";
import PartnerLogoStrip from "./PartnerLogoStrip";
import HeroBus from "./HeroBus";
import Countdown from "./Countdown";
import PizzaRain from "./PizzaRain";
import { GlobeCity } from "./globe/globeData";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useInViewport } from "@/hooks/use-performance";

const SHOUT_PHRASES = [
  "Global Pizza Party!",
  "Pizza for everyone! 🍕",
  "Feed the world! 🌍",
  "One slice at a time 🍕",
  "Pizza unites us! 🤝",
  "Slice, slice, baby!",
  "Molto bene! 🇮🇹",
  "Pizza power! ⚡",
  "Share the love 💛",
  "Cheesy goodness! 🧀",
];

interface ShoutBubble {
  id: number;
  text: string;
  x: number;
  y: number;
}

let shoutId = 0;


const HeroSection = () => {
  const isMobile = useIsMobile();
  const [cardCity, setCardCity] = useState<GlobeCity | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroInView = useInViewport(heroRef);
  const globeWrapperRef = useRef<HTMLDivElement>(null);
  const [blastGlobeSize, setBlastGlobeSize] = useState(0);
  const [shouts, setShouts] = useState<ShoutBubble[]>([]);
  const [rainTrigger] = useState(0);
  const { setSelectedCitySlug, blastRoundActive, pinActivityLevel, blastState, skydropProgress } = usePizzaCounter();
  const isBlastTransition = blastState === "bonus_blast_intro" || blastState === "bonus_blast_active" || blastState === "bonus_blast_outro";
  const isSkydropTransition = blastState === "skydrop_intro" || blastState === "skydrop_active" || blastState === "skydrop_score" || blastState === "skydrop_outro";
  const isBonusStage = isBlastTransition || isSkydropTransition || blastRoundActive;

  // ── Smooth globe entry transition for Sky Drop ──
  // Capture the globe's hero-layout rect just before switching to fixed positioning,
  // then animate from that rect to the skydrop target over ~1s.
  const heroRectRef = useRef<{ cx: number; cy: number; size: number } | null>(null);
  const [skydropEntryT, setSkydropEntryT] = useState(1); // 0 = hero pos, 1 = target pos
  const skydropEntryRafRef = useRef<number>(0);
  const prevIsSkydropRef = useRef(false);

  useEffect(() => {
    const justEntered = isSkydropTransition && !prevIsSkydropRef.current;
    const justLeft = !isSkydropTransition && prevIsSkydropRef.current;
    prevIsSkydropRef.current = isSkydropTransition;

    if (justEntered) {
      // Capture current globe rect before it switches to fixed
      const el = globeWrapperRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        heroRectRef.current = {
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
          size: Math.max(rect.width, rect.height),
        };
      }
      // Start animation from 0 → 1
      setSkydropEntryT(0);
      const start = performance.now();
      const duration = 1000; // 1s transition
      const animate = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(elapsed / duration, 1);
        // Smooth ease-out cubic
        const eased = 1 - (1 - t) * (1 - t) * (1 - t);
        setSkydropEntryT(eased);
        if (t < 1) skydropEntryRafRef.current = requestAnimationFrame(animate);
      };
      skydropEntryRafRef.current = requestAnimationFrame(animate);
    }

    if (justLeft) {
      cancelAnimationFrame(skydropEntryRafRef.current);
      setSkydropEntryT(1);
      heroRectRef.current = null;
    }

    return () => cancelAnimationFrame(skydropEntryRafRef.current);
  }, [isSkydropTransition]);

  // Compute blast globe size to fit inside the ring porthole
  useEffect(() => {
    if (!isBonusStage) { setBlastGlobeSize(0); return; }
    const update = () => {
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const vmax = Math.max(vw, vh);
      const portholeDiameter = (320 / 1000) * 2 * vmax;
      setBlastGlobeSize(Math.min(portholeDiameter * 0.82, vw * 0.85, vh * 0.85));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isBonusStage]);


  const handleSelectCity = useCallback((city: GlobeCity) => {
    if (blastState !== "hero_default") return;
    setCardCity(city);
    setCardOpen(true);
    setSelectedCitySlug(city.slug);
  }, [setSelectedCitySlug, blastState]);

  const handleHeadlineTap = useCallback(() => {
    if (blastState !== "hero_default") return;
    const wrapper = globeWrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const text = SHOUT_PHRASES[Math.floor(Math.random() * SHOUT_PHRASES.length)];
    const bubble: ShoutBubble = {
      id: ++shoutId,
      text,
      x: rect.left + rect.width * (0.2 + Math.random() * 0.6),
      y: rect.top + rect.height * (0.15 + Math.random() * 0.55),
    };
    setShouts((prev) => [...prev, bubble]);
    setTimeout(() => {
      setShouts((prev) => prev.filter((s) => s.id !== bubble.id));
    }, 2200);
  }, [blastState]);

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

      {heroInView && !isBlastTransition && !isSkydropTransition && !blastRoundActive && <HeroBus />}

      <div
        className={`w-full flex flex-col lg:flex-row relative z-[10] min-h-[100dvh] items-stretch overflow-visible`}
      >
        {/* Left / Top column: text + CTAs — hide during blast */}
        <div
          className={`flex flex-col justify-center items-center lg:items-start lg:w-[45%] xl:w-[42%] 2xl:w-[40%] px-5 sm:px-10 lg:px-16 xl:px-24 2xl:px-28 pt-20 sm:pt-24 lg:pt-0 pb-2 sm:pb-6 lg:pb-0 shrink-0`}
          style={{
            opacity: isBonusStage ? 0 : 1,
            pointerEvents: isBonusStage ? "none" : "auto",
            transition: "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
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

            <motion.h1
              className="font-hub-display leading-[0.82] sm:leading-[0.85] tracking-[-0.03em] select-none relative z-[1] cursor-pointer"
              onClick={handleHeadlineTap}
              whileHover={{ rotate: [0, -1.5, 1.5, -1, 1, 0], transition: { duration: 0.5, ease: "easeInOut" } }}
              whileTap={{ scale: 0.98 }}
            >
              <span
                className="block text-[3.2rem] sm:text-[4.4rem] md:text-[5rem] lg:text-[4.8rem] xl:text-[6rem] 2xl:text-[6.7rem]"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: "0 2px 0 hsla(0,0%,100%,0.8), 0 4px 24px hsla(220,30%,10%,0.25)",
                }}
              >
                GLOBAL
              </span>
              <span
                className="block text-[3.9rem] sm:text-[5.4rem] md:text-[6.4rem] lg:text-[6.2rem] xl:text-[7.6rem] 2xl:text-[8.5rem] -mt-0.5 sm:-mt-1"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: "0 2px 0 hsla(0,0%,100%,0.8), 0 4px 24px hsla(220,30%,10%,0.25)",
                }}
              >
                PIZZA
              </span>
              <span
                className="block text-[3.9rem] sm:text-[5.4rem] md:text-[6.4rem] lg:text-[6.2rem] xl:text-[7.6rem] 2xl:text-[8.5rem] -mt-0.5 sm:-mt-1"
                style={{
                  color: "hsl(var(--foreground))",
                  textShadow: "0 2px 0 hsla(0,0%,100%,0.8), 0 4px 24px hsla(220,30%,10%,0.25)",
                }}
              >
                PARTY
              </span>
            </motion.h1>

            {/* Date + Countdown */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-2 sm:mt-4"
            >
              <span
                className="font-hub-display text-lg sm:text-3xl md:text-[2rem] lg:text-4xl xl:text-[2.6rem] tracking-[0.12em] sm:tracking-[0.14em] font-bold uppercase"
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
          className="relative overflow-visible flex min-h-0 w-full flex-1 items-center justify-center px-2 pb-6 sm:px-4 sm:pb-8 lg:w-auto lg:px-8 lg:py-8"
        >
          <div className="relative overflow-visible flex w-full flex-col items-center">
            <div
              ref={globeWrapperRef}
              className={isBonusStage
                ? "overflow-visible"
                : "relative aspect-square overflow-visible w-full max-w-[18rem] sm:max-w-[24rem] md:max-w-[36rem] lg:max-w-[46rem] xl:max-w-[52rem] 2xl:max-w-[58rem]"
              }
              style={isSkydropTransition ? (() => {
                const p = skydropProgress;
                const vw = window.innerWidth;
                const vh = window.innerHeight;
                const vmin = Math.min(vw, vh);
                const hero = heroRectRef.current;

                // Outro: move directly from the centered score globe back into the hero globe rect.
                // This keeps the return as one continuous motion instead of dipping to the foot first.
                if (blastState === "skydrop_outro" && hero) {
                  const returnT = 1 - p;
                  const startX = vw / 2;
                  const startY = vh * 0.5;
                  const startSize = vmin * 1.1;

                  const finalX = startX + (hero.cx - startX) * returnT;
                  const finalY = startY + (hero.cy - startY) * returnT;
                  const finalSize = startSize + (hero.size - startSize) * returnT;

                  return {
                    position: "fixed" as const,
                    left: 0,
                    top: 0,
                    transform: `translate3d(${finalX - finalSize / 2}px, ${finalY - finalSize / 2}px, 0)`,
                    width: finalSize,
                    height: finalSize,
                    zIndex: 61,
                    pointerEvents: "none" as const,
                    willChange: "transform, width, height",
                  };
                }

                const risePhase = Math.max(0, (p - 0.65) / 0.35);
                const riseEased = risePhase * risePhase;
                const scalePhase = p * p;
                const targetX = vw / 2;
                const targetY = vh * 0.94;
                const targetSize = vmin * 0.5 + (vmin * 1.1 - vmin * 0.5) * scalePhase;
                const gameY = targetY + (vh * 0.5 - targetY) * riseEased;
                const t = skydropEntryT;

                let finalX = targetX;
                let finalY = gameY;
                let finalSize = targetSize;

                if (hero && t < 1) {
                  finalX = hero.cx + (targetX - hero.cx) * t;
                  finalY = hero.cy + (gameY - hero.cy) * t;
                  finalSize = hero.size + (targetSize - hero.size) * t;
                }

                return {
                  position: "fixed" as const,
                  left: 0,
                  top: 0,
                  transform: `translate3d(${finalX - finalSize / 2}px, ${finalY - finalSize / 2}px, 0)`,
                  width: finalSize,
                  height: finalSize,
                  zIndex: 61,
                  pointerEvents: "none" as const,
                  willChange: "transform, width, height",
                };
              })() : isBonusStage ? {
                position: "fixed" as const,
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                width: blastGlobeSize || "80vmin",
                height: blastGlobeSize || "80vmin",
                zIndex: 11,
                pointerEvents: "none" as const,
                transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1), height 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
              } : {}}
            >
              <div
                className="absolute inset-[-15%] pointer-events-none transition-all duration-700"
                style={{
                  background: "radial-gradient(circle at 50% 50%, hsla(199,78%,92%,0.5) 0%, hsla(199,78%,88%,0.15) 40%, transparent 70%)",
                }}
              />
              <div
                className="absolute overflow-visible"
                style={{
                  inset: isBonusStage ? "-8%" : "0",
                  transition: "inset 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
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


              <p
                className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-center text-[9px] sm:text-[10.5px] font-display tracking-[0.15em] uppercase pointer-events-none"
                style={{
                  top: "calc(88% + clamp(16px, 1.8vw, 24px))",
                  color: "hsl(var(--foreground) / 0.3)",
                  opacity: isBonusStage ? 0 : 1,
                  transition: "opacity 0.4s ease",
                }}
              >
                Drag to explore · Click a city
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <CityCard
        city={cardCity}
        open={cardOpen}
        onClose={() => { setCardOpen(false); setSelectedCitySlug(null); }}
      />

      <PizzaRain trigger={rainTrigger} />

      {/* Globe shout bubbles */}
      <AnimatePresence>
        {shouts.map((s) => (
          <motion.div
            key={s.id}
            className="fixed pointer-events-none z-[60]"
            style={{ left: s.x, top: s.y }}
            initial={{ opacity: 0, scale: 0.7, y: 0 }}
            animate={{ opacity: 1, scale: 1, y: -20 }}
            exit={{ opacity: 0, scale: 0.85, y: -40 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div
              className="px-3 py-1.5 rounded-xl font-display text-[11px] sm:text-xs font-semibold whitespace-nowrap"
              style={{
                background: "hsla(40, 60%, 95%, 0.95)",
                color: "hsl(var(--foreground))",
                boxShadow: "0 2px 10px hsla(0, 0%, 0%, 0.12)",
                border: "1px solid hsla(40, 40%, 80%, 0.5)",
              }}
            >
              {s.text}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </section>
  );
};

export default HeroSection;

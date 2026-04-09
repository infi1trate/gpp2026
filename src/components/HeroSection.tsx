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
  "Global Pizza Party! 🍕",
  "Pizza for everyone!",
  "Feed the world! 🌍",
  "Molto bene! 🇮🇹",
  "¡Viva la pizza! 🇪🇸",
  "Pizza unites us! 🤝",
  "おいしい! 🇯🇵",
  "Miam miam! 🇫🇷",
  "맛있다! 🇰🇷",
  "Lecker! 🇩🇪",
  "Gostoso! 🇧🇷",
  "Вкусно! 🇷🇺",
  "好吃! 🇨🇳",
  "Buonissimo! 🇮🇹",
  "Lezzetli! 🇹🇷",
  "Pizza power! ⚡",
  "One slice at a time 🍕",
  "Cheesy goodness! 🧀",
  "Share the love 💛",
  "Slice, slice, baby!",
];

interface ShoutBubble {
  id: number;
  text: string;
  x: number;
  y: number;
}

let shoutId = 0;

// ── Unified ease: cubic ease-out ──
const cubicOut = (t: number) => 1 - Math.pow(1 - t, 3);

// ── Standard durations ──
const ENTER_DURATION = 900;
const EXIT_DURATION = 1000;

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
  const {
    setSelectedCitySlug, blastRoundActive, pinActivityLevel, blastState,
    setSkydropProgress, setStackProgress,
    notifyGlobeReturnComplete,
  } = usePizzaCounter();
  const isBlastTransition = blastState === "bonus_blast_intro" || blastState === "bonus_blast_active" || blastState === "bonus_blast_outro";
  const isSkydropTransition = blastState === "skydrop_intro" || blastState === "skydrop_active" || blastState === "skydrop_score" || blastState === "skydrop_outro";
  const isStackTransition = blastState === "stack_intro" || blastState === "stack_active" || blastState === "stack_score" || blastState === "stack_outro";
  const isBonusStage = isBlastTransition || isSkydropTransition || isStackTransition || blastRoundActive;

  // ── Visual phase state (changes only at phase boundaries, not every frame) ──
  type BlastVisualPhase = "idle" | "entering" | "centered" | "exiting";
  const [blastVisualPhase, setBlastVisualPhase] = useState<BlastVisualPhase>("idle");
  const blastVisualPhaseRef = useRef<BlastVisualPhase>("idle");
  const blastProgressRef = useRef(0);
  const blastAnimRef = useRef<number>(0);
  const frozenEndpointsRef = useRef<{
    hx: number; hy: number; hs: number;
    tx: number; ty: number; ts: number;
  } | null>(null);

  type SkydropVisualPhase = "idle" | "entering" | "active" | "exiting";
  const [skydropVisualPhase, setSkydropVisualPhase] = useState<SkydropVisualPhase>("idle");
  const skydropVisualPhaseRef = useRef<SkydropVisualPhase>("idle");
  const skydropAnimProgressRef = useRef(0);
  const skydropAnimRef = useRef<number>(0);
  const frozenSkydropEndpointsRef = useRef<{
    hx: number; hy: number; hs: number;
    fx: number; fy: number; fs: number;
  } | null>(null);

  type StackVisualPhase = "idle" | "entering" | "active" | "exiting";
  const [stackVisualPhase, setStackVisualPhase] = useState<StackVisualPhase>("idle");
  const stackVisualPhaseRef = useRef<StackVisualPhase>("idle");
  const stackAnimProgressRef = useRef(0);
  const stackAnimRef = useRef<number>(0);
  const frozenStackEndpointsRef = useRef<{
    hx: number; hy: number; hs: number;
    fx: number; fy: number; fs: number;
  } | null>(null);

  const precomputeBlastSize = useCallback(() => {
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const vmax = Math.max(vw, vh);
    const portholeDiameter = (320 / 1000) * 2 * vmax;
    return Math.min(portholeDiameter * 0.82, vw * 0.85, vh * 0.85);
  }, []);

  // ── Helper: capture hero rect synchronously ──
  const captureHeroRect = useCallback(() => {
    const el = globeWrapperRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, size: Math.max(rect.width, rect.height), left: rect.left, top: rect.top, w: rect.width, h: rect.height };
  }, []);

  // ── Helper: pre-apply fixed position at current screen location (eliminates flash) ──
  const preApplyFixed = useCallback((zIndex: number) => {
    const el = globeWrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.position = 'fixed';
    el.style.left = '0px';
    el.style.top = '0px';
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
    el.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
    el.style.zIndex = String(zIndex);
    el.style.pointerEvents = 'none';
    el.style.willChange = 'transform, width, height';
    el.style.maxWidth = 'none';
    el.style.setProperty('aspect-ratio', 'auto');
  }, []);

  // ══════════════════════════════════════════════
  // BLAST — Phase transitions
  // ══════════════════════════════════════════════
  useEffect(() => {
    const phase = blastVisualPhaseRef.current;

    if (blastState === "bonus_blast_intro" && phase === "idle") {
      const hero = captureHeroRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const targetSize = precomputeBlastSize();
      setBlastGlobeSize(targetSize);
      frozenEndpointsRef.current = {
        hx: hero ? hero.cx : vw * 0.65,
        hy: hero ? hero.cy : vh * 0.5,
        hs: hero ? hero.size : Math.min(vw, vh) * 0.45,
        tx: vw / 2, ty: vh / 2, ts: targetSize,
      };
      preApplyFixed(11);
      blastProgressRef.current = 0;
      blastVisualPhaseRef.current = "entering";
      setBlastVisualPhase("entering");
    } else if (blastState === "bonus_blast_outro" && (phase === "centered" || phase === "entering")) {
      blastVisualPhaseRef.current = "exiting";
      setBlastVisualPhase("exiting");
    } else if (blastState === "hero_default" && phase !== "idle" && phase !== "exiting") {
      blastVisualPhaseRef.current = "idle";
      setBlastVisualPhase("idle");
      blastProgressRef.current = 0;
      frozenEndpointsRef.current = null;
    }
  }, [blastState, precomputeBlastSize, captureHeroRect, preApplyFixed]);

  // BLAST — Animation loop (ref-only, no setState per frame)
  useEffect(() => {
    if (blastVisualPhase === "idle" || blastVisualPhase === "centered") return;
    if (blastAnimRef.current) cancelAnimationFrame(blastAnimRef.current);

    const target = blastVisualPhase === "entering" ? 1 : 0;
    const duration = blastVisualPhase === "entering" ? ENTER_DURATION : EXIT_DURATION;
    const start = performance.now();
    const from = blastProgressRef.current;

    const animate = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const eased = cubicOut(raw);
      blastProgressRef.current = from + (target - from) * eased;

      if (raw < 1) {
        blastAnimRef.current = requestAnimationFrame(animate);
      } else {
        blastProgressRef.current = target;
        if (target === 1) {
          blastVisualPhaseRef.current = "centered";
          setBlastVisualPhase("centered");
        } else {
          blastVisualPhaseRef.current = "idle";
          setBlastVisualPhase("idle");
          frozenEndpointsRef.current = null;
          notifyGlobeReturnComplete();
        }
      }
    };

    blastAnimRef.current = requestAnimationFrame(animate);
    return () => { if (blastAnimRef.current) cancelAnimationFrame(blastAnimRef.current); };
  }, [blastVisualPhase, notifyGlobeReturnComplete]);

  // ══════════════════════════════════════════════
  // SKYDROP — Phase transitions
  // ══════════════════════════════════════════════
  useEffect(() => {
    const phase = skydropVisualPhaseRef.current;

    if (blastState === "skydrop_intro" && phase === "idle") {
      const hero = captureHeroRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const vmin = Math.min(vw, vh);
      frozenSkydropEndpointsRef.current = {
        hx: hero ? hero.cx : vw * 0.65,
        hy: hero ? hero.cy : vh * 0.5,
        hs: hero ? hero.size : vmin * 0.45,
        fx: vw / 2, fy: vh * 0.88, fs: vmin * 0.55,
      };
      preApplyFixed(61);
      skydropAnimProgressRef.current = 0;
      skydropVisualPhaseRef.current = "entering";
      setSkydropVisualPhase("entering");
    } else if (blastState === "skydrop_score" && (phase === "active" || phase === "entering")) {
      skydropVisualPhaseRef.current = "exiting";
      setSkydropVisualPhase("exiting");
    } else if (blastState === "hero_default" && phase !== "idle" && phase !== "exiting") {
      skydropVisualPhaseRef.current = "idle";
      setSkydropVisualPhase("idle");
      skydropAnimProgressRef.current = 0;
      setSkydropProgress(0);
      frozenSkydropEndpointsRef.current = null;
    }
  }, [blastState, setSkydropProgress, captureHeroRect, preApplyFixed]);

  // SKYDROP — Animation loop
  useEffect(() => {
    if (skydropVisualPhase === "idle" || skydropVisualPhase === "active") return;
    if (skydropAnimRef.current) cancelAnimationFrame(skydropAnimRef.current);

    const target = skydropVisualPhase === "entering" ? 1 : 0;
    const duration = skydropVisualPhase === "entering" ? ENTER_DURATION : EXIT_DURATION;
    const start = performance.now();
    const from = skydropAnimProgressRef.current;

    const animate = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const eased = cubicOut(raw);
      skydropAnimProgressRef.current = from + (target - from) * eased;

      if (raw < 1) {
        skydropAnimRef.current = requestAnimationFrame(animate);
      } else {
        skydropAnimProgressRef.current = target;
        if (target === 1) {
          skydropVisualPhaseRef.current = "active";
          setSkydropVisualPhase("active");
          setSkydropProgress(1);
        } else {
          skydropVisualPhaseRef.current = "idle";
          setSkydropVisualPhase("idle");
          frozenSkydropEndpointsRef.current = null;
          setSkydropProgress(0);
          notifyGlobeReturnComplete();
        }
      }
    };

    skydropAnimRef.current = requestAnimationFrame(animate);
    return () => { if (skydropAnimRef.current) cancelAnimationFrame(skydropAnimRef.current); };
  }, [skydropVisualPhase, setSkydropProgress, notifyGlobeReturnComplete]);

  // ══════════════════════════════════════════════
  // STACK — Phase transitions
  // ══════════════════════════════════════════════
  useEffect(() => {
    const phase = stackVisualPhaseRef.current;

    if (blastState === "stack_intro" && phase === "idle") {
      const hero = captureHeroRect();
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const vmin = Math.min(vw, vh);
      frozenStackEndpointsRef.current = {
        hx: hero ? hero.cx : vw * 0.65,
        hy: hero ? hero.cy : vh * 0.5,
        hs: hero ? hero.size : vmin * 0.45,
        fx: vw / 2, fy: vh * 0.88, fs: vmin * 0.8,
      };
      preApplyFixed(61);
      stackAnimProgressRef.current = 0;
      stackVisualPhaseRef.current = "entering";
      setStackVisualPhase("entering");
    } else if (blastState === "stack_outro" && (phase === "active" || phase === "entering")) {
      stackVisualPhaseRef.current = "exiting";
      setStackVisualPhase("exiting");
    } else if (blastState === "hero_default" && phase !== "idle" && phase !== "exiting") {
      stackVisualPhaseRef.current = "idle";
      setStackVisualPhase("idle");
      stackAnimProgressRef.current = 0;
      setStackProgress(0);
      frozenStackEndpointsRef.current = null;
    }
  }, [blastState, setStackProgress, captureHeroRect, preApplyFixed]);

  // STACK — Animation loop
  useEffect(() => {
    if (stackVisualPhase === "idle" || stackVisualPhase === "active") return;
    if (stackAnimRef.current) cancelAnimationFrame(stackAnimRef.current);

    const target = stackVisualPhase === "entering" ? 1 : 0;
    const duration = stackVisualPhase === "entering" ? ENTER_DURATION : EXIT_DURATION;
    const start = performance.now();
    const from = stackAnimProgressRef.current;

    const animate = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const eased = cubicOut(raw);
      const val = from + (target - from) * eased;
      stackAnimProgressRef.current = val;

      if (raw < 1) {
        stackAnimRef.current = requestAnimationFrame(animate);
      } else {
        stackAnimProgressRef.current = target;
        if (target === 1) {
          stackVisualPhaseRef.current = "active";
          setStackVisualPhase("active");
          setStackProgress(1);
        } else {
          stackVisualPhaseRef.current = "idle";
          setStackVisualPhase("idle");
          frozenStackEndpointsRef.current = null;
          setStackProgress(0);
          notifyGlobeReturnComplete();
        }
      }
    };

    stackAnimRef.current = requestAnimationFrame(animate);
    return () => { if (stackAnimRef.current) cancelAnimationFrame(stackAnimRef.current); };
  }, [stackVisualPhase, setStackProgress, notifyGlobeReturnComplete]);

  // ══════════════════════════════════════════════
  // DOM POSITIONING LOOP — bypasses React rendering entirely
  // Reads progress refs and writes to DOM directly for 60fps
  // ══════════════════════════════════════════════
  useEffect(() => {
    const el = globeWrapperRef.current;
    if (!el) return;

    const anyActive = blastVisualPhase !== "idle" || skydropVisualPhase !== "idle" || stackVisualPhase !== "idle";
    if (!anyActive) {
      // Restore normal responsive layout
      el.style.cssText = '';
      return;
    }

    let rafId: number;
    const tick = () => {
      let cx = 0, cy = 0, size = 0, zIdx = 10;
      let hasEp = false;

      if (stackVisualPhaseRef.current !== "idle") {
        const ep = frozenStackEndpointsRef.current;
        if (ep) {
          const t = stackAnimProgressRef.current;
          cx = ep.hx + (ep.fx - ep.hx) * t;
          cy = ep.hy + (ep.fy - ep.hy) * t;
          size = ep.hs + (ep.fs - ep.hs) * t;
          zIdx = 61;
          hasEp = true;
        }
      } else if (skydropVisualPhaseRef.current !== "idle") {
        const ep = frozenSkydropEndpointsRef.current;
        if (ep) {
          const t = skydropAnimProgressRef.current;
          cx = ep.hx + (ep.fx - ep.hx) * t;
          cy = ep.hy + (ep.fy - ep.hy) * t;
          size = ep.hs + (ep.fs - ep.hs) * t;
          zIdx = 61;
          hasEp = true;
        }
      } else if (blastVisualPhaseRef.current !== "idle") {
        const ep = frozenEndpointsRef.current;
        if (ep) {
          const t = blastProgressRef.current;
          cx = ep.hx + (ep.tx - ep.hx) * t;
          cy = ep.hy + (ep.ty - ep.hy) * t;
          size = ep.hs + (ep.ts - ep.hs) * t;
          zIdx = 11;
          hasEp = true;
        }
      }

      if (hasEp) {
        el.style.position = 'fixed';
        el.style.left = '0px';
        el.style.top = '0px';
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.style.transform = `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0)`;
        el.style.zIndex = String(zIdx);
        el.style.pointerEvents = 'none';
        el.style.willChange = 'transform, width, height';
        el.style.maxWidth = 'none';
        el.style.setProperty('aspect-ratio', 'auto');
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [blastVisualPhase, skydropVisualPhase, stackVisualPhase]);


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
            {/* Globe wrapper — always uses default responsive classes.
                During transitions, the rAF DOM loop overrides with inline fixed positioning. */}
            <div
              ref={globeWrapperRef}
              className="relative aspect-square overflow-visible w-full max-w-[18rem] sm:max-w-[24rem] md:max-w-[36rem] lg:max-w-[46rem] xl:max-w-[52rem] 2xl:max-w-[58rem]"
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
                  inset: blastVisualPhase === "centered" || skydropVisualPhase === "active" || stackVisualPhase === "active" ? "-8%" : "0",
                  transition: "inset 0.8s cubic-bezier(0.16, 1, 0.3, 1), filter 0.8s ease, opacity 0.8s ease",
                  filter: stackVisualPhase === "active" ? "blur(3px) brightness(0.92)" : "none",
                  opacity: stackVisualPhase === "active" ? 0.55 : 1,
                }}
              >
                <GlobeCanvas
                  onSelectCity={handleSelectCity}
                  selectedSlug={cardCity?.slug ?? null}
                  photoPinSuppressed={blastRoundActive || cardOpen || pinActivityLevel !== "idle"}
                  isMobile={isMobile}
                  onPhotoPinClick={handleSelectCity}
                  pinActivityLevel={pinActivityLevel}
                  isBlastMode={blastVisualPhase === "centered" || skydropVisualPhase === "active"}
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
            <div className="relative">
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
              {/* Speech bubble tail */}
              <span
                className="absolute left-1/2 -translate-x-1/2"
                style={{
                  bottom: "-6px",
                  width: 0,
                  height: 0,
                  borderLeft: "6px solid transparent",
                  borderRight: "6px solid transparent",
                  borderTop: "6px solid hsla(40, 60%, 95%, 0.95)",
                }}
              />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </section>
  );
};

export default HeroSection;

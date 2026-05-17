import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import GlobeCanvas, { type GlobeCanvasHandle } from "./globe/GlobeCanvas";
import CitySearch from "./CitySearch";
import { applySearchToCityFinder } from "@/lib/cityFinderBus";
import CityCard from "./CityCard";
import PartnerLogoStrip from "./PartnerLogoStrip";
import HeroBus from "./HeroBus";
import Countdown from "./Countdown";
import PizzaRain from "./PizzaRain";
import { GlobeCity } from "./globe/globeData";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { useInViewport } from "@/hooks/use-performance";
import { PixelButton } from "./ui/pixel-button";
import { track } from "@/lib/analytics";
import { setSearchActive } from "@/lib/searchActivity";
import { clearAllGlobeHovers } from "@/lib/globeHoverState";
import { setSelectedGlobeSlug } from "@/lib/globeSelectionState";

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


const HeroSection = () => {
  const isMobile = useIsMobile();
  const [cardCity, setCardCity] = useState<GlobeCity | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroInView = useInViewport(heroRef);
  const globeWrapperRef = useRef<HTMLDivElement>(null);
  const globeRef = useRef<GlobeCanvasHandle>(null);
  const [blastGlobeSize, setBlastGlobeSize] = useState(0);
  const [shouts, setShouts] = useState<ShoutBubble[]>([]);
  const [rainTrigger] = useState(0);
  const { setSelectedCitySlug, blastRoundActive, pinActivityLevel, blastState, skydropProgress, setSkydropProgress, stackProgress, setStackProgress } = usePizzaCounter();
  const isBlastTransition = blastState === "bonus_blast_intro" || blastState === "bonus_blast_active" || blastState === "bonus_blast_outro";
  const isSkydropTransition = blastState === "skydrop_intro" || blastState === "skydrop_active" || blastState === "skydrop_score" || blastState === "skydrop_outro";
  const isStackTransition = blastState === "stack_intro" || blastState === "stack_active" || blastState === "stack_score" || blastState === "stack_outro";
  const isBonusStage = isBlastTransition || isSkydropTransition || isStackTransition || blastRoundActive;

  // ── Deterministic skydrop transition with phase-locked animation ──
  type SkydropVisualPhase = "idle" | "entering" | "active" | "exiting";
  const [skydropVisualPhase, setSkydropVisualPhase] = useState<SkydropVisualPhase>("idle");
  const skydropVisualPhaseRef = useRef<SkydropVisualPhase>("idle");
  const [skydropAnimProgress, setSkydropAnimProgress] = useState(0);
  const skydropAnimProgressRef = useRef(0);
  const skydropAnimRef = useRef<number>(0);
  const frozenSkydropEndpointsRef = useRef<{
    hx: number; hy: number; hs: number;
    fx: number; fy: number; fs: number;
  } | null>(null);
  const isSkydropAnimating = skydropVisualPhase !== "idle" && skydropVisualPhase !== "active";

  // ── Deterministic stack transition with phase-locked animation ──
  type StackVisualPhase = "idle" | "entering" | "active" | "exiting";
  const [stackVisualPhase, setStackVisualPhase] = useState<StackVisualPhase>("idle");
  const stackVisualPhaseRef = useRef<StackVisualPhase>("idle");
  const [stackAnimProgress, setStackAnimProgress] = useState(0);
  const stackAnimProgressRef = useRef(0);
  const stackAnimRef = useRef<number>(0);
  const frozenStackEndpointsRef = useRef<{
    hx: number; hy: number; hs: number;
    fx: number; fy: number; fs: number;
  } | null>(null);
  const isStackAnimating = stackVisualPhase !== "idle" && stackVisualPhase !== "active";

  // ── Deterministic blast transition with phase-locked animation ──
  type BlastVisualPhase = "idle" | "entering" | "centered" | "exiting";
  const [blastProgress, setBlastProgress] = useState(0);
  const blastAnimRef = useRef<number>(0);
  const blastProgressRef = useRef(0);
  const [blastVisualPhase, setBlastVisualPhase] = useState<BlastVisualPhase>("idle");
  const blastVisualPhaseRef = useRef<BlastVisualPhase>("idle");

  // Frozen endpoints — captured ONCE at intro start, reused for outro
  const frozenEndpointsRef = useRef<{
    hx: number; hy: number; hs: number;
    tx: number; ty: number; ts: number;
  } | null>(null);

  const precomputeBlastSize = useCallback(() => {
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const vmax = Math.max(vw, vh);
    const portholeDiameter = (320 / 1000) * 2 * vmax;
    return Math.min(portholeDiameter * 0.82, vw * 0.85, vh * 0.85);
  }, []);

  // Phase transitions — only fire at state boundaries, never restart mid-flight
  useEffect(() => {
    const phase = blastVisualPhaseRef.current;

    if (blastState === "bonus_blast_intro" && phase === "idle") {
      // Scroll to top so the hero is in viewport, then measure fresh coordinates
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => {
        const el = globeWrapperRef.current;
        const vw = document.documentElement.clientWidth;
        const vh = window.innerHeight;
        const targetSize = precomputeBlastSize();
        setBlastGlobeSize(targetSize);

        // Measure fresh from DOM after scroll
        const rect = el?.getBoundingClientRect();
        frozenEndpointsRef.current = {
          hx: rect ? rect.left + rect.width / 2 : vw * 0.65,
          hy: rect ? rect.top + rect.height / 2 : vh * 0.5,
          hs: rect ? Math.max(rect.width, rect.height) : Math.min(vw, vh) * 0.45,
          tx: vw / 2,
          ty: vh / 2,
          ts: targetSize,
        };
        blastVisualPhaseRef.current = "entering";
        setBlastVisualPhase("entering");
      });
    } else if (blastState === "bonus_blast_outro" && (phase === "centered" || phase === "entering")) {
      // Reuse the hero endpoints captured at intro start — they're already correct
      // (measured after scroll-to-top). No re-measure needed; the globe is position:fixed
      // at center so getBoundingClientRect would return the wrong values.
      window.scrollTo({ top: 0, behavior: 'instant' });
      blastVisualPhaseRef.current = "exiting";
      setBlastVisualPhase("exiting");
    } else if (blastState === "hero_default" && phase !== "idle" && phase !== "exiting") {
      // Force-reset safety
      blastVisualPhaseRef.current = "idle";
      setBlastVisualPhase("idle");
      blastProgressRef.current = 0;
      setBlastProgress(0);
      frozenEndpointsRef.current = null;
    }
  }, [blastState, precomputeBlastSize]);

  // Animation loop — driven by visual phase, NEVER restarts on game state changes
  useEffect(() => {
    if (blastVisualPhase === "idle" || blastVisualPhase === "centered") return;
    if (blastAnimRef.current) cancelAnimationFrame(blastAnimRef.current);

    const target = blastVisualPhase === "entering" ? 1 : 0;
    const duration = 900;
    const start = performance.now();
    const from = blastProgressRef.current;

    const animate = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 3);
      const val = from + (target - from) * eased;
      blastProgressRef.current = val;
      setBlastProgress(val);

      if (raw < 1) {
        blastAnimRef.current = requestAnimationFrame(animate);
      } else {
        if (target === 1) {
          blastVisualPhaseRef.current = "centered";
          setBlastVisualPhase("centered");
        } else {
          blastVisualPhaseRef.current = "idle";
          setBlastVisualPhase("idle");
          frozenEndpointsRef.current = null;
        }
      }
    };

    blastAnimRef.current = requestAnimationFrame(animate);
    return () => { if (blastAnimRef.current) cancelAnimationFrame(blastAnimRef.current); };
  }, [blastVisualPhase]);

  const isBlastAnimating = blastVisualPhase !== "idle";

  // ── Deterministic skydrop phase transitions ──
  useEffect(() => {
    const phase = skydropVisualPhaseRef.current;

    if (blastState === "skydrop_intro" && phase === "idle") {
      // Scroll to top and measure fresh from DOM — mirrors blast intro fix
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => {
        const el = globeWrapperRef.current;
        const vw = document.documentElement.clientWidth;
        const vh = window.innerHeight;
        const vmin = Math.min(vw, vh);
        const rect = el?.getBoundingClientRect();
        frozenSkydropEndpointsRef.current = {
          hx: rect ? rect.left + rect.width / 2 : vw * 0.65,
          hy: rect ? rect.top + rect.height / 2 : vh * 0.5,
          hs: rect ? Math.max(rect.width, rect.height) : vmin * 0.45,
          fx: vw / 2,
          fy: vh * 1.25,
          fs: vmin * 0.7,
        };
        skydropVisualPhaseRef.current = "entering";
        setSkydropVisualPhase("entering");
      });
    } else if ((blastState === "skydrop_outro" || blastState === "hero_default") && (phase === "active" || phase === "entering")) {
      // Trigger smooth exit — reuse frozen hero endpoints, don't re-measure
      window.scrollTo({ top: 0, behavior: 'instant' });
      skydropVisualPhaseRef.current = "exiting";
      setSkydropVisualPhase("exiting");
    } else if (blastState === "hero_default" && phase !== "idle" && phase !== "exiting") {
      // Force-reset safety — only for unexpected states
      skydropVisualPhaseRef.current = "idle";
      setSkydropVisualPhase("idle");
      skydropAnimProgressRef.current = 0;
      setSkydropAnimProgress(0);
      setSkydropProgress(0);
      frozenSkydropEndpointsRef.current = null;
    }
  }, [blastState, setSkydropProgress]);

  // Skydrop animation loop — driven by visual phase
  useEffect(() => {
    if (skydropVisualPhase === "idle" || skydropVisualPhase === "active") return;
    if (skydropAnimRef.current) cancelAnimationFrame(skydropAnimRef.current);

    const target = skydropVisualPhase === "entering" ? 1 : 0;
    const duration = skydropVisualPhase === "entering" ? 1000 : 2000;
    const start = performance.now();
    const from = skydropAnimProgressRef.current;

    const animate = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 3);
      const val = from + (target - from) * eased;
      skydropAnimProgressRef.current = val;
      setSkydropAnimProgress(val);
      setSkydropProgress(val);

      if (raw < 1) {
        skydropAnimRef.current = requestAnimationFrame(animate);
      } else {
        if (target === 1) {
          skydropVisualPhaseRef.current = "active";
          setSkydropVisualPhase("active");
        } else {
          // Keep globe fixed at hero coords momentarily to avoid snap from fixed→flow
          // Wait two frames for layout to settle before releasing to normal flow
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              skydropVisualPhaseRef.current = "idle";
              setSkydropVisualPhase("idle");
              frozenSkydropEndpointsRef.current = null;
            });
          });
        }
      }
    };

    skydropAnimRef.current = requestAnimationFrame(animate);
    return () => { if (skydropAnimRef.current) cancelAnimationFrame(skydropAnimRef.current); };
  }, [skydropVisualPhase, setSkydropProgress]);

  // ── Deterministic stack phase transitions ──
  useEffect(() => {
    const phase = stackVisualPhaseRef.current;

    if (blastState === "stack_intro" && phase === "idle") {
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => {
        const el = globeWrapperRef.current;
        const vw = document.documentElement.clientWidth;
        const vh = window.innerHeight;
        const vmin = Math.min(vw, vh);
        const rect = el?.getBoundingClientRect();
        frozenStackEndpointsRef.current = {
          hx: rect ? rect.left + rect.width / 2 : vw * 0.65,
          hy: rect ? rect.top + rect.height / 2 : vh * 0.5,
          hs: rect ? Math.max(rect.width, rect.height) : vmin * 0.45,
          fx: vw / 2,
          fy: vh * 1.4,
          fs: vmin * 1.2,
        };
        stackVisualPhaseRef.current = "entering";
        setStackVisualPhase("entering");
      });
    } else if ((blastState === "stack_outro" || blastState === "hero_default") && (phase === "active" || phase === "entering")) {
      // Start or continue smooth exit — mirrors Sky Drop safeguard
      window.scrollTo({ top: 0, behavior: 'instant' });
      stackVisualPhaseRef.current = "exiting";
      setStackVisualPhase("exiting");
    } else if (blastState === "hero_default" && phase !== "idle" && phase !== "exiting") {
      // Emergency fallback — should rarely fire now that hero_default is delayed
      stackVisualPhaseRef.current = "idle";
      setStackVisualPhase("idle");
      stackAnimProgressRef.current = 0;
      setStackAnimProgress(0);
      setStackProgress(0);
      frozenStackEndpointsRef.current = null;
    }
  }, [blastState, setStackProgress]);

  // Stack animation loop — entering has a subtle overshoot bounce
  useEffect(() => {
    if (stackVisualPhase === "idle" || stackVisualPhase === "active") return;
    if (stackAnimRef.current) cancelAnimationFrame(stackAnimRef.current);

    const isEntering = stackVisualPhase === "entering";
    const target = isEntering ? 1 : 0;
    const duration = isEntering ? 1400 : 2000;
    const start = performance.now();
    const from = stackAnimProgressRef.current;

    // Overshoot ease for entering: goes slightly past 1.0 then settles
    const overshootEase = (t: number): number => {
      // Custom spring-like ease: overshoot by ~2% then settle
      const s = 1.4; // overshoot amount
      return 1 - Math.pow(1 - t, 3) * (1 + s * (1 - t));
    };

    const animate = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(elapsed / duration, 1);
      const eased = isEntering ? overshootEase(raw) : (1 - Math.pow(1 - raw, 3));
      const val = from + (target - from) * eased;
      stackAnimProgressRef.current = val;
      setStackAnimProgress(val);
      setStackProgress(val);

      if (raw < 1) {
        stackAnimRef.current = requestAnimationFrame(animate);
      } else {
        // Snap to exact target
        stackAnimProgressRef.current = target;
        setStackAnimProgress(target);
        setStackProgress(target);
        if (target === 1) {
          stackVisualPhaseRef.current = "active";
          setStackVisualPhase("active");
        } else {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              stackVisualPhaseRef.current = "idle";
              setStackVisualPhase("idle");
              frozenStackEndpointsRef.current = null;
            });
          });
        }
      }
    };

    stackAnimRef.current = requestAnimationFrame(animate);
    return () => { if (stackAnimRef.current) cancelAnimationFrame(stackAnimRef.current); };
  }, [stackVisualPhase, setStackProgress]);

  // ── Continuously cache the hero globe rect while in default mode ──
  const cachedHeroRectRef = useRef<{ cx: number; cy: number; size: number } | null>(null);

  useEffect(() => {
    const el = globeWrapperRef.current;
    if (!el) return;

    const measure = () => {
      // Only update cache while globe is in normal flow
      if (isSkydropTransition || isStackTransition || isBlastAnimating || isSkydropAnimating || isStackAnimating) return;
      const rect = el.getBoundingClientRect();
      cachedHeroRectRef.current = {
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        size: Math.max(rect.width, rect.height),
      };
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    // rAF-throttle scroll: iOS Safari fires scroll events at ~60Hz and any
    // synchronous getBoundingClientRect on the listener path forces a layout
    // flush, hurting INP and scroll smoothness. Coalesce into one read per frame.
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        measure();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [isSkydropTransition, isStackTransition, isBlastAnimating, isSkydropAnimating, isStackAnimating]);

  // No live resize updates during blast or skydrop — endpoints are frozen


  const handleSelectCity = useCallback((city: GlobeCity) => {
    if (blastState !== "hero_default") return;
    track("city_card_open", { slug: city.slug, name: city.name, source: "globe" });
    setCardCity(city);
    setCardOpen(true);
    setSelectedCitySlug(city.slug);
    // Broadcast to globe markers via the per-slug subscription store. This is
    // the only path that drives the marker "selected" visual now — no prop
    // drilling, no full-tree re-render.
    setSelectedGlobeSlug(city.slug);
  }, [setSelectedCitySlug, blastState]);

  const handleHeroSearchSelect = useCallback((city: GlobeCity) => {
    if (blastState !== "hero_default") return;
    track("hero_search_select", { slug: city.slug, name: city.name });
    globeRef.current?.focusOnLatLng(city.lat, city.lng);
    setCardCity(city);
    setCardOpen(true);
    setSelectedCitySlug(city.slug);
    setSelectedGlobeSlug(city.slug);
  }, [setSelectedCitySlug, blastState]);

  // Treat an open city card as "search active" so the floating bus and
  // falling pizza boxes fade out (matching the search-results behavior).
  // Also flush any lingering marker hover so a tooltip can't sit alongside
  // or behind the freshly opened card.
  useEffect(() => {
    setSearchActive(cardOpen);
    if (cardOpen) clearAllGlobeHovers();
    if (!cardOpen) return;
    return () => setSearchActive(false);
  }, [cardOpen]);

  // Click outside the globe (and outside the city card) dismisses the selection.
  useEffect(() => {
    if (!cardOpen) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t) return;
      if (t.closest("[data-globe-root]")) return;
      if (t.closest("[data-city-card]")) return;
      setCardOpen(false);
      setSelectedCitySlug(null);
      setSelectedGlobeSlug(null);
    };
    // Defer to avoid catching the same click that opened the card.
    const id = window.setTimeout(() => {
      document.addEventListener("pointerdown", onDown, true);
    }, 0);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [cardOpen, setSelectedCitySlug]);

  const handleShowAllInFinder = useCallback((query: string) => {
    track("hero_search_show_all", { query });
    applySearchToCityFinder({ query });
  }, []);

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
            <img src={pizzadaoLogo} alt="PizzaDAO" decoding="async" className="h-4 sm:h-5 md:h-6 w-auto" />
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
            className="flex flex-col sm:flex-row items-stretch sm:items-center lg:items-start gap-3 mt-5 sm:mt-8 w-full sm:w-auto"
          >
            <PixelButton asChild variant="primary" size="xl">
              <a href="#cities">Find Your Party</a>
            </PixelButton>
            <PixelButton asChild variant="outline" size="xl">
              <a href="https://www.rsv.pizza/gpp" target="_blank" rel="noopener noreferrer">
                Host a Party
              </a>
            </PixelButton>
          </motion.div>

          {/* Presented by PizzaDAO — trusted organizer badge */}
          <motion.a
            href="https://pizzadao.org"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("hero_pizzadao_badge", { href: "https://pizzadao.org" })}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5 }}
            whileHover={{ y: -1 }}
            className="group mt-3 sm:mt-4 inline-flex items-center gap-2.5 self-center lg:self-start px-3.5 py-1.5 rounded-full border-2 transition-shadow duration-200"
            style={{
              background: "hsla(0, 0%, 100%, 0.85)",
              borderColor: "hsl(var(--border) / 0.6)",
              boxShadow: "0 2px 0 0 hsl(var(--border) / 0.6)",
            }}
          >
            <img src={pizzadaoLogo} alt="PizzaDAO" className="w-5 h-5 object-contain" />
            <span className="font-hub text-[11px] sm:text-xs text-foreground/80">
              Presented by <strong className="font-semibold text-foreground">PizzaDAO</strong>
            </span>
            <span className="font-hub text-[11px] sm:text-xs text-primary/80 group-hover:text-primary transition-colors hidden sm:inline">
              Explore the community →
            </span>
            <span className="font-hub text-[11px] text-primary/80 group-hover:text-primary transition-colors sm:hidden">
              →
            </span>
          </motion.a>

          {/* Hero search — direct hand-off to the lower Find Your Party section */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 0.5 }}
            className="mt-4 sm:mt-5 w-full sm:max-w-sm relative z-[20]"
          >
            <CitySearch
              onSelectCity={handleHeroSearchSelect}
              onShowAllInFinder={handleShowAllInFinder}
              placeholder="Search city or country…"
            />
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
              className={(isSkydropAnimating || skydropVisualPhase === "active") || (isStackAnimating || stackVisualPhase === "active") || isBlastAnimating
                ? "overflow-visible"
                : "relative aspect-square overflow-visible w-full max-w-[18rem] sm:max-w-[24rem] md:max-w-[36rem] lg:max-w-[46rem] xl:max-w-[52rem] 2xl:max-w-[58rem]"
              }
              style={(isStackAnimating || stackVisualPhase === "active") ? (() => {
                const t = stackAnimProgressRef.current;
                const ep = frozenStackEndpointsRef.current;
                if (!ep) return {};
                const cx = ep.hx + (ep.fx - ep.hx) * t;
                const cy = ep.hy + (ep.fy - ep.hy) * t;
                const size = ep.hs + (ep.fs - ep.hs) * t;
                return {
                  position: "fixed" as const,
                  left: 0, top: 0,
                  transform: `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0)`,
                  width: size, height: size,
                  zIndex: 61,
                  pointerEvents: "none" as const,
                  willChange: "transform, width, height",
                };
              })() : (isSkydropAnimating || skydropVisualPhase === "active") ? (() => {
                const t = skydropAnimProgressRef.current;
                const ep = frozenSkydropEndpointsRef.current;
                if (!ep) return {};
                const cx = ep.hx + (ep.fx - ep.hx) * t;
                const cy = ep.hy + (ep.fy - ep.hy) * t;
                const size = ep.hs + (ep.fs - ep.hs) * t;
                return {
                  position: "fixed" as const,
                  left: 0, top: 0,
                  transform: `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0)`,
                  width: size, height: size,
                  zIndex: 61,
                  pointerEvents: "none" as const,
                  willChange: "transform, width, height",
                };
              })() : isBlastAnimating ? (() => {
                const t = blastProgress;
                const ep = frozenEndpointsRef.current;
                if (!ep) return {};
                const cx = ep.hx + (ep.tx - ep.hx) * t;
                const cy = ep.hy + (ep.ty - ep.hy) * t;
                const size = ep.hs + (ep.ts - ep.hs) * t;
                return {
                  position: "fixed" as const,
                  left: 0, top: 0,
                  transform: `translate3d(${cx - size / 2}px, ${cy - size / 2}px, 0)`,
                  width: size, height: size,
                  zIndex: 11,
                  pointerEvents: "none" as const,
                  willChange: "transform, width, height",
                };
              })() : {}}
            >
              <div
                className="absolute inset-[-15%] pointer-events-none transition-all duration-700"
                style={{
                  background: "radial-gradient(circle at 50% 50%, hsla(199,78%,92%,0.5) 0%, hsla(199,78%,88%,0.15) 40%, transparent 70%)",
                }}
              />
              <div
                data-globe-root
                className="absolute overflow-visible"
                style={{
                  inset: blastVisualPhase === "centered" || skydropVisualPhase === "active" || stackVisualPhase === "active" ? "-8%" : "0",
                  transition: stackVisualPhase === "idle" && stackAnimProgressRef.current < 0.05
                    ? "inset 0.8s cubic-bezier(0.16, 1, 0.3, 1), filter 2s cubic-bezier(0.16, 1, 0.3, 1), opacity 2s cubic-bezier(0.16, 1, 0.3, 1)"
                    : "inset 0.8s cubic-bezier(0.16, 1, 0.3, 1), filter 0.8s ease, opacity 0.8s ease",
                  filter: (stackVisualPhase === "active" || skydropVisualPhase === "active") ? "blur(3px) brightness(0.92)" : "none",
                  opacity: stackVisualPhase === "active" ? 0.55 : skydropVisualPhase === "active" ? 0.25 : 1,
                }}
              >
                <GlobeCanvas
                  ref={globeRef}
                  onSelectCity={handleSelectCity}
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
        onClose={() => { setCardOpen(false); setSelectedCitySlug(null); setSelectedGlobeSlug(null); }}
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

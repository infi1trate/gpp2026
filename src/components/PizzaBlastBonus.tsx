import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import cannonDefault from "@/assets/cannon-default.png";
import cannonOn from "@/assets/cannon-on.png";
import { progression } from "@/lib/progression";

// Round duration and rain count are now tier-based (see progression.ts)
const PIZZAS_PER_BLAST = 24;
const MAX_VISIBLE_EMOJIS = 80;
const MAX_EXIT_RAIN_EMOJIS = 600;
const EMOJI_COUNT_PER_BLAST = 10;

// Entry phase durations (ms) — strict sequencing, total ~950ms
// Flash(50) → Focus(350, globe moves) → Rings(200) → Cannon(200) → Intro(200) → Ready
const PHASE_FLASH_DUR = 50;
const PHASE_FOCUS_DUR = 350;
const PHASE_RINGS_DUR = 200;
const PHASE_CANNON_DUR = 200;
const PHASE_INTRO_HOLD = 200;

interface BlastEmoji {
  x: number; y: number; targetX: number; targetY: number;
  progress: number; speed: number; rotation: number; spin: number; initialSize: number;
}

interface ImpactBurst { id: number; x: number; y: number; size: "sm" | "md" | "lg"; }
interface FloatingScore { id: number; x: number; y: number; value: string; isLarge: boolean; }
interface ReactionText { id: number; x: number; y: number; text: string; }
interface Puff { id: number; x: number; y: number; }
interface ImpactSpark { id: number; x: number; y: number; angle: number; distance: number; color: string; }
interface PayloadFlash { id: number; x: number; y: number; }

let puffId = 0;
let impactId = 0;
let scoreId = 0;
let reactionId = 0;
let sparkId = 0;
let payloadFlashId = 0;


// Pre-render pizza emoji for perf
let emojiCanvas: HTMLCanvasElement | null = null;
function getEmojiCanvas(size: number): HTMLCanvasElement {
  if (emojiCanvas && emojiCanvas.width === size * 2) return emojiCanvas;
  emojiCanvas = document.createElement("canvas");
  emojiCanvas.width = size * 2;
  emojiCanvas.height = size * 2;
  const ctx = emojiCanvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.fillText("🍕", size, size);
  return emojiCanvas;
}

const BONUS_MILESTONES = [50, 100, 250, 500];

const REACTION_PHRASES = [
  "SLICE MODE!", "WORLD FED!", "TOO CLEAN!", "ABSOLUTE HEAT!", "CHEESE RAIN!",
  "FEED THE PLANET!", "SAUCED!", "PIPING HOT!", "DOUBLE PEPPERONI!", "FULL DELIVERY!",
  "EXTRA CHEESE!", "GOING CRAZY!", "THIS IS CHAOS!", "CARBS ACTIVATED!", "WORLDWIDE!",
  "STACKED!", "OVERKILL!", "SUPREME MOVE!", "UNSTOPPABLE!", "THE OVEN IS HOT!",
  "DELIVERED!", "EVERYONE EATS!", "PLANET SERVED!", "FRESH OUT THE OVEN!", "BOOM!",
  "PERFECT!", "SEND IT!", "TOO EASY!", "HEAT CHECK!", "BIG SLICE ENERGY!",
  "FREE PIZZA FOREVER!", "ONE MORE PIE!", "SLICE STORM!", "DOUGH DOMINANCE!",
  "CHEESE CASCADE!", "ABSOLUTE CINEMA!", "WORLD CLASS DELIVERY!", "MOLTISSIMO!",
  "HOT DROP!", "SAUCE BOSS!", "FULL SEND!", "PARTY FED!", "OVEN STATUS: NUCLEAR!",
];

let lastReactionIdx = -1;
function getRandomReaction(): string {
  let idx = Math.floor(Math.random() * REACTION_PHRASES.length);
  if (idx === lastReactionIdx) idx = (idx + 1) % REACTION_PHRASES.length;
  lastReactionIdx = idx;
  return REACTION_PHRASES[idx];
}

type EntryPhase = "idle" | "flash" | "focus" | "rings" | "cannon" | "intro" | "ready";

const PizzaBlastBonus = () => {
  const { state, endBlastRound, blastState } = usePizzaCounter();
  const isAnnounce = state.phase === "blast-announce";
  const isActive = state.phase === "blast-active";
  const isTransitioningIn = blastState === "transitioningToBonus";
  const isTransitioningOut = blastState === "transitioningOut";

  // Tier-based config
  const tierConfig = progression.getConfig();
  const progTier = progression.getTier();
  const ROUND_DURATION = tierConfig.bonusDurationMs;
  const EXIT_RAIN_COUNT = tierConfig.exitRainCount;

  const [firing, setFiring] = useState(false);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [impacts, setImpacts] = useState<ImpactBurst[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [reactions, setReactions] = useState<ReactionText[]>([]);
  const [sparks, setSparks] = useState<ImpactSpark[]>([]);
  const [payloadFlashes, setPayloadFlashes] = useState<PayloadFlash[]>([]);
  const [globeHeatLevel, setGlobeHeatLevel] = useState(0);
  const [bonusCount, setBonusCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [cannonX, setCannonX] = useState(0.5);
  const [showEntryRings, setShowEntryRings] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [entryPhase, setEntryPhase] = useState<EntryPhase>("idle");
  const [showExitRain, setShowExitRain] = useState(false);
  const [showExitSummary, setShowExitSummary] = useState(false);
  const [exitPhase, setExitPhase] = useState<"blast" | "rain" | "total">("blast");
  const [rainBonusCount, setRainBonusCount] = useState(0);

  const roundStartRef = useRef(0);
  const frameRef = useRef<number>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const emojisRef = useRef<BlastEmoji[]>([]);
  const bonusCountRef = useRef(0);
  const endBlastRoundRef = useRef(endBlastRound);
  endBlastRoundRef.current = endBlastRound;
  const cannonXRef = useRef(0.5);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const hitCountRef = useRef(0);
  const lastMilestoneRef = useRef(0);
  const consecutiveHitsRef = useRef(0);
  const lastHitTimeRef = useRef(0);

  useEffect(() => { bonusCountRef.current = bonusCount; }, [bonusCount]);
  useEffect(() => { cannonXRef.current = cannonX; }, [cannonX]);

  // Track mouse/touch for cannon X
  useEffect(() => {
    if (!isActive && !isAnnounce && !isTransitioningIn) return;
    const handler = (e: MouseEvent) => {
      const vw = document.documentElement.clientWidth;
      cannonXRef.current = e.clientX / vw;
      setCannonX(cannonXRef.current);
    };
    const touchHandler = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const vw = document.documentElement.clientWidth;
        cannonXRef.current = e.touches[0].clientX / vw;
        setCannonX(cannonXRef.current);
      }
    };
    window.addEventListener("mousemove", handler);
    window.addEventListener("touchmove", touchHandler, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handler);
      window.removeEventListener("touchmove", touchHandler);
    };
  }, [isActive, isAnnounce, isTransitioningIn]);

  // Background music
  useEffect(() => {
    if (isAnnounce || isActive || isTransitioningIn) {
      const audio = new Audio("/sounds/tarantella.mp3");
      audio.loop = true;
      audio.volume = 0.22;
      audio.currentTime = 5;
      audio.play().catch(() => {});
      bgMusicRef.current = audio;
      return () => {
        const a = audio;
        const fadeOut = () => {
          if (a.volume > 0.03) {
            a.volume = Math.max(0, a.volume - 0.02);
            requestAnimationFrame(fadeOut);
          } else { a.pause(); a.currentTime = 0; }
        };
        fadeOut();
        bgMusicRef.current = null;
      };
    }
  }, [isAnnounce, isActive, isTransitioningIn]);

  // ── PHASED ENTRY SEQUENCE ──
  useEffect(() => {
    if (isAnnounce || isTransitioningIn) {
      // 1. Flash — title flash cue
      setEntryPhase("flash");
      setShowEntryRings(true);
      setExiting(false);
      setShowExitRain(false);
      setShowExitSummary(false);
      hitCountRef.current = 0;
      progression.trackBonusRound();
      lastMilestoneRef.current = 0;
      consecutiveHitsRef.current = 0;

      // 2. Focus — globe centers
      const t0 = setTimeout(() => setEntryPhase("focus"), PHASE_FLASH_DUR);

      // 3. Rings radiate
      const t1 = setTimeout(() => {
        setEntryPhase("rings");
        const whoomp = new Audio("/sounds/pizza-explosion.mp3");
        whoomp.volume = 0.12;
        whoomp.playbackRate = 0.6;
        whoomp.play().catch(() => {});
      }, PHASE_FLASH_DUR + PHASE_FOCUS_DUR);

      // 4. Cannon rises
      const t2 = setTimeout(() => setEntryPhase("cannon"), PHASE_FLASH_DUR + PHASE_FOCUS_DUR + PHASE_RINGS_DUR);

      // 5. Intro card
      const t3 = setTimeout(() => setEntryPhase("intro"), PHASE_FLASH_DUR + PHASE_FOCUS_DUR + PHASE_RINGS_DUR + PHASE_CANNON_DUR);

      // 6. Ready — gameplay active
      const t4 = setTimeout(() => setEntryPhase("ready"), PHASE_FLASH_DUR + PHASE_FOCUS_DUR + PHASE_RINGS_DUR + PHASE_CANNON_DUR + PHASE_INTRO_HOLD);

      return () => { clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
    } else if (isTransitioningOut) {
      setExiting(true);
      setEntryPhase("idle");
    } else if (!isActive) {
      if (showEntryRings) {
        setExiting(true);
        const t = setTimeout(() => {
          setShowEntryRings(false);
          setExiting(false);
          setShowExitRain(false);
          setShowExitSummary(false);
        }, 800);
        return () => clearTimeout(t);
      }
      setEntryPhase("idle");
    }
  }, [isAnnounce, isActive, isTransitioningIn, isTransitioningOut]);

  // Round timer
  useEffect(() => {
    if (!isActive) return;
    roundStartRef.current = Date.now();
    setBonusCount(0);
    setTimeLeft(ROUND_DURATION);
    emojisRef.current = [];

    const timer = setInterval(() => {
      const elapsed = Date.now() - roundStartRef.current;
      const remaining = Math.max(0, ROUND_DURATION - elapsed);
      setTimeLeft(remaining);

      if (bgMusicRef.current) {
        const progress = 1 - remaining / ROUND_DURATION;
        bgMusicRef.current.volume = 0.22 + progress * 0.13;
      }

      // Start pizza rain at final 100ms of the round (before round officially ends)
      if (remaining <= 100 && remaining > 0 && !showExitRain) {
        setShowExitRain(true);
      }

      if (remaining <= 0) {
        clearInterval(timer);
        const blastScore = bonusCountRef.current;

        // Phase 1: Show blast score + rain continues
        setExitPhase("rain");
        setShowExitSummary(true);
        setRainBonusCount(0);

        // Animate rain bonus count up
        let frame = 0;
        const totalFrames = 30;
        const step = () => {
          frame++;
          const progress = Math.min(frame / totalFrames, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setRainBonusCount(Math.round(EXIT_RAIN_COUNT * eased));
          if (frame < totalFrames) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);

        // Phase 2: Show total at 1200ms — immediately begin earth transition back
        setTimeout(() => {
          setExitPhase("total");
          setBonusCount(blastScore + EXIT_RAIN_COUNT);
          // Begin transitioning earth back NOW (under the reward card)
          endBlastRoundRef.current(blastScore + EXIT_RAIN_COUNT);
        }, 1200);

        // Phase 3: Stop rain at 1800ms
        setTimeout(() => {
          setShowExitRain(false);
        }, 1800);

        // Phase 4: Hide summary at 2800ms — user can resume naturally
        setTimeout(() => {
          setShowExitSummary(false);
          setExitPhase("blast");
        }, 2800);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [isActive, showExitRain]);

  // Globe heat decay
  useEffect(() => {
    if (!isActive) { setGlobeHeatLevel(0); return; }
    const decay = setInterval(() => {
      setGlobeHeatLevel(prev => Math.max(0, prev - 0.03));
    }, 200);
    return () => clearInterval(decay);
  }, [isActive]);

  // Scroll to top
  useEffect(() => {
    if (isAnnounce || isActive || isTransitioningIn) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [isAnnounce, isActive, isTransitioningIn]);

  // Canvas rendering
  useEffect(() => {
    if (!isActive && !showExitRain) { emojisRef.current = []; return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spriteSize = 64;
    const sprite = getEmojiCanvas(spriteSize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      let writeIdx = 0;
      const emojis = emojisRef.current;

      for (let i = 0; i < emojis.length; i++) {
        const e = emojis[i];
        e.progress += 0.008 + e.speed * 0.0008;
        if (e.progress >= 1) continue;

        const eased = 1 - (1 - e.progress) * (1 - e.progress);
        const currentX = e.x + (e.targetX - e.x) * eased;
        const currentY = e.y + (e.targetY - e.y) * eased;
        const scale = Math.max(0.05, 1 - e.progress * 0.9);
        const drawSize = e.initialSize * scale;
        if (drawSize < 3) continue;

        const alpha = Math.max(0, 1 - e.progress * 1.3);
        e.rotation += e.spin;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(currentX, currentY);
        ctx.rotate(e.rotation);
        const halfDraw = drawSize / 2;
        ctx.drawImage(sprite, 0, 0, spriteSize * 2, spriteSize * 2, -halfDraw, -halfDraw, drawSize, drawSize);
        ctx.restore();

        emojis[writeIdx++] = e;
      }
      emojisRef.current.length = Math.min(writeIdx, showExitRain ? MAX_EXIT_RAIN_EMOJIS : MAX_VISIBLE_EMOJIS);
      frameRef.current = requestAnimationFrame(draw);
    };

    frameRef.current = requestAnimationFrame(draw);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ctx.clearRect(0, 0, w, h);
    };
  }, [isActive, showExitRain]);

  // Exit pizza rain burst — 500 pizzas in staggered waves
  useEffect(() => {
    if (!showExitRain) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const TOTAL = EXIT_RAIN_COUNT;
    const WAVES = 5;
    const PER_WAVE = Math.ceil(TOTAL / WAVES);
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let wave = 0; wave < WAVES; wave++) {
      const t = setTimeout(() => {
        const emojis = emojisRef.current;
        for (let i = 0; i < PER_WAVE; i++) {
          const startX = Math.random() * w;
          emojis.push({
            x: startX,
            y: -20 - Math.random() * 200 - wave * 60,
            targetX: startX + (Math.random() - 0.5) * 150,
            targetY: h + 50 + Math.random() * 100,
            progress: 0,
            speed: 1.5 + Math.random() * 3.5,
            rotation: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.08,
            initialSize: 24 + Math.random() * 44,
          });
        }
      }, wave * 250);
      timers.push(t);
    }

    return () => timers.forEach(clearTimeout);
  }, [showExitRain]);

  const getImpactSize = useCallback((): "sm" | "md" | "lg" => {
    if (hitCountRef.current >= 50) return "lg";
    if (hitCountRef.current >= 25) return "md";
    return "sm";
  }, []);

  const checkMilestone = useCallback((count: number) => {
    for (const milestone of BONUS_MILESTONES) {
      if (count >= milestone && lastMilestoneRef.current < milestone) {
        lastMilestoneRef.current = milestone;
        const audio = new Audio("/sounds/wow.mp3");
        audio.volume = 0.25;
        audio.play().catch(() => {});
      }
    }
  }, []);

  const handleBlast = useCallback(() => {
    if (!isActive) return;
    if (Date.now() - roundStartRef.current > ROUND_DURATION) return;

    setFiring(true);
    setTimeout(() => setFiring(false), 200);

    const audio = new Audio("/sounds/pizza-explosion.mp3");
    audio.volume = 0.18;
    audio.playbackRate = 1.2 + Math.random() * 0.3;
    audio.play().catch(() => {});

    hitCountRef.current++;

    const now = Date.now();
    if (now - lastHitTimeRef.current < 400) {
      consecutiveHitsRef.current++;
    } else {
      consecutiveHitsRef.current = 1;
    }
    lastHitTimeRef.current = now;

    // Impact at globe center area — use clientWidth to exclude scrollbar
    const vw = document.documentElement.clientWidth;
    const targetX = vw / 2;
    const targetY = window.innerHeight / 2;
    const burst: ImpactBurst = {
      id: ++impactId,
      x: targetX + (Math.random() - 0.5) * 100,
      y: targetY + (Math.random() - 0.5) * 80,
      size: getImpactSize(),
    };
    setImpacts(prev => [...prev.slice(-4), burst]);
    setTimeout(() => setImpacts(prev => prev.filter(b => b.id !== burst.id)), 700);

    // Payload moment — every 8-12 hits, a denser cluster with flash
    const isPayloadMoment = hitCountRef.current > 0 && hitCountRef.current % (8 + Math.floor(Math.random() * 5)) === 0;

    // Radial sparks from impact point — 3-5 tiny sparks
    const sparkCount = isPayloadMoment ? 6 : 3 + Math.floor(Math.random() * 3);
    const SPARK_COLORS = [
      "hsl(45, 95%, 65%)", "hsl(30, 90%, 55%)", "hsl(5, 85%, 55%)",
      "hsl(50, 90%, 70%)", "hsl(0, 0%, 95%)",
    ];
    const newSparks: ImpactSpark[] = [];
    for (let i = 0; i < sparkCount; i++) {
      newSparks.push({
        id: ++sparkId,
        x: burst.x,
        y: burst.y,
        angle: (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.8,
        distance: 30 + Math.random() * (isPayloadMoment ? 60 : 35),
        color: SPARK_COLORS[i % SPARK_COLORS.length],
      });
    }
    setSparks(prev => [...prev.slice(-8), ...newSparks]);
    setTimeout(() => {
      const ids = new Set(newSparks.map(s => s.id));
      setSparks(prev => prev.filter(s => !ids.has(s.id)));
    }, 600);

    if (isPayloadMoment) {
      const flash: PayloadFlash = { id: ++payloadFlashId, x: targetX, y: targetY };
      setPayloadFlashes(prev => [...prev.slice(-1), flash]);
      setTimeout(() => setPayloadFlashes(prev => prev.filter(f => f.id !== flash.id)), 500);

      // Extra deeper audio thud
      const thud = new Audio("/sounds/pizza-explosion.mp3");
      thud.volume = 0.3;
      thud.playbackRate = 0.6;
      thud.play().catch(() => {});
    }

    // Globe heat — builds with consecutive hits, decays
    setGlobeHeatLevel(prev => Math.min(1, prev + (consecutiveHitsRef.current >= 5 ? 0.12 : 0.06)));

    // Floating score near impact — contextual position
    const isLargeScore = consecutiveHitsRef.current >= 8 || hitCountRef.current % 25 === 0 || isPayloadMoment;
    const scoreValue = isLargeScore ? `+${PIZZAS_PER_BLAST * 3}` : `+${PIZZAS_PER_BLAST}`;
    const score: FloatingScore = {
      id: ++scoreId,
      x: burst.x + (Math.random() - 0.5) * 40,
      y: burst.y + (Math.random() - 0.5) * 30,
      value: scoreValue,
      isLarge: isLargeScore,
    };
    setFloatingScores(prev => [...prev.slice(-6), score]);
    setTimeout(() => setFloatingScores(prev => prev.filter(s => s.id !== score.id)), 1000);

    // Contextual reaction text — near impact, not fixed position
    if (hitCountRef.current % (3 + Math.floor(Math.random() * 3)) === 0) {
      const reaction: ReactionText = {
        id: ++reactionId,
        x: targetX + (Math.random() - 0.5) * 220,
        y: targetY + (Math.random() - 0.5) * 140,
        text: getRandomReaction(),
      };
      setReactions(prev => [...prev.slice(-3), reaction]);
      setTimeout(() => setReactions(prev => prev.filter(r => r.id !== reaction.id)), 1200);
    }

    // Cannon tip puff
    const cannonPxW = vw >= 768 ? 400 : vw >= 640 ? 320 : 240;
    const cx = cannonXRef.current * vw;
    const tipY = window.innerHeight - cannonPxW * 0.92;
    const newPuff = { id: ++puffId, x: cx, y: tipY };
    setPuffs(prev => [...prev.slice(-3), newPuff]);
    setTimeout(() => setPuffs(prev => prev.filter(p => p.id !== newPuff.id)), 600);

    // Canvas emojis — more for payload moments
    const emojiCount = isPayloadMoment ? EMOJI_COUNT_PER_BLAST * 2 : EMOJI_COUNT_PER_BLAST;
    const emojis = emojisRef.current;
    for (let i = 0; i < emojiCount; i++) {
      emojis.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: tipY - 10 + (Math.random() - 0.5) * 20,
        targetX: targetX + (Math.random() - 0.5) * (isPayloadMoment ? 180 : 140),
        targetY: targetY + (Math.random() - 0.5) * (isPayloadMoment ? 130 : 100),
        progress: 0, speed: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.1,
        initialSize: isPayloadMoment ? 50 + Math.random() * 35 : 40 + Math.random() * 30,
      });
    }
    if (emojis.length > MAX_VISIBLE_EMOJIS) {
      emojisRef.current = emojis.slice(-MAX_VISIBLE_EMOJIS);
    }

    const newCount = bonusCountRef.current + PIZZAS_PER_BLAST;
    setBonusCount(newCount);
    checkMilestone(newCount);
  }, [isActive, getImpactSize, checkMilestone]);

  // Tap anywhere to blast — only when active
  useEffect(() => {
    if (!isActive) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      handleBlast();
    };
    window.addEventListener("click", handler);
    window.addEventListener("touchstart", handler, { passive: false });
    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("touchstart", handler);
    };
  }, [isActive, handleBlast]);

  if (!isAnnounce && !isActive && !showEntryRings && !isTransitioningIn && !isTransitioningOut && !showExitRain && !showExitSummary) return null;

  const vwWidth = typeof window !== "undefined" ? document.documentElement.clientWidth : 1000;
  const cannonPxWidth = vwWidth >= 768 ? 400 : vwWidth >= 640 ? 320 : 240;
  const cannonPixelLeft = cannonX * vwWidth - cannonPxWidth / 2;
  const timerProgress = 1 - timeLeft / ROUND_DURATION;
  const showCannon = entryPhase === "cannon" || entryPhase === "intro" || entryPhase === "ready" || isActive;

  return (
    <>
      {/* ── Concentric rings background ── */}
      <AnimatePresence>
        {showEntryRings && (
          <motion.div
            className="fixed inset-0 z-[150] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: exiting ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: exiting ? 0.6 : 0.3 }}
            style={{ pointerEvents: isActive ? "auto" : "none" }}
          >
            <svg
              className="absolute"
              style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: '200vmax', height: '200vmax' }}
              viewBox="0 0 1000 1000"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <mask id="globe-cutout">
                  <rect width="1000" height="1000" fill="white" />
                  <circle cx="500" cy="500" r="160" fill="black" />
                </mask>
              </defs>
              <g mask="url(#globe-cutout)">
                {[
                  { r: 900, color: "hsl(220, 35%, 8%)" },
                  { r: 780, color: "hsl(215, 40%, 14%)" },
                  { r: 670, color: "hsl(210, 42%, 20%)" },
                  { r: 570, color: "hsl(205, 45%, 26%)" },
                  { r: 480, color: "hsl(200, 48%, 32%)" },
                  { r: 400, color: "hsl(198, 50%, 38%)" },
                  { r: 330, color: "hsl(195, 52%, 44%)" },
                  { r: 270, color: "hsl(200, 48%, 36%)" },
                  { r: 220, color: "hsl(205, 45%, 30%)" },
                  { r: 175, color: "hsl(210, 42%, 24%)" },
                ].map((ring, i) => (
                  <motion.circle
                    key={`lt-ring-${i}`}
                    cx="500" cy="500"
                    r={ring.r}
                    fill={ring.color}
                    initial={{ r: 0, opacity: 0 }}
                    animate={{
                      r: exiting ? 0 : (entryPhase === "rings" || entryPhase === "cannon" || entryPhase === "intro" || entryPhase === "ready" || isActive) ? ring.r : 0,
                      opacity: exiting ? 0 : (entryPhase === "rings" || entryPhase === "cannon" || entryPhase === "intro" || entryPhase === "ready" || isActive) ? 1 : 0,
                    }}
                    transition={{
                      r: {
                        duration: exiting ? 0.4 : 0.5,
                        delay: exiting ? (9 - i) * 0.03 : i * 0.04,
                        ease: exiting ? [0.55, 0, 1, 0.45] : [0.34, 1.56, 0.64, 1],
                      },
                      opacity: { duration: exiting ? 0.2 : 0.15, delay: exiting ? (9 - i) * 0.03 : i * 0.04 },
                    }}
                  />
                ))}
              </g>
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Intro Card — proper container, not floating text ── */}
      <AnimatePresence>
        {(entryPhase === "intro" || (entryPhase === "ready" && !isActive)) && (
          <motion.div
            className="fixed inset-0 z-[162] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="flex flex-col items-center gap-2 px-10 sm:px-14 py-7 sm:py-9 rounded-3xl"
              style={{
                background: "hsla(220, 30%, 6%, 0.88)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 8px 48px hsla(0, 0%, 0%, 0.5), 0 0 0 1px hsla(0, 0%, 100%, 0.06)",
              }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <div
                className="font-hub-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-wide text-center"
                style={{
                  color: "hsl(var(--primary))",
                  textShadow: "0 4px 20px hsla(5, 85%, 50%, 0.45), 0 2px 6px hsla(0, 0%, 0%, 0.5)",
                }}
              >
                PIZZA BLAST BONUS
              </div>
              <div
                className="font-display text-base sm:text-lg font-medium tracking-wider text-center"
                style={{
                  color: "hsla(0, 0%, 95%, 0.85)",
                  textShadow: "0 1px 8px hsla(0, 0%, 0%, 0.4)",
                }}
              >
                Pizza the planet
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Exit celebration summary card — phased ── */}
      <AnimatePresence>
        {showExitSummary && (
          <motion.div
            className="fixed inset-0 z-[190] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35 }}
          >
            <motion.div
              className="flex flex-col items-center gap-2 px-10 sm:px-14 py-7 sm:py-9 rounded-3xl"
              style={{
                background: "hsla(220, 30%, 6%, 0.88)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 8px 48px hsla(0, 0%, 0%, 0.5), 0 0 40px hsla(45, 95%, 57%, 0.2), 0 0 0 1px hsla(0, 0%, 100%, 0.06)",
              }}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <AnimatePresence mode="wait">
                {exitPhase === "blast" && (
                  <motion.div key="blast-phase" className="flex flex-col items-center gap-2"
                    initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="font-hub-display text-2xl sm:text-3xl md:text-4xl font-bold"
                      style={{ color: "hsl(var(--pizza-yellow))" }}>
                      🍕 BONUS COMPLETE
                    </div>
                    <div className="font-display text-xl sm:text-2xl font-bold tabular-nums"
                      style={{ color: "hsla(0, 0%, 100%, 0.95)" }}>
                      +{bonusCount.toLocaleString()} pizzas
                    </div>
                  </motion.div>
                )}
                {exitPhase === "rain" && (
                  <motion.div key="rain-phase" className="flex flex-col items-center gap-2"
                    initial={{ opacity: 0, y: 10, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
                    transition={{ type: "spring", stiffness: 350, damping: 22 }}
                  >
                    <div className="font-hub-display text-2xl sm:text-3xl md:text-4xl font-bold"
                      style={{ color: "hsl(var(--primary))" }}>
                      🌧️ PIZZA RAIN BONUS
                    </div>
                    <motion.div className="font-display text-2xl sm:text-3xl font-bold tabular-nums"
                      style={{ color: "hsl(var(--pizza-yellow))" }}
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ repeat: Infinity, duration: 0.6 }}
                    >
                      +{rainBonusCount.toLocaleString()} extra
                    </motion.div>
                    <div className="font-display text-xs" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                      Bonus on your bonus! 🎁
                    </div>
                  </motion.div>
                )}
                {exitPhase === "total" && (
                  <motion.div key="total-phase" className="flex flex-col items-center gap-3"
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 18 }}
                  >
                    <div className="font-hub-display text-2xl sm:text-3xl md:text-4xl font-bold"
                      style={{ color: "hsl(var(--pizza-yellow))", textShadow: "0 0 24px hsla(45, 95%, 57%, 0.5)" }}>
                      🏆 TOTAL BONUS
                    </div>
                    <motion.div className="font-display text-3xl sm:text-4xl font-bold tabular-nums"
                      style={{ color: "hsla(0, 0%, 100%, 0.95)" }}
                      initial={{ scale: 1.3 }} animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 250, damping: 15 }}
                    >
                      +{bonusCount.toLocaleString()} pizzas
                    </motion.div>
                    <div className="font-display text-sm" style={{ color: "hsla(0, 0%, 100%, 0.55)" }}>
                      Feeding the world, one slice at a time 🌍
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pizza emoji canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[170]"
        style={{ contain: "strict" }}
      />

      {/* Puff effects */}
      <AnimatePresence>
        {puffs.map(p => (
          <motion.div
            key={p.id}
            className="fixed pointer-events-none z-[175] text-4xl"
            style={{ left: p.x - 20, top: p.y - 20 }}
            initial={{ scale: 0.3, opacity: 1 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            💨
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Impact bursts — contextual, near hits */}
      <AnimatePresence>
        {impacts.map(b => (
          <motion.div
            key={b.id}
            className="fixed pointer-events-none z-[168]"
            style={{ left: b.x, top: b.y, transform: "translate(-50%, -50%)" }}
            initial={{ scale: 0.2, opacity: 1 }}
            animate={{ scale: b.size === "lg" ? 3.5 : b.size === "md" ? 2.5 : 1.8, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div
              className="rounded-full"
              style={{
                width: b.size === "lg" ? 40 : b.size === "md" ? 28 : 18,
                height: b.size === "lg" ? 40 : b.size === "md" ? 28 : 18,
                background: `radial-gradient(circle, hsla(45, 95%, 60%, 0.7) 0%, hsla(5, 85%, 50%, 0.3) 60%, transparent 100%)`,
                boxShadow: `0 0 ${b.size === "lg" ? 24 : 12}px hsla(45, 95%, 57%, 0.5)`,
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Floating score popups — contextual near impact */}
      <AnimatePresence>
        {floatingScores.map(s => (
          <motion.div
            key={s.id}
            className="fixed pointer-events-none z-[176]"
            style={{ left: s.x, top: s.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 1, y: 0, scale: s.isLarge ? 1.3 : 0.9 }}
            animate={{ opacity: 0, y: -50, scale: s.isLarge ? 1.5 : 1.0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <span
              className="font-display font-bold tabular-nums whitespace-nowrap"
              style={{
                fontSize: s.isLarge ? "1.5rem" : "0.9rem",
                color: s.isLarge ? "hsl(45, 95%, 57%)" : "hsla(0, 0%, 100%, 0.9)",
                textShadow: s.isLarge
                  ? "0 2px 12px hsla(45, 95%, 55%, 0.6), 0 1px 4px hsla(0, 0%, 0%, 0.4)"
                  : "0 1px 6px hsla(0, 0%, 0%, 0.5)",
              }}
            >
              {s.value}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Reaction text — contextual, drifts from impact zone */}
      <AnimatePresence>
        {reactions.map(r => (
          <motion.div
            key={r.id}
            className="fixed pointer-events-none z-[177]"
            style={{ left: r.x, top: r.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, y: 10, scale: 0.7 }}
            animate={{ opacity: 1, y: -20, scale: 1 }}
            exit={{ opacity: 0, y: -60, scale: 0.6 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span
              className="font-hub-display font-bold whitespace-nowrap"
              style={{
                fontSize: "1.05rem",
                color: "hsla(0, 0%, 100%, 0.95)",
                textShadow: "0 2px 8px hsla(0, 0%, 0%, 0.6), 0 0 16px hsla(45, 95%, 57%, 0.25)",
                letterSpacing: "0.05em",
              }}
            >
              {r.text}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Radial impact sparks */}
      <AnimatePresence>
        {sparks.map(s => (
          <motion.div
            key={s.id}
            className="fixed pointer-events-none z-[169]"
            style={{ left: s.x, top: s.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            animate={{
              opacity: 0,
              x: Math.cos(s.angle) * s.distance,
              y: Math.sin(s.angle) * s.distance,
              scale: 0.3,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div
              className="rounded-full"
              style={{
                width: 5,
                height: 5,
                backgroundColor: s.color,
                boxShadow: `0 0 6px ${s.color}`,
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Payload flash — brief bright pulse on big hits */}
      <AnimatePresence>
        {payloadFlashes.map(f => (
          <motion.div
            key={f.id}
            className="fixed pointer-events-none z-[156] rounded-full"
            style={{ left: f.x, top: f.y, transform: "translate(-50%, -50%)" }}
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: 3, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <div
              className="rounded-full"
              style={{
                width: 60,
                height: 60,
                background: "radial-gradient(circle, hsla(45, 95%, 70%, 0.6) 0%, hsla(30, 90%, 55%, 0.25) 40%, transparent 80%)",
                boxShadow: "0 0 30px hsla(45, 95%, 60%, 0.4)",
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Globe warm glow — builds with sustained hits */}
      {isActive && (
        <motion.div
          className="fixed pointer-events-none z-[155] rounded-full"
          style={{
            left: "50%", top: "50%", transform: "translate(-50%, -50%)",
            width: 300, height: 300,
          }}
          animate={{
            scale: [1, 1.04, 1],
            opacity: globeHeatLevel > 0.1 ? [0.4 + globeHeatLevel * 0.3, 0.6 + globeHeatLevel * 0.3, 0.4 + globeHeatLevel * 0.3] : 0,
          }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background: `radial-gradient(circle, hsla(45, 95%, 60%, ${0.08 + globeHeatLevel * 0.15}) 0%, hsla(30, 90%, 50%, ${0.04 + globeHeatLevel * 0.08}) 40%, transparent 70%)`,
              boxShadow: globeHeatLevel > 0.3
                ? `0 0 ${20 + globeHeatLevel * 30}px hsla(45, 95%, 57%, ${globeHeatLevel * 0.25})`
                : "none",
            }}
          />
        </motion.div>
      )}

      {/* ── Cannon — rises from bottom only ── */}
      <AnimatePresence>
        {(showCannon || isAnnounce || isTransitioningIn) && (
          <motion.div
            className="fixed z-[165] pointer-events-none"
            style={{ bottom: 0, left: cannonPixelLeft, width: cannonPxWidth }}
            initial={{ y: 400 }}
            animate={{
              y: exiting ? 400
                : entryPhase === "cannon" ? 20
                : (entryPhase === "intro" || entryPhase === "ready" || isActive) ? 0
                : 400
            }}
            exit={{ y: 400 }}
            transition={
              entryPhase === "cannon"
                ? { type: "spring", stiffness: 280, damping: 14 }
                : exiting
                  ? { type: "spring", stiffness: 200, damping: 25 }
                  : { type: "spring", stiffness: 250, damping: 22 }
            }
          >
            <motion.img
              src={firing ? cannonOn : cannonDefault}
              alt="Pizza Cannon"
              className="w-[240px] sm:w-[320px] md:w-[400px]"
              animate={firing ? { y: [0, 8, -4, 0], rotate: [0, -2, 1, 0] } : { y: 0 }}
              transition={{ duration: 0.2 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bonus HUD — polished timer + score ── */}
      {isActive && (
        <motion.div
          className="fixed z-[180] pointer-events-none"
          style={{ top: "1.5rem", left: "50%", x: "-50%" }}
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.1 }}
        >
          <div
            className="flex flex-col items-center gap-2 px-8 sm:px-10 py-4 sm:py-5 rounded-2xl"
            style={{
              background: "hsla(220, 30%, 6%, 0.85)",
              backdropFilter: "blur(16px)",
              boxShadow: `0 4px 24px hsla(0, 0%, 0%, 0.4), 0 0 ${16 + timerProgress * 20}px hsla(45, 95%, 57%, ${0.1 + timerProgress * 0.2})`,
              border: "1px solid hsla(0, 0%, 100%, 0.06)",
            }}
          >
            <span
              className="font-display font-bold text-3xl sm:text-4xl tabular-nums"
              style={{ color: "hsl(var(--pizza-yellow))" }}
            >
              +{bonusCount}
            </span>
            {/* Timer bar */}
            <div className="w-44 sm:w-52 h-2 rounded-full overflow-hidden" style={{ background: "hsla(0, 0%, 100%, 0.1)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: timerProgress > 0.75
                    ? "linear-gradient(90deg, hsl(5, 85%, 50%), hsl(0, 90%, 45%))"
                    : timerProgress > 0.5
                      ? "linear-gradient(90deg, hsl(30, 90%, 50%), hsl(5, 85%, 50%))"
                      : "linear-gradient(90deg, hsl(45, 95%, 57%), hsl(30, 90%, 50%))",
                  boxShadow: timerProgress > 0.75 ? "0 0 8px hsla(5, 85%, 50%, 0.6)" : "none",
                }}
                animate={{ width: `${(1 - timerProgress) * 100}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="text-xs font-display tabular-nums" style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
              {(timeLeft / 1000).toFixed(1)}s
            </span>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default PizzaBlastBonus;

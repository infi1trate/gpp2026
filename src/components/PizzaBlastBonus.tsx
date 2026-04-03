import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import cannonDefault from "@/assets/cannon-default.png";
import cannonOn from "@/assets/cannon-on.png";

const ROUND_DURATION = 15000;
const PIZZAS_PER_BLAST = 24;
const MAX_VISIBLE_EMOJIS = 80;
const EMOJI_COUNT_PER_BLAST = 10;

// Entry phase durations (ms)
const PHASE_FOCUS_DUR = 250;
const PHASE_RINGS_DUR = 250;
const PHASE_CANNON_DUR = 300;

interface BlastEmoji {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  rotation: number;
  spin: number;
  initialSize: number;
}

interface Puff {
  id: number;
  x: number;
  y: number;
}

interface ImpactBurst {
  id: number;
  x: number;
  y: number;
  size: "sm" | "md" | "lg";
}

interface FloatingScore {
  id: number;
  x: number;
  y: number;
  value: string;
  isLarge: boolean;
}

interface ReactionText {
  id: number;
  x: number;
  y: number;
  text: string;
}

interface MilestonePop {
  id: number;
  label: string;
}

let puffId = 0;
let impactId = 0;
let scoreId = 0;
let milestonePopId = 0;
let reactionId = 0;

// Pre-render pizza emoji to an offscreen canvas for performance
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

// Milestone thresholds during bonus round
const BONUS_MILESTONES = [50, 100, 250, 500];

// Reaction text phrases
const REACTION_PHRASES = [
  // Core
  "INCREDIBLE!", "AMAZING!", "PERFECT!", "BOOM!", "NAILED IT!", "LET'S GO!", "INSANE!",
  // Pizza-themed
  "SAUCED!", "CHEESY!", "EXTRA CHEESE!", "SLICE MODE!", "CRUST MASTER!", "FULL DELIVERY!",
  "PIPING HOT!", "FRESH OUT THE OVEN!", "DOUBLE PEPPERONI!", "SUPREME MOVE!",
  // Meme / Fun
  "ABSOLUTE HEAT!", "TOO CLEAN!", "GOING CRAZY!", "WORLD FED!", "FEED THE PLANET!",
  "STACKED!", "OVERKILL!", "UNSTOPPABLE!", "THIS IS CHAOS!", "SEND IT!",
  // Community / Global
  "GLOBAL FEAST!", "EVERYONE EATS!", "WORLDWIDE!", "FEEDING THE WORLD!",
  "ALL HANDS FED!", "PLANET SERVED!", "DELIVERED!",
  // Wild cards
  "CARBS ACTIVATED!", "CHEESE RAIN!", "SLICE STORM!", "DOUGH DOMINANCE!",
  "PIZZA POWER!", "THE OVEN IS HOT!",
];

let lastReactionIdx = -1;
function getRandomReaction(): string {
  let idx = Math.floor(Math.random() * REACTION_PHRASES.length);
  if (idx === lastReactionIdx) idx = (idx + 1) % REACTION_PHRASES.length;
  lastReactionIdx = idx;
  return REACTION_PHRASES[idx];
}

type EntryPhase = "idle" | "focus" | "rings" | "cannon" | "ready";

const PizzaBlastBonus = () => {
  const { state, endBlastRound, blastState } = usePizzaCounter();
  const isAnnounce = state.phase === "blast-announce";
  const isActive = state.phase === "blast-active";
  const isTransitioningIn = blastState === "transitioningToBonus";
  const isTransitioningOut = blastState === "transitioningOut";
  const [firing, setFiring] = useState(false);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [impacts, setImpacts] = useState<ImpactBurst[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [reactions, setReactions] = useState<ReactionText[]>([]);
  const [milestonePops, setMilestonePops] = useState<MilestonePop[]>([]);
  const [bonusCount, setBonusCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [cannonX, setCannonX] = useState(0.5);
  const [showEntryRings, setShowEntryRings] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [entryPhase, setEntryPhase] = useState<EntryPhase>("idle");
  const [showExitRain, setShowExitRain] = useState(false);
  const [showExitSummary, setShowExitSummary] = useState(false);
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
      cannonXRef.current = e.clientX / window.innerWidth;
      setCannonX(cannonXRef.current);
    };
    const touchHandler = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        cannonXRef.current = e.touches[0].clientX / window.innerWidth;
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

  // Background music during blast round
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
          } else {
            a.pause();
            a.currentTime = 0;
          }
        };
        fadeOut();
        bgMusicRef.current = null;
      };
    }
  }, [isAnnounce, isActive, isTransitioningIn]);

  // ── PHASED ENTRY SEQUENCE ──
  useEffect(() => {
    if (isAnnounce || isTransitioningIn) {
      // Phase 1: Focus
      setEntryPhase("focus");
      setShowEntryRings(true);
      setExiting(false);
      setShowExitRain(false);
      setShowExitSummary(false);
      hitCountRef.current = 0;
      lastMilestoneRef.current = 0;
      consecutiveHitsRef.current = 0;

      const t1 = setTimeout(() => {
        // Phase 2: Rings
        setEntryPhase("rings");
        // Subtle whoomp sound
        const whoomp = new Audio("/sounds/pizza-explosion.mp3");
        whoomp.volume = 0.12;
        whoomp.playbackRate = 0.6;
        whoomp.play().catch(() => {});
      }, PHASE_FOCUS_DUR);

      const t2 = setTimeout(() => {
        // Phase 3: Cannon rises
        setEntryPhase("cannon");
      }, PHASE_FOCUS_DUR + PHASE_RINGS_DUR);

      const t3 = setTimeout(() => {
        // Phase 4: Ready
        setEntryPhase("ready");
      }, PHASE_FOCUS_DUR + PHASE_RINGS_DUR + PHASE_CANNON_DUR);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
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
    if (isActive) {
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

        if (remaining <= 0) {
          clearInterval(timer);
          // Trigger exit celebration with pizza rain
          const finalCount = bonusCountRef.current;
          setShowExitRain(true);
          setShowExitSummary(true);

          // End the round after celebration
          setTimeout(() => {
            endBlastRoundRef.current(finalCount);
            setShowExitRain(false);
          }, 2500);

          setTimeout(() => {
            setShowExitSummary(false);
          }, 3500);
        }
      }, 100);

      return () => clearInterval(timer);
    }
  }, [isActive]);

  // Scroll to top when blast starts
  useEffect(() => {
    if (isAnnounce || isActive || isTransitioningIn) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [isAnnounce, isActive, isTransitioningIn]);

  // Canvas rendering
  useEffect(() => {
    if (!isActive && !showExitRain) {
      emojisRef.current = [];
      return;
    }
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
        const t = e.progress;
        if (t >= 1) continue;

        const eased = 1 - (1 - t) * (1 - t);
        const currentX = e.x + (e.targetX - e.x) * eased;
        const currentY = e.y + (e.targetY - e.y) * eased;

        const scale = Math.max(0.05, 1 - t * 0.9);
        const drawSize = e.initialSize * scale;
        if (drawSize < 3) continue;

        const alpha = Math.max(0, 1 - t * 1.3);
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
      emojisRef.current.length = Math.min(writeIdx, MAX_VISIBLE_EMOJIS);

      frameRef.current = requestAnimationFrame(draw);
    };

    frameRef.current = requestAnimationFrame(draw);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ctx.clearRect(0, 0, w, h);
    };
  }, [isActive, showExitRain]);

  // Exit pizza rain — spawn falling pizzas across viewport
  useEffect(() => {
    if (!showExitRain) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const emojis = emojisRef.current;

    // Spawn a burst of pizzas falling from top
    for (let i = 0; i < 60; i++) {
      const startX = Math.random() * w;
      emojis.push({
        x: startX,
        y: -20 - Math.random() * 100,
        targetX: startX + (Math.random() - 0.5) * 100,
        targetY: h + 50,
        progress: 0,
        speed: 2 + Math.random() * 4,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.08,
        initialSize: 30 + Math.random() * 40,
      });
    }
  }, [showExitRain]);

  const getImpactSize = useCallback((): "sm" | "md" | "lg" => {
    const hits = hitCountRef.current;
    if (hits >= 50) return "lg";
    if (hits >= 25) return "md";
    return "sm";
  }, []);

  // Check for milestone feedback
  const checkMilestone = useCallback((count: number) => {
    for (const milestone of BONUS_MILESTONES) {
      if (count >= milestone && lastMilestoneRef.current < milestone) {
        lastMilestoneRef.current = milestone;
        const pop: MilestonePop = {
          id: ++milestonePopId,
          label: milestone >= 500 ? "🔥 LEGENDARY!" : milestone >= 250 ? "🎯 INCREDIBLE!" : milestone >= 100 ? "🚀 ON FIRE!" : "⚡ NICE!",
        };
        setMilestonePops(prev => [...prev.slice(-2), pop]);
        setTimeout(() => setMilestonePops(prev => prev.filter(p => p.id !== pop.id)), 2000);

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

    // Cannon fire sound
    const audio = new Audio("/sounds/pizza-explosion.mp3");
    audio.volume = 0.18;
    audio.playbackRate = 1.2 + Math.random() * 0.3;
    audio.play().catch(() => {});

    hitCountRef.current++;

    // Track consecutive hits for combo scoring
    const now = Date.now();
    if (now - lastHitTimeRef.current < 400) {
      consecutiveHitsRef.current++;
    } else {
      consecutiveHitsRef.current = 1;
    }
    lastHitTimeRef.current = now;

    // Impact burst at globe center
    const targetX = window.innerWidth / 2;
    const targetY = window.innerHeight * 0.42;
    const burst: ImpactBurst = {
      id: ++impactId,
      x: targetX + (Math.random() - 0.5) * 80,
      y: targetY + (Math.random() - 0.5) * 60,
      size: getImpactSize(),
    };
    setImpacts(prev => [...prev.slice(-4), burst]);
    setTimeout(() => setImpacts(prev => prev.filter(b => b.id !== burst.id)), 700);

    // Floating score near impact
    const isLargeScore = consecutiveHitsRef.current >= 8 || hitCountRef.current % 25 === 0;
    const scoreValue = isLargeScore ? `+${PIZZAS_PER_BLAST * 3}` : `+${PIZZAS_PER_BLAST}`;
    const score: FloatingScore = {
      id: ++scoreId,
      x: targetX + (Math.random() - 0.5) * 120,
      y: targetY + (Math.random() - 0.5) * 80,
      value: scoreValue,
      isLarge: isLargeScore,
    };
    setFloatingScores(prev => [...prev.slice(-6), score]);
    setTimeout(() => setFloatingScores(prev => prev.filter(s => s.id !== score.id)), 1200);

    // Reaction text — spawn every 3-5 hits
    if (hitCountRef.current % (3 + Math.floor(Math.random() * 3)) === 0) {
      const reaction: ReactionText = {
        id: ++reactionId,
        x: targetX + (Math.random() - 0.5) * 200,
        y: targetY + (Math.random() - 0.5) * 120,
        text: getRandomReaction(),
      };
      setReactions(prev => [...prev.slice(-3), reaction]);
      setTimeout(() => setReactions(prev => prev.filter(r => r.id !== reaction.id)), 1500);
    }

    // Cannon tip position
    const cannonPxWidth = window.innerWidth >= 768 ? 400 : window.innerWidth >= 640 ? 320 : 240;
    const cx = cannonXRef.current * window.innerWidth;
    const tipY = window.innerHeight - cannonPxWidth * 0.92;

    // Puff at tip
    const newPuff = { id: ++puffId, x: cx, y: tipY };
    setPuffs(prev => [...prev.slice(-3), newPuff]);
    setTimeout(() => setPuffs(prev => prev.filter(p => p.id !== newPuff.id)), 600);

    const emojis = emojisRef.current;
    for (let i = 0; i < EMOJI_COUNT_PER_BLAST; i++) {
      emojis.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: tipY - 10 + (Math.random() - 0.5) * 20,
        targetX: targetX + (Math.random() - 0.5) * 140,
        targetY: targetY + (Math.random() - 0.5) * 100,
        progress: 0,
        speed: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.1,
        initialSize: 40 + Math.random() * 30,
      });
    }
    if (emojis.length > MAX_VISIBLE_EMOJIS) {
      emojisRef.current = emojis.slice(-MAX_VISIBLE_EMOJIS);
    }

    const newCount = bonusCountRef.current + PIZZAS_PER_BLAST;
    setBonusCount(newCount);
    checkMilestone(newCount);
  }, [isActive, getImpactSize, checkMilestone]);

  // Tap anywhere — only when active (not during entry transition)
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

  const cannonPxWidth = typeof window !== "undefined" ? (window.innerWidth >= 768 ? 400 : window.innerWidth >= 640 ? 320 : 240) : 300;
  const cannonPixelLeft = cannonX * (typeof window !== "undefined" ? window.innerWidth : 1000) - cannonPxWidth / 2;
  const timerProgress = 1 - timeLeft / ROUND_DURATION;

  const showCannon = entryPhase === "cannon" || entryPhase === "ready" || isActive;

  return (
    <>
      {/* Looney Tunes concentric rings background */}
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
              className="absolute w-full h-full"
              style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: '200vmax', height: '200vmax' }}
              viewBox="0 0 1000 1000"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <mask id="globe-cutout">
                  <rect width="1000" height="1000" fill="white" />
                  <circle cx="500" cy="500" r="145" fill="black" />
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
                    cx="500"
                    cy="500"
                    r={ring.r}
                    fill={ring.color}
                    initial={{ r: 0, opacity: 0 }}
                    animate={{
                      r: exiting ? 0 : (entryPhase === "rings" || entryPhase === "cannon" || entryPhase === "ready" || isActive) ? ring.r : 0,
                      opacity: exiting ? 0 : (entryPhase === "rings" || entryPhase === "cannon" || entryPhase === "ready" || isActive) ? 1 : 0,
                    }}
                    transition={{
                      r: {
                        duration: exiting ? 0.4 : 0.5,
                        delay: exiting ? (9 - i) * 0.03 : i * 0.04,
                        ease: exiting ? [0.55, 0, 1, 0.45] : [0.34, 1.56, 0.64, 1],
                      },
                      opacity: {
                        duration: exiting ? 0.2 : 0.15,
                        delay: exiting ? (9 - i) * 0.03 : i * 0.04,
                      },
                    }}
                  />
                ))}
              </g>
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Announcement title — shows during ready phase */}
      <AnimatePresence>
        {(entryPhase === "ready" || isAnnounce) && !isActive && (
          <motion.div
            className="fixed inset-0 z-[160] flex flex-col items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="text-center"
              initial={{ scale: 0.3, opacity: 0, rotate: -5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 20, duration: 0.3 }}
            >
              <div
                className="font-hub-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-wide"
                style={{
                  color: "hsl(var(--primary))",
                  textShadow: "0 4px 24px hsla(5, 85%, 50%, 0.5), 0 2px 8px hsla(220, 30%, 10%, 0.4)",
                }}
              >
                🍕 PIZZA BLAST BONUS
              </div>
              <motion.div
                className="mt-3 font-display text-lg sm:text-xl font-semibold tracking-wide"
                style={{
                  color: "hsla(0, 0%, 100%, 0.85)",
                  textShadow: "0 2px 12px hsla(220, 30%, 10%, 0.5)",
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                Pizza the planet 🌍
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit celebration summary */}
      <AnimatePresence>
        {showExitSummary && (
          <motion.div
            className="fixed inset-0 z-[190] flex flex-col items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              className="text-center px-8 py-6 rounded-3xl"
              style={{
                background: "hsla(0, 0%, 0%, 0.8)",
                backdropFilter: "blur(16px)",
                boxShadow: "0 0 40px hsla(45, 95%, 57%, 0.3)",
              }}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div
                className="font-hub-display text-3xl sm:text-4xl font-bold"
                style={{ color: "hsl(var(--pizza-yellow))" }}
              >
                🍕 BONUS COMPLETE
              </div>
              <div
                className="mt-2 font-display text-xl sm:text-2xl font-bold tabular-nums"
                style={{ color: "hsla(0, 0%, 100%, 0.95)" }}
              >
                +{bonusCount.toLocaleString()} pizzas dropped
              </div>
              <div
                className="mt-1 font-display text-sm"
                style={{ color: "hsla(0, 0%, 100%, 0.6)" }}
              >
                🌍 Feeding the world, one slice at a time
              </div>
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

      {/* Impact bursts at globe center */}
      <AnimatePresence>
        {impacts.map(b => (
          <motion.div
            key={b.id}
            className="fixed pointer-events-none z-[168]"
            style={{ left: b.x, top: b.y, transform: "translate(-50%, -50%)" }}
            initial={{ scale: 0.2, opacity: 1 }}
            animate={{
              scale: b.size === "lg" ? 3.5 : b.size === "md" ? 2.5 : 1.8,
              opacity: 0,
            }}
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

      {/* Floating score popups */}
      <AnimatePresence>
        {floatingScores.map(s => (
          <motion.div
            key={s.id}
            className="fixed pointer-events-none z-[176]"
            style={{ left: s.x, top: s.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 1, y: 0, scale: s.isLarge ? 1.3 : 0.9 }}
            animate={{ opacity: 0, y: -60, scale: s.isLarge ? 1.6 : 1.1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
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

      {/* Reaction text popups */}
      <AnimatePresence>
        {reactions.map(r => (
          <motion.div
            key={r.id}
            className="fixed pointer-events-none z-[177]"
            style={{ left: r.x, top: r.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, y: 10, scale: 0.7, rotate: -5 + Math.random() * 10 }}
            animate={{ opacity: 1, y: -30, scale: 1 }}
            exit={{ opacity: 0, y: -70, scale: 0.8 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          >
            <span
              className="font-hub-display font-bold whitespace-nowrap"
              style={{
                fontSize: "1.1rem",
                color: "hsla(0, 0%, 100%, 0.95)",
                textShadow: "0 2px 8px hsla(0, 0%, 0%, 0.6), 0 0 20px hsla(45, 95%, 57%, 0.3)",
                letterSpacing: "0.05em",
              }}
            >
              {r.text}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Milestone pops */}
      <AnimatePresence>
        {milestonePops.map(m => (
          <motion.div
            key={m.id}
            className="fixed pointer-events-none z-[185] left-1/2"
            style={{ top: "25%", transform: "translateX(-50%)" }}
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            <div
              className="px-6 py-3 rounded-2xl font-display font-bold text-xl sm:text-2xl"
              style={{
                background: "hsla(0, 0%, 0%, 0.8)",
                color: "hsl(45, 95%, 57%)",
                boxShadow: "0 0 30px hsla(45, 95%, 57%, 0.4)",
                backdropFilter: "blur(12px)",
              }}
            >
              {m.label}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Globe glow ripple on sustained hits */}
      {isActive && hitCountRef.current >= 10 && (
        <motion.div
          className="fixed pointer-events-none z-[155] rounded-full"
          style={{
            left: "50%",
            top: "42%",
            transform: "translate(-50%, -50%)",
            width: 280,
            height: 280,
            background: `radial-gradient(circle, hsla(45, 95%, 57%, ${Math.min(0.15, hitCountRef.current * 0.002)}) 0%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        />
      )}

      {/* Globe pulse shockwave at 50+ hits */}
      {isActive && hitCountRef.current >= 50 && hitCountRef.current % 10 === 0 && (
        <motion.div
          className="fixed pointer-events-none z-[167] rounded-full"
          style={{
            left: "50%",
            top: "42%",
            transform: "translate(-50%, -50%)",
            border: "2px solid hsla(45, 95%, 57%, 0.4)",
          }}
          initial={{ width: 40, height: 40, opacity: 0.8 }}
          animate={{ width: 400, height: 400, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      )}

      {/* Cannon — tracks mouse horizontally, ONLY rises from bottom */}
      <AnimatePresence>
        {(showCannon || isAnnounce || isTransitioningIn) && (
          <motion.div
            className="fixed z-[165] pointer-events-none"
            style={{ bottom: 0, left: cannonPixelLeft, width: cannonPxWidth }}
            initial={{ y: 400 }}
            animate={{
              y: exiting ? 400
                : (entryPhase === "cannon") ? 20
                : (entryPhase === "ready" || isActive) ? 0
                : 400
            }}
            exit={{ y: 400 }}
            transition={
              entryPhase === "cannon"
                ? {
                    type: "spring",
                    stiffness: 280,
                    damping: 14,
                    // Overshoot: goes past 0 to -6 then settles
                  }
                : entryPhase === "ready" || isActive
                  ? { type: "spring", stiffness: 250, damping: 22 }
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

      {/* Bonus counter HUD */}
      {isActive && (
        <motion.div
          className="fixed z-[180] pointer-events-none"
          style={{ top: "2rem", left: "50%", x: "-50%" }}
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25, delay: 0.1 }}
        >
          <div
            className="flex flex-col items-center gap-1.5 px-8 py-4 rounded-2xl"
            style={{
              background: "hsla(0, 0%, 0%, 0.75)",
              backdropFilter: "blur(16px)",
              boxShadow: `0 0 ${20 + timerProgress * 20}px hsla(45, 95%, 57%, ${0.15 + timerProgress * 0.25})`,
            }}
          >
            <span
              className="font-display font-bold text-3xl sm:text-4xl tabular-nums"
              style={{ color: "hsl(var(--pizza-yellow))" }}
            >
              BONUS +{bonusCount}
            </span>
            <div className="w-48 h-2 rounded-full overflow-hidden" style={{ background: "hsla(0, 0%, 100%, 0.15)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: timerProgress > 0.75
                    ? "linear-gradient(90deg, hsl(5, 85%, 50%), hsl(0, 90%, 45%))"
                    : timerProgress > 0.5
                      ? "linear-gradient(90deg, hsl(30, 90%, 50%), hsl(5, 85%, 50%))"
                      : "linear-gradient(90deg, hsl(45, 95%, 57%), hsl(30, 90%, 50%))",
                  boxShadow: timerProgress > 0.75
                    ? "0 0 8px hsla(5, 85%, 50%, 0.6)"
                    : "none",
                }}
                animate={{ width: `${(1 - timerProgress) * 100}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="text-xs font-display tabular-nums" style={{ color: "hsla(0, 0%, 100%, 0.6)" }}>
              {(timeLeft / 1000).toFixed(1)}s
            </span>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default PizzaBlastBonus;

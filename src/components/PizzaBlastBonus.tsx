import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useModalSlot } from "@/contexts/ModalOrchestratorContext";
import cannonDefault from "@/assets/cannon-default.png";
import cannonOn from "@/assets/cannon-on.png";
import DeliveryRegions, { type DeliveryRegionsRef } from "./blast/DeliveryRegions";
import GlobeDeliveryBubbles, { type GlobeDeliveryBubblesRef } from "./blast/GlobeDeliveryBubbles";

const ROUND_DURATION = 15000;
const PIZZAS_PER_BLAST = 24;
const MAX_VISIBLE_EMOJIS = 80;
const MAX_EXIT_RAIN_EMOJIS = 600;
const EMOJI_COUNT_PER_BLAST = 10;

/**
 * Snap a click position onto the visible globe disk.
 * If the click is inside the globe disk, use it directly.
 * If outside, project toward the globe center and clamp to 85% radius.
 * Returns screen-space {x, y} guaranteed on the globe surface.
 */
function globeScreenRadius(): number {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  return Math.min(vw, vh) * 0.32;
}

function snapToGlobe(clickX: number, clickY: number): { x: number; y: number } {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const cx = vw / 2;
  const cy = vh / 2;
  const maxR = globeScreenRadius() * 0.88; // keep within visible surface

  const dx = clickX - cx;
  const dy = clickY - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist <= maxR) {
    return { x: clickX, y: clickY };
  }

  // Clamp to globe edge
  const scale = maxR / Math.max(dist, 1);
  return { x: cx + dx * scale, y: cy + dy * scale };
}

/**
 * Generate a spread point around a target on the globe surface.
 * Small radial offset for cone/spray effect.
 */
function spreadAroundTarget(target: { x: number; y: number }, spread: number = 35): { x: number; y: number } {
  const angle = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * spread;
  const raw = {
    x: target.x + Math.cos(angle) * r,
    y: target.y + Math.sin(angle) * r,
  };
  // Re-snap to ensure it stays on globe
  return snapToGlobe(raw.x, raw.y);
}

// Entry phase durations (ms) — strict sequencing
// Globe arrives at center during focus phase (~800ms transition), then rings bloom
const PHASE_FOCUS_DUR = 600; // let globe settle at center before rings
const PHASE_RINGS_DUR = 300;
const PHASE_CANNON_DUR = 300;
const PHASE_INTRO_HOLD = 800; // intro card visible before gameplay

interface BlastEmoji {
  x: number; y: number; targetX: number; targetY: number;
  progress: number; speed: number; rotation: number; spin: number; initialSize: number;
  // Arc trajectory: midpoint offset for curved path
  arcOffsetX: number; arcOffsetY: number;
}

interface ImpactBurst { id: number; x: number; y: number; size: "sm" | "md" | "lg"; }
interface FloatingScore { id: number; x: number; y: number; value: string; isLarge: boolean; }
interface ReactionText { id: number; x: number; y: number; text: string; }
interface Puff { id: number; x: number; y: number; }

let puffId = 0;
let impactId = 0;
let scoreId = 0;
let reactionId = 0;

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
  "DELIVERED!", "WORLD FED!", "EVERYONE EATS!", "FEED THE PLANET!",
  "FULL DELIVERY!", "FRESH OUT THE OVEN!", "PIPING HOT!", "PLANET SERVED!",
  "EXTRA CHEESE!", "WORLDWIDE!", "SHARING IS CARING!", "PIZZA FOR ALL!",
  "SPREADING LOVE!", "TABLE FOR EARTH!", "BON APPÉTIT!", "MOLTISSIMO!",
  "WORLD CLASS DELIVERY!", "FREE PIZZA FOREVER!", "ONE MORE PIE!",
  "CHEESE CASCADE!", "PARTY FED!", "SLICE OF HEAVEN!", "GENEROUS!",
  "ABUNDANCE!", "EVERYBODY'S EATING!", "DINNER IS SERVED!", "COMING THROUGH!",
  "SPECIAL DELIVERY!", "HOT & READY!", "FEEDING FRENZY!", "TABLE SET!",
];

let lastReactionIdx = -1;
function getRandomReaction(): string {
  let idx = Math.floor(Math.random() * REACTION_PHRASES.length);
  if (idx === lastReactionIdx) idx = (idx + 1) % REACTION_PHRASES.length;
  lastReactionIdx = idx;
  return REACTION_PHRASES[idx];
}

type EntryPhase = "idle" | "focus" | "rings" | "cannon" | "intro" | "ready";

const PizzaBlastBonus = () => {
  const { state, endBlastRound, blastState } = usePizzaCounter();

  // ── STRICT MODE OWNERSHIP: only render during blast states ──
  const isBlastOwned = blastState === "bonus_blast_intro" || blastState === "bonus_blast_active" || blastState === "bonus_blast_outro";
  const isAnnounce = isBlastOwned && state.phase === "blast-announce";
  const isActive = isBlastOwned && state.phase === "blast-active";
  const isTransitioningIn = blastState === "bonus_blast_intro";
  const isTransitioningOut = blastState === "bonus_blast_outro";

  // Register as P3 (critical) with the modal orchestrator
  useModalSlot("bonus-blast", 3, isBlastOwned);

  const [firing, setFiring] = useState(false);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [impacts, setImpacts] = useState<ImpactBurst[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [reactions, setReactions] = useState<ReactionText[]>([]);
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
  const RAIN_BONUS = 500;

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
  const deliveryRegionsRef = useRef<DeliveryRegionsRef>(null);
  const deliveryBubblesRef = useRef<GlobeDeliveryBubblesRef>(null);
  const hitTimestampsRef = useRef<number[]>([]);
  const comboStateRef = useRef(0);
  const [comboLabels, setComboLabels] = useState<{id: number; x: number; y: number; text: string}[]>([]);
  const explosionTriggeredRef = useRef(false);
  const [showExplosionFlash, setShowExplosionFlash] = useState(false);

  // Drag-to-sweep state
  const isDraggingRef = useRef(false);
  const dragIntervalRef = useRef<ReturnType<typeof setInterval>>();
  const dragPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [sweepActive, setSweepActive] = useState(false);
  const sweepStartTimeRef = useRef(0);

  // Psychedelic ring phase
  const [psychedelicActive, setPsychedelicActive] = useState(false);
  const [comboLevel, setComboLevel] = useState(0);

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
      setEntryPhase("focus");
      setShowEntryRings(true);
      setExiting(false);
      setShowExitRain(false);
      setShowExitSummary(false);
      hitCountRef.current = 0;
      lastMilestoneRef.current = 0;
      consecutiveHitsRef.current = 0;
      hitTimestampsRef.current = [];
      comboStateRef.current = 0;
      explosionTriggeredRef.current = false;
      setComboLabels([]);
      setSweepActive(false);
      setPsychedelicActive(false);
      setComboLevel(0);

      const t1 = setTimeout(() => {
        setEntryPhase("rings");
        const whoomp = new Audio("/sounds/pizza-explosion.mp3");
        whoomp.volume = 0.12;
        whoomp.playbackRate = 0.6;
        whoomp.play().catch(() => {});
      }, PHASE_FOCUS_DUR);

      const t2 = setTimeout(() => setEntryPhase("cannon"), PHASE_FOCUS_DUR + PHASE_RINGS_DUR);
      const t3 = setTimeout(() => setEntryPhase("intro"), PHASE_FOCUS_DUR + PHASE_RINGS_DUR + PHASE_CANNON_DUR);
      const t4 = setTimeout(() => setEntryPhase("ready"), PHASE_FOCUS_DUR + PHASE_RINGS_DUR + PHASE_CANNON_DUR + PHASE_INTRO_HOLD);

      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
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

  // ── FORCED TEARDOWN when another mode takes ownership ──
  useEffect(() => {
    const isSkydropMode = blastState === "skydrop_intro" || blastState === "skydrop_active" || blastState === "skydrop_score" || blastState === "skydrop_outro";
    if (isSkydropMode) {
      console.log("[MODE] PizzaBlastBonus: forced teardown — skydrop owns screen");
      setShowEntryRings(false);
      setShowExitRain(false);
      setShowExitSummary(false);
      setExiting(false);
      setEntryPhase("idle");
      setBonusCount(0);
      setTimeLeft(ROUND_DURATION);
      emojisRef.current = [];
      if (bgMusicRef.current) {
        bgMusicRef.current.pause();
        bgMusicRef.current = null;
      }
    }
  }, [blastState]);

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

      // Explosion ramp at 300ms remaining
      if (remaining <= 300 && remaining > 0 && !explosionTriggeredRef.current) {
        explosionTriggeredRef.current = true;
        const emojis = emojisRef.current;
        const ew = window.innerWidth;
        const eh = window.innerHeight;
        for (let i = 0; i < 80; i++) {
          const sx = Math.random() * ew;
          emojis.push({
            x: sx, y: -20 - Math.random() * 150,
            targetX: sx + (Math.random() - 0.5) * 200,
            targetY: eh + 50 + Math.random() * 100,
            progress: 0, speed: 2 + Math.random() * 5,
            rotation: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.1,
            initialSize: 28 + Math.random() * 48,
            arcOffsetX: (Math.random() - 0.5) * 60,
            arcOffsetY: -30 - Math.random() * 40,
          });
        }
        const burstBonus = PIZZAS_PER_BLAST * 3;
        bonusCountRef.current += burstBonus;
        setBonusCount(bonusCountRef.current);
        setShowExplosionFlash(true);
        setTimeout(() => setShowExplosionFlash(false), 150);
      }

      if (remaining <= 0) {
        clearInterval(timer);
        const blastScore = bonusCountRef.current;

        // Phase 1: Show blast score summary
        setExitPhase("blast");
        setShowExitSummary(true);

        // Phase 2: Rain bonus at 800ms
        setTimeout(() => {
          setShowExitRain(true);
          setExitPhase("rain");
          setRainBonusCount(0);
          // Animate rain bonus count up
          let frame = 0;
          const totalFrames = 30;
          const step = () => {
            frame++;
            const progress = Math.min(frame / totalFrames, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setRainBonusCount(Math.round(500 * eased));
            if (frame < totalFrames) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }, 800);

        // Phase 3: Show total at 2200ms
        setTimeout(() => {
          setExitPhase("total");
          setBonusCount(blastScore + 500);
        }, 2200);

        // Phase 4: End blast round at 3200ms — pass total including rain
        setTimeout(() => {
          endBlastRoundRef.current(blastScore + 500);
          setShowExitRain(false);
        }, 3200);

        // Phase 5: Hide summary at 4200ms
        setTimeout(() => {
          setShowExitSummary(false);
          setExitPhase("blast");
        }, 4200);
      }
    }, 100);

    return () => clearInterval(timer);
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
        e.progress += 0.006 + e.speed * 0.0006;
        if (e.progress >= 1) continue;

        // Smooth ease-out for gentle arrival
        const t = e.progress;
        const eased = 1 - (1 - t) * (1 - t) * (1 - t);
        // Quadratic bezier arc: P0 → P1(arc midpoint) → P2(target)
        const midX = (e.x + e.targetX) / 2 + e.arcOffsetX;
        const midY = (e.y + e.targetY) / 2 + e.arcOffsetY;
        const oneMinusT = 1 - eased;
        const currentX = oneMinusT * oneMinusT * e.x + 2 * oneMinusT * eased * midX + eased * eased * e.targetX;
        const currentY = oneMinusT * oneMinusT * e.y + 2 * oneMinusT * eased * midY + eased * eased * e.targetY;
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
    const TOTAL = 500;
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
            arcOffsetX: (Math.random() - 0.5) * 50,
            arcOffsetY: -20 - Math.random() * 30,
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

  const lastClickPos = useRef<{ x: number; y: number } | null>(null);

  const handleBlast = useCallback((clickX?: number, clickY?: number) => {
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

    // Combo frequency tracking (rolling 3s window)
    hitTimestampsRef.current.push(now);
    hitTimestampsRef.current = hitTimestampsRef.current.filter(t => now - t < 3000);
    const hps = hitTimestampsRef.current.length / 3;
    const newComboState = hps >= 6 ? 3 : hps >= 4 ? 2 : hps >= 2.5 ? 1 : 0;

    // Resolve click to globe surface — snap if outside globe disk
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const rawX = clickX ?? vw / 2;
    const rawY = clickY ?? vh / 2;
    const target = snapToGlobe(rawX, rawY);
    lastClickPos.current = target;

    // Impact with slight spread around click target
    const impact = spreadAroundTarget(target, 30);
    const burst: ImpactBurst = {
      id: ++impactId,
      x: impact.x,
      y: impact.y,
      size: getImpactSize(),
    };
    setImpacts(prev => [...prev.slice(-4), burst]);
    setTimeout(() => setImpacts(prev => prev.filter(b => b.id !== burst.id)), 700);

    // Target zone bonus + notify for visual reaction
    const zoneBonus = deliveryRegionsRef.current?.checkHit(burst.x, burst.y) ?? 0;
    if (zoneBonus > 0) {
      deliveryRegionsRef.current?.notifyHit(burst.x, burst.y);
    }

    // Spawn delivery speech bubble near impact
    deliveryBubblesRef.current?.trySpawn(burst.x, burst.y);

    // Combo multiplier
    const comboMultiplier = [1, 1.25, 1.5, 2][comboStateRef.current];
    const baseScore = PIZZAS_PER_BLAST + zoneBonus * 8;
    const finalScore = Math.round(baseScore * comboMultiplier);

    // Show combo state label on escalation — near impact point
    if (newComboState > comboStateRef.current && newComboState > 0) {
      comboStateRef.current = newComboState;
      setComboLevel(newComboState);
      const COMBO_NAMES = ["", "DELIVERY MODE", "DOUBLE SERVING", "FULL FEAST"];
      const label = {
        id: ++reactionId,
        x: impact.x + (Math.random() - 0.5) * 80,
        y: impact.y + (Math.random() - 0.5) * 60,
        text: COMBO_NAMES[newComboState],
      };
      setComboLabels(prev => [...prev.slice(-2), label]);
      setTimeout(() => setComboLabels(prev => prev.filter(l => l.id !== label.id)), 1200);

      // Trigger psychedelic phase at peak combo or after 5s of active blast
      if (newComboState >= 3 || (sweepActive && Date.now() - sweepStartTimeRef.current > 3000)) {
        if (!psychedelicActive) {
          setPsychedelicActive(true);
          setTimeout(() => setPsychedelicActive(false), 3000);
        }
      }
    } else if (newComboState < comboStateRef.current) {
      comboStateRef.current = newComboState;
      setComboLevel(newComboState);
    }

    // Floating score near impact
    const isLargeScore = zoneBonus > 0 || consecutiveHitsRef.current >= 8 || hitCountRef.current % 25 === 0;
    const scoreValue = `+${finalScore}`;
    const score: FloatingScore = {
      id: ++scoreId,
      x: burst.x + (Math.random() - 0.5) * 30,
      y: burst.y + (Math.random() - 0.5) * 20,
      value: scoreValue,
      isLarge: isLargeScore,
    };
    setFloatingScores(prev => [...prev.slice(-6), score]);
    setTimeout(() => setFloatingScores(prev => prev.filter(s => s.id !== score.id)), 1000);

    // Contextual reaction text — near impact
    if (hitCountRef.current % (3 + Math.floor(Math.random() * 3)) === 0) {
      const reaction: ReactionText = {
        id: ++reactionId,
        x: impact.x + (Math.random() - 0.5) * 120,
        y: impact.y + (Math.random() - 0.5) * 80,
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

    // Canvas emojis — fly from cannon toward click target with spread
    const emojis = emojisRef.current;
    for (let i = 0; i < EMOJI_COUNT_PER_BLAST; i++) {
      const emojiTarget = spreadAroundTarget(target, 50);
      emojis.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: tipY - 10 + (Math.random() - 0.5) * 20,
        targetX: emojiTarget.x,
        targetY: emojiTarget.y,
        progress: 0, speed: 4 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        initialSize: 40 + Math.random() * 30,
        arcOffsetX: (Math.random() - 0.5) * 80,
        arcOffsetY: -60 - Math.random() * 80,
      });
    }
    if (emojis.length > MAX_VISIBLE_EMOJIS) {
      emojisRef.current = emojis.slice(-MAX_VISIBLE_EMOJIS);
    }

    const newCount = bonusCountRef.current + finalScore;
    setBonusCount(newCount);
    checkMilestone(newCount);
  }, [isActive, getImpactSize, checkMilestone, sweepActive, psychedelicActive]);

  // Drag-to-sweep: continuous fire while holding mouse/touch
  useEffect(() => {
    if (!isActive) return;

    const startDrag = (x: number, y: number) => {
      isDraggingRef.current = true;
      dragPosRef.current = { x, y };
      handleBlast(x, y);
      // Activate sweep after 400ms of holding
      sweepStartTimeRef.current = Date.now();
      const sweepTimer = setTimeout(() => {
        if (isDraggingRef.current) setSweepActive(true);
      }, 400);
      // Continuous fire while dragging
      dragIntervalRef.current = setInterval(() => {
        if (isDraggingRef.current) {
          handleBlast(dragPosRef.current.x, dragPosRef.current.y);
        }
      }, 120); // ~8 blasts/sec during drag
      return sweepTimer;
    };

    const moveDrag = (x: number, y: number) => {
      if (isDraggingRef.current) {
        dragPosRef.current = { x, y };
      }
    };

    const endDrag = () => {
      isDraggingRef.current = false;
      setSweepActive(false);
      if (dragIntervalRef.current) {
        clearInterval(dragIntervalRef.current);
        dragIntervalRef.current = undefined;
      }
    };

    let sweepTimer: ReturnType<typeof setTimeout> | undefined;

    const onMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      sweepTimer = startDrag(e.clientX, e.clientY);
    };
    const onMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY);
    const onMouseUp = () => { endDrag(); if (sweepTimer) clearTimeout(sweepTimer); };

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const t = e.touches[0];
      if (t) sweepTimer = startDrag(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) moveDrag(t.clientX, t.clientY);
    };
    const onTouchEnd = () => { endDrag(); if (sweepTimer) clearTimeout(sweepTimer); };

    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);

    return () => {
      endDrag();
      if (sweepTimer) clearTimeout(sweepTimer);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [isActive, handleBlast]);

  // ── EXCLUSIVE RENDER GUARD ──
  // If blastState is ANY skydrop state or hero_default (and no blast local state), unmount entirely
  const isSkydropMode = blastState === "skydrop_intro" || blastState === "skydrop_active" || blastState === "skydrop_score" || blastState === "skydrop_outro";
  if (isSkydropMode) {
    console.log("[MODE] PizzaBlastBonus BLOCKED — skydrop owns the screen");
    return null;
  }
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

      {/* ── Psychedelic ring phase — rainbow hue-cycling flat bands ── */}
      <AnimatePresence>
        {psychedelicActive && showEntryRings && (
          <motion.div
            className="fixed inset-0 z-[151] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <svg
              className="absolute"
              style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)', width: '200vmax', height: '200vmax' }}
              viewBox="0 0 1000 1000"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <mask id="globe-cutout-psych">
                  <rect width="1000" height="1000" fill="white" />
                  <circle cx="500" cy="500" r="160" fill="black" />
                </mask>
              </defs>
              <g mask="url(#globe-cutout-psych)">
                {[
                  { r: 900, hueOffset: 0 },
                  { r: 780, hueOffset: 36 },
                  { r: 670, hueOffset: 72 },
                  { r: 570, hueOffset: 108 },
                  { r: 480, hueOffset: 144 },
                  { r: 400, hueOffset: 180 },
                  { r: 330, hueOffset: 216 },
                  { r: 270, hueOffset: 252 },
                  { r: 220, hueOffset: 288 },
                  { r: 175, hueOffset: 324 },
                ].map((ring, i) => (
                  <motion.circle
                    key={`psych-ring-${i}`}
                    cx="500" cy="500"
                    r={ring.r}
                    initial={{ fill: `hsl(${ring.hueOffset}, 70%, 45%)` }}
                    animate={{
                      fill: [
                        `hsl(${ring.hueOffset}, 70%, 45%)`,
                        `hsl(${ring.hueOffset + 120}, 70%, 45%)`,
                        `hsl(${ring.hueOffset + 240}, 70%, 45%)`,
                        `hsl(${ring.hueOffset + 360}, 70%, 45%)`,
                      ],
                    }}
                    transition={{
                      fill: { duration: 2.5, repeat: Infinity, ease: "linear" },
                    }}
                  />
                ))}
              </g>
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Delivery Regions — soft geographic hotspots ── */}
      <DeliveryRegions ref={deliveryRegionsRef} active={isActive} />
      <GlobeDeliveryBubbles ref={deliveryBubblesRef} active={isActive} />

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

      {/* Dispatch puffs — soft release indicator */}
      <AnimatePresence>
        {puffs.map(p => (
          <motion.div
            key={p.id}
            className="fixed pointer-events-none z-[175] text-3xl"
            style={{ left: p.x - 16, top: p.y - 16 }}
            initial={{ scale: 0.4, opacity: 0.7 }}
            animate={{ scale: 1.8, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            🍕
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Arrival ripples — soft absorption near delivery point */}
      <AnimatePresence>
        {impacts.map(b => (
          <motion.div
            key={b.id}
            className="fixed pointer-events-none z-[168]"
            style={{ left: b.x, top: b.y, transform: "translate(-50%, -50%)" }}
            initial={{ scale: 0.5, opacity: 0.7 }}
            animate={{ scale: b.size === "lg" ? 2.5 : b.size === "md" ? 2.0 : 1.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div
              className="rounded-full"
              style={{
                width: b.size === "lg" ? 36 : b.size === "md" ? 24 : 16,
                height: b.size === "lg" ? 36 : b.size === "md" ? 24 : 16,
                background: `radial-gradient(circle, hsla(45, 85%, 60%, 0.4) 0%, hsla(25, 75%, 55%, 0.15) 60%, transparent 100%)`,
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

      {/* Combo state labels — floating near impact */}
      <AnimatePresence>
        {comboLabels.map(cl => (
          <motion.div
            key={cl.id}
            className="fixed pointer-events-none z-[178]"
            style={{ left: cl.x, top: cl.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, scale: 0.5, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: -15 }}
            exit={{ opacity: 0, y: -50, scale: 0.7 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <span
              className="font-hub-display font-bold whitespace-nowrap"
              style={{
                fontSize: "1.4rem",
                color: "hsl(45, 95%, 57%)",
                textShadow: "0 2px 12px hsla(45, 95%, 55%, 0.6), 0 0 20px hsla(25, 90%, 55%, 0.3), 0 1px 4px hsla(0, 0%, 0%, 0.5)",
                letterSpacing: "0.08em",
              }}
            >
              {cl.text}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Celebration flash — soft warm glow */}
      <AnimatePresence>
        {showExplosionFlash && (
          <motion.div
            className="fixed inset-0 pointer-events-none z-[195]"
            style={{ background: "hsla(45, 85%, 80%, 0.2)" }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        )}
      </AnimatePresence>

      {/* Globe glow on sustained hits */}
      {isActive && hitCountRef.current >= 10 && (
        <motion.div
          className="fixed pointer-events-none z-[155] rounded-full"
          style={{
            left: "50%", top: "50%", transform: "translate(-50%, -50%)",
            width: 280, height: 280,
            background: `radial-gradient(circle, hsla(45, 95%, 57%, ${Math.min(0.15, hitCountRef.current * 0.002)}) 0%, transparent 70%)`,
          }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        />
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
              alt="Pizza Dispatcher"
              className="w-[240px] sm:w-[320px] md:w-[400px]"
              animate={firing ? { y: [0, 3, -1, 0], rotate: [0, -0.5, 0.3, 0] } : { y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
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

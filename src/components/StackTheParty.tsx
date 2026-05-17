import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { BonusRewardCard, type Modifier } from "@/components/ui/bonus-reward-card";
import pizzaBoxImg from "@/assets/pizza-box.png";

// ── Box geometry ──
const INITIAL_BOX_WIDTH = 200;
const IMG_ASPECT = 1348 / 1670;
const BOX_IMG_HEIGHT = Math.round(INITIAL_BOX_WIDTH * IMG_ASPECT);
const BOX_EDGE_RATIO = 0.165;
const BOX_STACK_OFFSET = Math.round(BOX_IMG_HEIGHT * BOX_EDGE_RATIO);

// ── Gameplay tuning ──
const INITIAL_SPEED = 6.0;              // faster initial speed
const SPEED_BASE_INCREMENT = 0.14;      // base increment per drop
const SPEED_EXPONENT = 1.55;            // exponential curve factor
const BASE_PRE_STACK_COUNT = 12;
const PRE_STACK_COUNT = BASE_PRE_STACK_COUNT * 2;
const RISE_DURATION = 1600;

// ── Physics tuning ──
const GRAVITY_STRENGTH = 0.00008;       // reduced — less punishing tilt
const SWAY_BASE_SPEED = 1.6;
const SWAY_BASE_AMP = 0.2;             // reduced base sway
const SWAY_IMBALANCE_MULT = 2.0;
const TILT_COLLAPSE_THRESHOLD = 22;     // more forgiving threshold
const TILT_DAMPING = 0.978;             // stronger damping — sway stabilizes
const TILT_HEIGHT_SCALE_START = 6;      // start scaling instability after N boxes
const TILT_HEIGHT_SCALE_FACTOR = 0.04;  // per box above threshold

// ── Scoring ──
const BASE_SCORE = 100;
const PERFECT_BONUS = 250;
const GREAT_BONUS = 120;
const GOOD_BONUS = 50;
const PERFECT_THRESHOLD = 6;
const GREAT_THRESHOLD = 18;
const GOOD_THRESHOLD = 35;

const COMBO_TIERS = [
  { min: 10, mult: 3 },
  { min: 5, mult: 2 },
  { min: 3, mult: 1.5 },
];

function getComboMultiplier(combo: number): number {
  for (const t of COMBO_TIERS) if (combo >= t.min) return t.mult;
  return 1;
}

// ── Speed scaling ──
function getSpeed(dropsPlaced: number): number {
  return INITIAL_SPEED + SPEED_BASE_INCREMENT * Math.pow(dropsPlaced, SPEED_EXPONENT);
}

// ── Types ──
interface StackedBox {
  id: number;
  x: number;
  width: number;
  y: number;
  landing: boolean;
  offsetFromCenter: number;
  tier?: "perfect" | "great" | "good" | null;
}

interface FloatingScore {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  tier: "perfect" | "great" | "good" | "base";
}

interface MovingBox {
  x: number;
  width: number;
  direction: 1 | -1;
}

// ── Cloud layer data ──
interface CloudDef {
  id: number;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  speed: number;
  layer: "bg" | "mid" | "fg";
  width: number;
}

const CLOUD_DEFS: CloudDef[] = [
  // Background — large, soft, slow
  { id: 1,  x: 8,   y: 120, scale: 2.2,  opacity: 0.12, speed: 3,   layer: "bg", width: 180 },
  { id: 2,  x: 72,  y: 80,  scale: 2.6,  opacity: 0.10, speed: 2.5, layer: "bg", width: 200 },
  { id: 3,  x: 35,  y: 200, scale: 1.8,  opacity: 0.14, speed: 3.5, layer: "bg", width: 160 },
  { id: 4,  x: 88,  y: 300, scale: 2.0,  opacity: 0.11, speed: 2,   layer: "bg", width: 170 },
  { id: 14, x: 55,  y: 50,  scale: 2.4,  opacity: 0.09, speed: 1.8, layer: "bg", width: 220 },
  // Mid — medium, moderate
  { id: 5,  x: 15,  y: 180, scale: 1.3,  opacity: 0.22, speed: 5,   layer: "mid", width: 120 },
  { id: 6,  x: 60,  y: 260, scale: 1.5,  opacity: 0.20, speed: 4,   layer: "mid", width: 140 },
  { id: 7,  x: 82,  y: 140, scale: 1.1,  opacity: 0.25, speed: 6,   layer: "mid", width: 100 },
  { id: 8,  x: 40,  y: 350, scale: 1.4,  opacity: 0.18, speed: 4.5, layer: "mid", width: 130 },
  { id: 9,  x: 5,   y: 400, scale: 1.2,  opacity: 0.20, speed: 5.5, layer: "mid", width: 110 },
  // Foreground — small, crisp, overlap tower
  { id: 10, x: 42,  y: 220, scale: 0.9,  opacity: 0.35, speed: 8,   layer: "fg", width: 90  },
  { id: 11, x: 55,  y: 320, scale: 0.7,  opacity: 0.30, speed: 9,   layer: "fg", width: 70  },
  { id: 12, x: 30,  y: 160, scale: 0.8,  opacity: 0.28, speed: 7,   layer: "fg", width: 80  },
  { id: 13, x: 68,  y: 100, scale: 0.65, opacity: 0.25, speed: 10,  layer: "fg", width: 60  },
];

const CLOUD_SVG = (w: number, h: number) => `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none">
    <ellipse cx="${w * 0.5}" cy="${h * 0.6}" rx="${w * 0.5}" ry="${h * 0.4}" fill="white" opacity="0.6"/>
    <ellipse cx="${w * 0.32}" cy="${h * 0.45}" rx="${w * 0.3}" ry="${h * 0.38}" fill="white" opacity="0.8"/>
    <ellipse cx="${w * 0.68}" cy="${h * 0.42}" rx="${w * 0.28}" ry="${h * 0.35}" fill="white" opacity="0.75"/>
    <ellipse cx="${w * 0.5}" cy="${h * 0.35}" rx="${w * 0.22}" ry="${h * 0.3}" fill="white" opacity="0.9"/>
  </svg>
`;

let _boxId = 0;
let _scoreId = 0;

// ── Keyframes ──
const LANDING_STYLE_ID = "stack-landing-kf";
if (typeof document !== "undefined" && !document.getElementById(LANDING_STYLE_ID)) {
  const style = document.createElement("style");
  style.id = LANDING_STYLE_ID;
  style.textContent = `
    @keyframes box-land {
      0%   { transform: scaleY(1) translateY(-6px); }
      25%  { transform: scaleY(0.93) translateY(0); }
      50%  { transform: scaleY(1.02) translateY(-1px); }
      75%  { transform: scaleY(0.99) translateY(0); }
      100% { transform: scaleY(1) translateY(0); }
    }
    @keyframes box-land-perfect {
      0%   { transform: scaleY(1) translateY(-4px); }
      20%  { transform: scaleY(0.95) scaleX(1.02) translateY(0); }
      45%  { transform: scaleY(1.01) scaleX(0.99) translateY(-1px); }
      100% { transform: scaleY(1) scaleX(1) translateY(0); }
    }
    @keyframes pre-stack-rise {
      0%   { transform: translateY(30px) scale(0.95); opacity: 0; }
      60%  { transform: translateY(-3px) scale(1.01); opacity: 1; }
      80%  { transform: translateY(1px) scale(0.995); opacity: 1; }
      100% { transform: translateY(0) scale(1); opacity: 1; }
    }
    @keyframes stack-wobble {
      0%   { transform: rotate(var(--wobble-base)); }
      15%  { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * -1)); }
      30%  { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * 0.8)); }
      45%  { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * -1.3)); }
      60%  { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * 1.6)); }
      75%  { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * -2.2)); }
      90%  { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * 2.8)); }
      100% { transform: rotate(calc(var(--wobble-base) + var(--wobble-amp) * 3.2)); }
    }
    @keyframes stack-collapse {
      0%   { transform: rotate(var(--collapse-start)); opacity: 1; }
      30%  { opacity: 1; }
      100% { transform: rotate(var(--collapse-end)) translateY(100px); opacity: 0; }
    }
    @keyframes cloud-drift {
      0%   { transform: translate3d(var(--cloud-x0), var(--cloud-y-bob), 0); }
      25%  { transform: translate3d(calc(var(--cloud-x0) + var(--cloud-dx) * 0.25), calc(var(--cloud-y-bob) - 4px), 0); }
      50%  { transform: translate3d(calc(var(--cloud-x0) + var(--cloud-dx) * 0.5), var(--cloud-y-bob), 0); }
      75%  { transform: translate3d(calc(var(--cloud-x0) + var(--cloud-dx) * 0.75), calc(var(--cloud-y-bob) + 3px), 0); }
      100% { transform: translate3d(calc(var(--cloud-x0) + var(--cloud-dx)), var(--cloud-y-bob), 0); }
    }
    @keyframes tier-pop {
      0%   { transform: translateX(-50%) scale(0.5); opacity: 0; }
      40%  { transform: translateX(-50%) scale(1.15); opacity: 1; }
      100% { transform: translateX(-50%) scale(1); opacity: 1; }
    }
    @keyframes perfect-glow {
      0%   { box-shadow: 0 0 0 0 hsla(45, 100%, 55%, 0.4); }
      50%  { box-shadow: 0 0 16px 4px hsla(45, 100%, 55%, 0.2); }
      100% { box-shadow: 0 0 0 0 hsla(45, 100%, 55%, 0); }
    }`;
  document.head.appendChild(style);
}

const StackTheParty = () => {
  const { blastState, endStackParty, bonusChainMultiplier } = usePizzaCounter();
  const isActive = blastState === "stack_active";
  const isScore = blastState === "stack_score";
  const isOutro = blastState === "stack_outro";
  const isVisible = isActive || isScore || isOutro;

  const [phase, setPhase] = useState<"globe_settle" | "rising" | "ready" | "playing" | "wobbling" | "collapsing" | "ended">("globe_settle");
  const [stack, setStack] = useState<StackedBox[]>([]);
  const [movingBox, setMovingBox] = useState<MovingBox | null>(null);
  const [totalScore, setTotalScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [goodCount, setGoodCount] = useState(0);
  const [totalDrops, setTotalDrops] = useState(0);
  const [doublePizzaDrops, setDoublePizzaDrops] = useState(0);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [resultStep, setResultStep] = useState(0);
  const [shiftLevel, setShiftLevel] = useState(0);
  const shiftLevelRef = useRef(0);
  const isShiftingRef = useRef(false);

  // ── Physics state ──
  const [tiltAngle, setTiltAngle] = useState(0);
  const [swayOffset, setSwayOffset] = useState(0);
  const tiltRef = useRef(0);
  const tiltVelRef = useRef(0);
  const imbalanceRef = useRef(0);
  const swayTimeRef = useRef(0);
  const physicsAnimRef = useRef<number>(0);
  const lastPhysicsTimeRef = useRef(0);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const collapseDirectionRef = useRef<"left" | "right">("right");

  const comboRef = useRef(0);
  const bestComboRef = useRef(0);
  const perfectCountRef = useRef(0);
  const doublePizzaDropsRef = useRef(0);
  const totalScoreRef = useRef(0);
  const totalDropsRef = useRef(0);
  const animRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameEndedRef = useRef(false);
  const chainMultRef = useRef(bonusChainMultiplier);
  const viewShiftRef = useRef(0);
  const stackLengthRef = useRef(0);
  const maxStackHeightRef = useRef(0);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  // Background music — shared with other bonus games
  useEffect(() => {
    if (!isVisible) return;
    const soundOn = (() => {
      try { return localStorage.getItem("gpp-sound") !== "off"; } catch { return true; }
    })();
    if (!soundOn) return;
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
  }, [isVisible]);

  useEffect(() => {
    stackLengthRef.current = stack.length;
    if (stack.length > maxStackHeightRef.current) maxStackHeightRef.current = stack.length;
  }, [stack.length]);

  const getViewportCenter = useCallback(() => window.innerWidth / 2, []);
  const getGlobeTopY = useCallback(() => {
    const vh = window.innerHeight;
    const vmin = Math.min(window.innerWidth, vh);
    return vh * 1.4 - vmin * 0.6 + BOX_STACK_OFFSET;
  }, []);

  // ── Rise animation ──
  const [introReady, setIntroReady] = useState(false);
  const riseOffsetRef = useRef(0);
  const [stackRiseOffset, setStackRiseOffset] = useState(0);
  const riseAnimRef = useRef<number>(0);

  const bounceEase = (t: number): number => {
    if (t < 0.65) {
      const p = t / 0.65;
      return p * p * (2.2 * p - 1.2);
    }
    if (t < 0.82) {
      const p = (t - 0.65) / 0.17;
      return 1.0 + 0.04 * Math.sin(p * Math.PI);
    }
    const p = (t - 0.82) / 0.18;
    return 1.0 + 0.04 * (1 - p) * Math.sin(p * Math.PI * 1.2);
  };

  // ── Trigger collapse helper ──
  const triggerCollapse = useCallback((direction: "left" | "right") => {
    if (gameEndedRef.current) return;
    gameEndedRef.current = true;
    collapseDirectionRef.current = direction;
    setMovingBox(null);
    setPhase("wobbling");
    setTimeout(() => {
      setIsCollapsed(true);
      setPhase("collapsing");
      setTimeout(() => {
        setPhase("ended");
        if (endStackParty) endStackParty(totalScoreRef.current, {
          stacks_placed: stackLengthRef.current,
          max_height: maxStackHeightRef.current,
          best_combo: bestComboRef.current,
          toppled: true,
        });
      }, 1200); // extended for smoother exit
    }, 700);
  }, [endStackParty]);

  // ── Init ──
  useEffect(() => {
    if (!isActive) {
      setIntroReady(false); setStackRiseOffset(0);
      setTiltAngle(0); setSwayOffset(0); setIsCollapsed(false);
      tiltRef.current = 0; tiltVelRef.current = 0; imbalanceRef.current = 0;
      swayTimeRef.current = 0; lastPhysicsTimeRef.current = 0;
      riseOffsetRef.current = 0;
      return;
    }
    gameEndedRef.current = false;
    setPhase("globe_settle");
    setStack([]); setTotalScore(0); setCombo(0); setBestCombo(0);
    setPerfectCount(0); setGoodCount(0); setTotalDrops(0);
    setDoublePizzaDrops(0); setFloatingScores([]); setShowResult(false); setResultStep(0);
    setIsCollapsed(false); setTiltAngle(0); setSwayOffset(0);
    setShiftLevel(0); shiftLevelRef.current = 0; isShiftingRef.current = false;
    comboRef.current = 0; bestComboRef.current = 0;
    perfectCountRef.current = 0; doublePizzaDropsRef.current = 0;
    totalScoreRef.current = 0; totalDropsRef.current = 0;
    tiltRef.current = 0; tiltVelRef.current = 0; imbalanceRef.current = 0;

    const cx = getViewportCenter();
    const baseY = getGlobeTopY();
    const vh = window.innerHeight;

    const built: StackedBox[] = [];
    const targetTopBoxY = baseY - BASE_PRE_STACK_COUNT * BOX_STACK_OFFSET;
    for (let i = 0; i < PRE_STACK_COUNT; i++) {
      built.push({
        id: ++_boxId, x: cx - INITIAL_BOX_WIDTH / 2, width: INITIAL_BOX_WIDTH,
        y: targetTopBoxY + (PRE_STACK_COUNT - 1 - i) * BOX_STACK_OFFSET,
        landing: false, offsetFromCenter: 0,
      });
    }

    const riseOffset = Math.max(vh - targetTopBoxY + BOX_IMG_HEIGHT + 120, vh * 0.7);
    riseOffsetRef.current = riseOffset;
    setStackRiseOffset(riseOffset);
    setStack(built);

    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => setIntroReady(true), 100));

    timers.push(setTimeout(() => {
      setPhase("rising");
      let startTime: number | null = null;
      const animateRise = (ts: number) => {
        if (!startTime) startTime = ts;
        const elapsed = ts - startTime;
        const t = Math.min(1, elapsed / RISE_DURATION);
        const eased = bounceEase(t);
        setStackRiseOffset(riseOffset * (1 - eased));
        if (t < 1) {
          riseAnimRef.current = requestAnimationFrame(animateRise);
        } else {
          setStackRiseOffset(0);
          setPhase("ready");
          timers.push(setTimeout(() => {
            setPhase("playing");
            setMovingBox({ x: -INITIAL_BOX_WIDTH, width: INITIAL_BOX_WIDTH, direction: 1 });
          }, 400));
        }
      };
      riseAnimRef.current = requestAnimationFrame(animateRise);
    }, 600));

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(riseAnimRef.current);
    };
  }, [isActive, getViewportCenter, getGlobeTopY]);

  // ── Physics simulation ──
  useEffect(() => {
    if (phase !== "playing" && phase !== "wobbling") {
      cancelAnimationFrame(physicsAnimRef.current);
      return;
    }
    if (phase === "wobbling") return;

    const tick = (ts: number) => {
      if (lastPhysicsTimeRef.current === 0) lastPhysicsTimeRef.current = ts;
      const dt = Math.min(ts - lastPhysicsTimeRef.current, 32);
      lastPhysicsTimeRef.current = ts;

      // Height-scaled instability
      const heightAboveThreshold = Math.max(0, totalDropsRef.current - TILT_HEIGHT_SCALE_START);
      const heightMult = 1 + heightAboveThreshold * TILT_HEIGHT_SCALE_FACTOR;

      const imbalance = imbalanceRef.current;
      const gravityForce = imbalance * GRAVITY_STRENGTH * heightMult * (dt / 16);
      tiltVelRef.current += gravityForce;
      tiltVelRef.current *= TILT_DAMPING;
      tiltRef.current += tiltVelRef.current * (dt / 16);

      // Natural stabilization: small damping toward center when imbalance is low
      if (Math.abs(imbalance) < 10) {
        tiltRef.current *= 0.998;
      }

      swayTimeRef.current += dt * 0.001 * SWAY_BASE_SPEED;
      const imbalanceFactor = Math.min(Math.abs(imbalance) / 100, 1);
      const swayAmp = SWAY_BASE_AMP + imbalanceFactor * SWAY_IMBALANCE_MULT;
      const sway = Math.sin(swayTimeRef.current * Math.PI * 2) * swayAmp;

      setTiltAngle(tiltRef.current);
      setSwayOffset(sway);

      if (Math.abs(tiltRef.current) >= TILT_COLLAPSE_THRESHOLD && !gameEndedRef.current) {
        triggerCollapse(tiltRef.current > 0 ? "right" : "left");
        return;
      }

      physicsAnimRef.current = requestAnimationFrame(tick);
    };

    lastPhysicsTimeRef.current = 0;
    physicsAnimRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(physicsAnimRef.current);
  }, [phase, triggerCollapse]);

  // ── Box single-direction travel ──
  useEffect(() => {
    if (phase !== "playing" || !movingBox) return;
    const vw = window.innerWidth;
    const s = { ...movingBox };
    const currentSpeed = getSpeed(totalDropsRef.current);

    const tick = () => {
      s.x += currentSpeed * s.direction;
      // If box exits without being placed → miss → collapse
      if (s.direction === 1 && s.x > vw + 40) {
        triggerCollapse("right");
        return;
      }
      if (s.direction === -1 && s.x + s.width < -40) {
        triggerCollapse("left");
        return;
      }
      setMovingBox({ ...s });
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [phase, movingBox?.width, movingBox?.direction, triggerCollapse]);

  // ── Drop ──
  const handleDrop = useCallback(() => {
    if (phase !== "playing" || !movingBox || gameEndedRef.current) return;
    const top = stack[stack.length - 1];
    if (!top) return;

    const droppedX = movingBox.x;
    const droppedWidth = movingBox.width;
    const droppedDir = movingBox.direction;

    const boxCenter = droppedX + droppedWidth / 2;
    const topCenter = top.x + top.width / 2;
    const offset = boxCenter - topCenter;

    // Check overlap
    const oL = Math.max(droppedX, top.x - 40);
    const oR = Math.min(droppedX + droppedWidth, top.x + top.width + 40);
    if (oR - oL <= 0) {
      triggerCollapse(offset > 0 ? "right" : "left");
      return;
    }

    // Clear moving box — it becomes the placed box
    setMovingBox(null);

    const absOffset = Math.abs(offset);
    const isPerfect = absOffset <= PERFECT_THRESHOLD;
    const isGreat = !isPerfect && absOffset <= GREAT_THRESHOLD;
    const isGood = !isPerfect && !isGreat && absOffset <= GOOD_THRESHOLD;
    const tier: StackedBox["tier"] = isPerfect ? "perfect" : isGreat ? "great" : isGood ? "good" : null;

    const placedBox: StackedBox = {
      id: ++_boxId,
      x: isPerfect ? top.x : droppedX, // snap to center on perfect
      width: droppedWidth,
      y: top.y - BOX_STACK_OFFSET,
      landing: true,
      offsetFromCenter: isPerfect ? 0 : offset,
      tier,
    };

    // Update imbalance — reduced sensitivity
    const heightWeight = 1 + (stack.length * 0.12);
    const imbalanceContribution = (isPerfect ? 0 : offset) * heightWeight * 0.06;
    imbalanceRef.current += imbalanceContribution;

    // Perfect placement stabilizes
    if (isPerfect) {
      imbalanceRef.current *= 0.82;
      tiltVelRef.current *= 0.5;
    } else if (isGreat) {
      imbalanceRef.current *= 0.92;
    }

    // Scoring
    let earned = BASE_SCORE;
    let label = "";
    let color = "hsl(var(--foreground) / 0.7)";
    let scoreTier: FloatingScore["tier"] = "base";

    if (isPerfect) {
      earned += PERFECT_BONUS;
      label = "PERFECT";
      color = "hsl(45, 90%, 48%)";
      scoreTier = "perfect";
      perfectCountRef.current += 1;
      setPerfectCount(perfectCountRef.current);
    } else if (isGreat) {
      earned += GREAT_BONUS;
      label = "GREAT";
      color = "hsl(150, 65%, 40%)";
      scoreTier = "great";
      setGoodCount(g => g + 1);
    } else if (isGood) {
      earned += GOOD_BONUS;
      label = "GOOD";
      color = "hsl(200, 50%, 45%)";
      scoreTier = "good";
      setGoodCount(g => g + 1);
    }

    // Combo: perfect and great build combo, good maintains, miss resets
    if (isPerfect || isGreat) {
      comboRef.current += 1;
    } else if (!isGood) {
      comboRef.current = 0;
    }
    setCombo(comboRef.current);
    if (comboRef.current > bestComboRef.current) {
      bestComboRef.current = comboRef.current;
      setBestCombo(bestComboRef.current);
    }

    const mult = getComboMultiplier(comboRef.current);
    if (doublePizzaDropsRef.current > 0) {
      doublePizzaDropsRef.current -= 1;
      setDoublePizzaDrops(doublePizzaDropsRef.current);
      earned *= 2;
    }
    earned = Math.round(earned * mult);

    // Build display label
    const scoreText = `+${earned}`;
    const fullLabel = label ? `${scoreText} ${label}` : scoreText;
    const displayLabel = mult > 1 ? `${fullLabel} (${mult}x)` : fullLabel;

    totalScoreRef.current += earned;
    setTotalScore(totalScoreRef.current);
    totalDropsRef.current += 1;
    setTotalDrops(totalDropsRef.current);

    if (perfectCountRef.current > 0 && perfectCountRef.current % 10 === 0) {
      doublePizzaDropsRef.current = 3;
      setDoublePizzaDrops(3);
    }

    const fid = ++_scoreId;
    setFloatingScores(p => [...p, {
      id: fid, text: displayLabel,
      x: droppedX + droppedWidth / 2, y: placedBox.y,
      color, tier: scoreTier,
    }]);
    setTimeout(() => setFloatingScores(p => p.filter(s => s.id !== fid)), 1100);

    const ns = [...stack, placedBox];
    setStack(ns);
    setTimeout(() => { placedBox.landing = false; setStack([...ns]); }, 240);

    // ── Height bonus check: if top of stack reaches 85% viewport height ──
    const topOfStack = placedBox.y + viewShiftRef.current;
    const heightThreshold = window.innerHeight * 0.15; // 85% from bottom = 15% from top
    if (topOfStack <= heightThreshold && !isShiftingRef.current) {
      isShiftingRef.current = true;
      // Award height bonus
      const heightBonus = 500 + 100 * shiftLevelRef.current;
      totalScoreRef.current += heightBonus;
      setTotalScore(totalScoreRef.current);

      // Grant 3-drop 2x multiplier
      doublePizzaDropsRef.current = 3;
      setDoublePizzaDrops(3);

      shiftLevelRef.current += 1;
      setShiftLevel(shiftLevelRef.current);

      // Show floating "HEIGHT BONUS" indicator
      const hbId = ++_scoreId;
      setFloatingScores(p => [...p, {
        id: hbId, text: `🏗️ HEIGHT BONUS +${heightBonus}`,
        x: window.innerWidth / 2, y: window.innerHeight * 0.25,
        color: "hsl(280, 70%, 50%)", tier: "perfect" as const,
      }]);
      setTimeout(() => setFloatingScores(p => p.filter(s => s.id !== hbId)), 1800);

      // Shift entire stack downward by removing bottom boxes and adjusting Y
      const shiftAmount = 12 * BOX_STACK_OFFSET;
      setTimeout(() => {
        setStack(prev => {
          const shifted = prev.map(b => ({ ...b, y: b.y + shiftAmount }));
          // Remove any boxes that are now well below the viewport
          return shifted.filter(b => b.y < window.innerHeight + 200);
        });
        isShiftingRef.current = false;
      }, 100);

      // Delay next box spawn slightly during shift
      setTimeout(() => {
        if (gameEndedRef.current) return;
        const nextDir: 1 | -1 = droppedDir === 1 ? -1 : 1;
        setMovingBox({
          x: nextDir === 1 ? -INITIAL_BOX_WIDTH : window.innerWidth,
          width: INITIAL_BOX_WIDTH,
          direction: nextDir,
        });
      }, 450);
    } else {
      // Spawn NEXT moving box from the OPPOSITE side
      const nextDir: 1 | -1 = droppedDir === 1 ? -1 : 1;
      setTimeout(() => {
        if (gameEndedRef.current) return;
        setMovingBox({
          x: nextDir === 1 ? -INITIAL_BOX_WIDTH : window.innerWidth,
          width: INITIAL_BOX_WIDTH,
          direction: nextDir,
        });
      }, 160);
    }
  }, [phase, movingBox, stack, triggerCollapse]);

  useEffect(() => {
    if (phase !== "playing") return;
    const h = (e: PointerEvent) => { e.preventDefault(); handleDrop(); };
    window.addEventListener("pointerdown", h);
    return () => window.removeEventListener("pointerdown", h);
  }, [phase, handleDrop]);

  useEffect(() => {
    if (!isScore) { setShowResult(false); setResultStep(0); return; }
    const t = [setTimeout(() => setShowResult(true), 300)];
    for (let i = 0; i <= 5; i++) t.push(setTimeout(() => setResultStep(i), 650 + i * 250));
    return () => t.forEach(clearTimeout);
  }, [isScore]);

  const baseY = getGlobeTopY();
  const vh = window.innerHeight;
  const visTop = stack.length > 0 ? Math.min(...stack.map(b => b.y)) : baseY;
  const targetZone = vh * 0.30;
  const centerShift = stackRiseOffset > 0 ? 0 : Math.max(0, targetZone - visTop);
  const viewShift = centerShift + stackRiseOffset;
  viewShiftRef.current = viewShift;
  chainMultRef.current = bonusChainMultiplier;

  if (!isVisible) return null;

  const isCollapsingUI = isScore || isOutro;
  const stackContainerStyle: React.CSSProperties = isCollapsingUI ? {
    opacity: isOutro ? 0 : 0.6,
    transform: isOutro ? "translateY(60px) scale(0.95)" : "translateY(20px) scale(0.98)",
    transition: "opacity 1s cubic-bezier(0.16, 1, 0.3, 1), transform 1s cubic-bezier(0.16, 1, 0.3, 1)",
  } : {};

  const totalVisualTilt = tiltAngle + swayOffset;
  const tiltDanger = Math.abs(tiltAngle) / TILT_COLLAPSE_THRESHOLD;

  const modifiers: Modifier[] = [];
  if (bonusChainMultiplier > 1) modifiers.push({ icon: "⛓️", label: "Chain Bonus", value: bonusChainMultiplier, isMultiplier: true, color: "hsl(280, 70%, 55%)" });
  if (shiftLevel > 0) modifiers.push({ icon: "🏗️", label: "Height Shifts", value: shiftLevel, color: "hsl(280, 60%, 50%)" });
  if (bestCombo >= 3) modifiers.push({ icon: "🔥", label: "Best Combo", value: bestCombo, color: "hsl(25, 90%, 50%)" });
  if (perfectCount > 0) modifiers.push({ icon: "🎯", label: "Perfects", value: perfectCount, color: "hsl(45, 85%, 48%)" });
  if (totalDrops >= 3) modifiers.push({ icon: "📊", label: "Balance", value: Math.round((1 - tiltDanger) * 100), color: "hsl(200, 50%, 45%)" });

  // ── Isometric box renderer ──
  const renderIsometricBox = (
    gameX: number, _gameWidth: number,
    topY: number, zIdx: number, isLanding: boolean,
    isPreStack = false,
    tier?: StackedBox["tier"],
  ) => {
    return (
      <div
        className="absolute pointer-events-none"
        style={{
          left: gameX,
          top: topY,
          width: INITIAL_BOX_WIDTH,
          height: BOX_IMG_HEIGHT,
          zIndex: zIdx,
          animation: isPreStack && isLanding
            ? "pre-stack-rise 450ms cubic-bezier(0.16, 1, 0.3, 1) forwards"
            : isLanding && tier === "perfect"
            ? "box-land-perfect 220ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards, perfect-glow 600ms ease-out"
            : isLanding ? "box-land 220ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards" : undefined,
          filter: `drop-shadow(0 3px 2px hsla(25, 40%, 20%, 0.18))`,
        }}
      >
        <img
          src={pizzaBoxImg} alt="" aria-hidden draggable={false} decoding="async"
          style={{ width: INITIAL_BOX_WIDTH, height: BOX_IMG_HEIGHT, display: "block", imageRendering: "auto" }}
        />
      </div>
    );
  };

  const stackPivotX = getViewportCenter();
  const stackBaseVisualY = baseY + viewShift;
  const stackPivotY = stackBaseVisualY;

  return (
    <>
      {(isActive || isScore || isOutro) && (
        <div ref={containerRef} className="fixed inset-0 z-[65]"
          style={{
            touchAction: "manipulation",
            opacity: isOutro ? 0 : introReady ? 1 : 0,
            transition: isOutro
              ? "opacity 2.0s cubic-bezier(0.16, 1, 0.3, 1)"
              : "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
            pointerEvents: isActive ? "auto" : "none",
          }}>

          {/* ── Sky gradient overlay ── */}
          <div className="absolute inset-0 pointer-events-none z-[4]"
            style={{
              background: "linear-gradient(180deg, hsla(210, 60%, 88%, 0.3) 0%, hsla(210, 50%, 82%, 0.15) 40%, transparent 70%)",
            }} />

          {/* ── Layered cloud atmosphere ── */}
          {CLOUD_DEFS.map(c => {
            const py = { bg: 0.15, mid: 0.35, fg: 0.6 }[c.layer];
            const z = { bg: 5, mid: 30, fg: 75 }[c.layer];
            const cloudW = c.width * c.scale;
            const cloudH = cloudW * 0.5;
            const svgUri = `data:image/svg+xml,${encodeURIComponent(CLOUD_SVG(cloudW, cloudH))}`;
            const driftRange = c.layer === "fg" ? 40 : c.layer === "mid" ? 25 : 15;
            const duration = Math.round(80 / c.speed);
            return (
              <div
                key={c.id}
                className="absolute pointer-events-none"
                style={{
                  left: `${c.x}%`,
                  top: c.y - viewShift * py,
                  width: cloudW,
                  height: cloudH,
                  opacity: c.opacity,
                  zIndex: z,
                  backgroundImage: `url("${svgUri}")`,
                  backgroundSize: "contain",
                  backgroundRepeat: "no-repeat",
                  animation: `cloud-drift ${duration}s ease-in-out infinite alternate`,
                  ["--cloud-x0" as string]: `${-driftRange / 2}px`,
                  ["--cloud-dx" as string]: `${driftRange}px`,
                  ["--cloud-y-bob" as string]: `${c.layer === "fg" ? -2 : 0}px`,
                } as React.CSSProperties}
              />
            );
          })}

          {/* ── HUD — centered above gameplay ── */}
          <motion.div className="absolute left-0 right-0 z-[70] pointer-events-none"
            style={{ top: "60px" }}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: (isCollapsingUI || phase === "globe_settle" || phase === "rising" || phase === "ready") ? 0 : 1, y: (isCollapsingUI || phase !== "playing") ? -16 : 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>

            {/* Central HUD container */}
            <div className="flex flex-col items-center px-3 sm:px-5 pt-2">
              {/* Primary score — large, centered */}
              <motion.div
                className="flex flex-col items-center px-6 sm:px-8 py-2.5 sm:py-3 rounded-2xl"
                style={{
                  background: "hsla(0,0%,100%,0.9)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "0 4px 24px hsla(0,0%,0%,0.06), 0 1px 4px hsla(0,0%,0%,0.03), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                  border: "1px solid hsla(0,0%,100%,0.4)",
                }}>
                <div className="flex items-baseline gap-4">
                  <div className="flex flex-col items-center">
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] font-medium"
                      style={{ color: "hsl(var(--foreground) / 0.35)", fontFamily: "Inter, system-ui, sans-serif" }}>Score</span>
                    <motion.span
                      key={totalScore}
                      className="text-2xl sm:text-3xl font-extrabold tabular-nums leading-none mt-0.5"
                      style={{ color: "hsl(var(--foreground))", fontFamily: "Inter, system-ui, sans-serif" }}
                      initial={{ scale: 1.15, y: -2 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 20 }}>
                      {totalScore.toLocaleString()}
                    </motion.span>
                  </div>

                  {/* Height — secondary, right of score */}
                  <div className="flex flex-col items-center pl-3 sm:pl-4"
                    style={{ borderLeft: "1px solid hsla(0,0%,0%,0.06)" }}>
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] font-medium"
                      style={{
                        color: tiltDanger > 0.6 ? "hsl(0, 60%, 45%)" : "hsl(var(--foreground) / 0.3)",
                        fontFamily: "Inter, system-ui, sans-serif",
                        transition: "color 0.3s",
                      }}>
                      {tiltDanger > 0.6 ? "⚠️" : ""} Height
                    </span>
                    <motion.span
                      key={totalDrops}
                      className="text-lg sm:text-xl font-bold tabular-nums leading-none mt-0.5"
                      style={{
                        color: tiltDanger > 0.6 ? "hsl(0, 55%, 40%)" : "hsl(var(--foreground) / 0.6)",
                        fontFamily: "Inter, system-ui, sans-serif",
                        transition: "color 0.3s",
                      }}
                      initial={{ scale: 1.1 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                      {totalDrops}
                    </motion.span>
                  </div>
                </div>

                {/* Combo — directly below score, only when active */}
                <AnimatePresence>
                  {combo >= 3 && (
                    <motion.div
                      className="flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-full"
                      initial={{ opacity: 0, scale: 0.8, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: -4 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        background: combo >= 10
                          ? "linear-gradient(135deg, hsla(40,100%,55%,0.2), hsla(45,100%,48%,0.15))"
                          : "hsla(25,80%,50%,0.08)",
                      }}>
                      <span className="text-[9px] font-semibold uppercase tracking-wider"
                        style={{ color: combo >= 10 ? "hsl(35, 85%, 40%)" : "hsl(25, 60%, 45%)", fontFamily: "Inter, system-ui, sans-serif" }}>
                        🔥 {combo}× combo
                      </span>
                      <span className="text-[8px] font-medium tabular-nums"
                        style={{ color: "hsl(var(--foreground) / 0.35)", fontFamily: "Inter, system-ui, sans-serif" }}>
                        ({getComboMultiplier(combo)}× bonus)
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Double pizza indicator */}
                <AnimatePresence>
                  {doublePizzaDrops > 0 && (
                    <motion.span
                      className="text-[8px] font-bold mt-1 tabular-nums"
                      style={{ color: "hsl(45,85%,40%)", fontFamily: "Inter, system-ui, sans-serif" }}
                      initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                      ×2 🍕 {doublePizzaDrops} left
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.div>

          {/* ── Stack with tilt + sway + wobble/collapse ── */}
          <div style={{
            ...stackContainerStyle,
            transformOrigin: `${stackPivotX}px ${stackPivotY}px`,
            ...(phase === "wobbling" ? {
              animation: "stack-wobble 700ms cubic-bezier(0.36, 0.07, 0.19, 0.97) forwards",
              ["--wobble-base" as string]: `${tiltRef.current}deg`,
              ["--wobble-amp" as string]: `${collapseDirectionRef.current === "right" ? 1 : -1}deg`,
            } : isCollapsed ? {
              animation: "stack-collapse 800ms cubic-bezier(0.4, 0, 1, 1) forwards",
              ["--collapse-start" as string]: `${collapseDirectionRef.current === "right" ? tiltRef.current + 8 : tiltRef.current - 8}deg`,
              ["--collapse-end" as string]: `${collapseDirectionRef.current === "right" ? 35 : -35}deg`,
            } : {
              transform: `${stackContainerStyle.transform || ""} rotate(${totalVisualTilt}deg)`.trim(),
            }),
          }}>
            {stack.map((box, i) => (
              <div key={box.id}>
                {renderIsometricBox(box.x, box.width, box.y + viewShift, 10 + i, box.landing, phase === "globe_settle" || phase === "rising", box.tier)}
              </div>
            ))}
          </div>

          {/* Moving box — NOT affected by tilt */}
          {movingBox && phase === "playing" && renderIsometricBox(
            movingBox.x, movingBox.width,
            (stack.length > 0 ? stack[stack.length - 1].y - BOX_STACK_OFFSET - 6 : baseY - BOX_STACK_OFFSET - 6) + viewShift,
            10 + stack.length + 1, false,
          )}

          {/* Floating scores with tier styling */}
          <AnimatePresence>
            {floatingScores.map(fs => (
              <motion.div key={fs.id}
                className="fixed pointer-events-none z-[72] font-bold whitespace-nowrap"
                style={{
                  left: fs.x, top: fs.y + viewShift, color: fs.color,
                  fontFamily: "Inter, system-ui, sans-serif",
                  transform: "translateX(-50%)",
                  textShadow: "0 1px 4px hsla(0, 0%, 100%, 0.9)",
                  fontSize: fs.tier === "perfect" ? "16px" : fs.tier === "great" ? "14px" : "12px",
                  animation: fs.tier === "perfect" ? "tier-pop 300ms cubic-bezier(0.16, 1, 0.3, 1)" : undefined,
                }}
                initial={{ opacity: 1, y: 0, scale: fs.tier === "perfect" ? 1.2 : 1 }}
                animate={{ opacity: 0, y: -50, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1, ease: "easeOut" }}>
                {fs.text}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Tilt warning indicator */}
          {phase === "playing" && tiltDanger > 0.5 && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[70] pointer-events-none"
              style={{ opacity: Math.min(1, (tiltDanger - 0.5) * 3), transition: "opacity 0.3s" }}>
              <div className="px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase"
                style={{
                  background: `hsla(${Math.round(40 - tiltDanger * 40)}, 85%, 50%, 0.15)`,
                  color: `hsl(${Math.round(40 - tiltDanger * 40)}, 70%, 40%)`,
                  backdropFilter: "blur(8px)",
                  border: `1px solid hsla(${Math.round(40 - tiltDanger * 40)}, 60%, 50%, 0.2)`,
                }}>
                {tiltDanger > 0.8 ? "🫨 Wobbling!" : "⚖️ Watch your balance"}
              </div>
            </div>
          )}

          {/* Tap hint */}
          {phase === "playing" && totalDrops === 0 && (
            <motion.div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-[70]"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 0.5, y: 0 }} exit={{ opacity: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}>
              <div className="px-4 py-2 rounded-full text-xs font-medium tracking-wide uppercase"
                style={{ background: "hsla(210, 20%, 95%, 0.7)", color: "hsl(var(--foreground) / 0.4)", backdropFilter: "blur(8px)" }}>
                Tap to place
              </div>
            </motion.div>
          )}

          {/* Ready phase pulse */}
          <AnimatePresence>
            {phase === "ready" && (
              <motion.div className="absolute inset-0 flex items-center justify-center z-[70] pointer-events-none"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.25 }}>
                <div className="px-6 py-3 rounded-full text-sm font-semibold tracking-widest uppercase"
                  style={{ background: "hsla(0,0%,100%,0.85)", color: "hsl(var(--foreground) / 0.5)", backdropFilter: "blur(12px)",
                    boxShadow: "0 4px 24px hsla(0,0%,0%,0.06)" }}>
                  Get Ready
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Result modal */}
      <AnimatePresence>
        {isScore && showResult && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            <motion.div className="absolute inset-0"
              style={{ background: "hsla(210, 25%, 12%, 0.25)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }} />
            <motion.div className="relative z-10"
              initial={{ scale: 0.88, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}>
              <BonusRewardCard title="Stack the Party" titleIcon="📦"
                primaryValue={totalScore} primaryLabel="pizzas"
                modifiers={modifiers} finalTotal={totalScore} revealStep={resultStep} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default StackTheParty;

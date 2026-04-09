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
const INITIAL_SPEED = 3;
const SPEED_INCREMENT = 0.12;
const BASE_PRE_STACK_COUNT = 12;
const PRE_STACK_COUNT = BASE_PRE_STACK_COUNT * 2;
const RISE_DURATION = 1600;
// RISE_OFFSET is computed dynamically to ensure stack starts fully below viewport

// ── Physics tuning ──
const GRAVITY_STRENGTH = 0.00012;   // tilt acceleration per px offset per frame
const SWAY_BASE_SPEED = 1.8;       // oscillation speed
const SWAY_BASE_AMP = 0.3;         // base sway amplitude (degrees)
const SWAY_IMBALANCE_MULT = 2.5;   // how much imbalance amplifies sway
const TILT_COLLAPSE_THRESHOLD = 18; // degrees — stack topples
const TILT_DAMPING = 0.985;        // velocity friction


// ── Scoring ──
const BASE_SCORE = 100;
const PERFECT_BONUS = 200;
const GOOD_BONUS = 100;
const PERFECT_THRESHOLD = 8;    // px offset for "perfect"
const GOOD_THRESHOLD = 30;      // px offset for "good"

const COMBO_TIERS = [
  { min: 10, mult: 3 },
  { min: 5, mult: 2 },
  { min: 3, mult: 1.5 },
];

function getComboMultiplier(combo: number): number {
  for (const t of COMBO_TIERS) if (combo >= t.min) return t.mult;
  return 1;
}

// ── Types ──
interface StackedBox {
  id: number;
  x: number;       // left edge (game px)
  width: number;
  y: number;
  landing: boolean;
  /** Offset from perfect center alignment (px, signed) */
  offsetFromCenter: number;
}

interface FloatingScore {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
}

interface MovingBox {
  x: number;
  width: number;
  direction: 1 | -1;
}

// ── Cloud layer data ──
interface CloudDef {
  id: number;
  x: number;      // % from left
  y: number;      // base px from top
  scale: number;
  opacity: number;
  speed: number;   // px/s horizontal drift
  layer: "bg" | "mid" | "fg";
  width: number;   // px
}

const CLOUD_DEFS: CloudDef[] = [
  // Background — large, soft, slow
  { id: 1,  x: 8,   y: 120, scale: 2.2,  opacity: 0.12, speed: 3,   layer: "bg", width: 180 },
  { id: 2,  x: 72,  y: 80,  scale: 2.6,  opacity: 0.10, speed: 2.5, layer: "bg", width: 200 },
  { id: 3,  x: 35,  y: 200, scale: 1.8,  opacity: 0.14, speed: 3.5, layer: "bg", width: 160 },
  { id: 4,  x: 88,  y: 300, scale: 2.0,  opacity: 0.11, speed: 2,   layer: "bg", width: 170 },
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
      0%   { transform: scaleY(1) translateY(-8px); }
      30%  { transform: scaleY(0.92) translateY(0); }
      55%  { transform: scaleY(1.03) translateY(-2px); }
      75%  { transform: scaleY(0.98) translateY(0); }
      100% { transform: scaleY(1) translateY(0); }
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

  // ── Physics state ──
  const [tiltAngle, setTiltAngle] = useState(0);
  const [swayOffset, setSwayOffset] = useState(0);
  const tiltRef = useRef(0);        // current tilt angle (degrees)
  const tiltVelRef = useRef(0);     // tilt angular velocity
  const imbalanceRef = useRef(0);   // cumulative weighted offset
  const swayTimeRef = useRef(0);
  const physicsAnimRef = useRef<number>(0);
  const lastPhysicsTimeRef = useRef(0);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const collapseDirectionRef = useRef<"left" | "right">("right");

  const speedRef = useRef(INITIAL_SPEED);
  const comboRef = useRef(0);
  const bestComboRef = useRef(0);
  const perfectCountRef = useRef(0);
  const doublePizzaDropsRef = useRef(0);
  const totalScoreRef = useRef(0);
  const animRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameEndedRef = useRef(false);
  const chainMultRef = useRef(bonusChainMultiplier);
  chainMultRef.current = bonusChainMultiplier;

  const getViewportCenter = useCallback(() => window.innerWidth / 2, []);
  const getGlobeTopY = useCallback(() => {
    const vh = window.innerHeight;
    const vmin = Math.min(window.innerWidth, vh);
    // Globe center at vh*1.4, radius = vmin*0.6 → top of globe arc
    return vh * 1.4 - vmin * 0.6 + BOX_STACK_OFFSET;
  }, []);

  // ── Rise animation ──
  const [introReady, setIntroReady] = useState(false);
  const riseOffsetRef = useRef(0); // computed dynamically
  const [stackRiseOffset, setStackRiseOffset] = useState(0);
  const riseAnimRef = useRef<number>(0);

  // Springy settle ease: fast rise, slight overshoot, gentle bounce
  const bounceEase = (t: number): number => {
    if (t < 0.65) {
      // Main rise with slight overshoot
      const p = t / 0.65;
      return p * p * (2.2 * p - 1.2); // cubic with overshoot
    }
    if (t < 0.82) {
      // Overshoot peak
      const p = (t - 0.65) / 0.17;
      return 1.0 + 0.04 * Math.sin(p * Math.PI);
    }
    // Settle back
    const p = (t - 0.82) / 0.18;
    return 1.0 + 0.04 * (1 - p) * Math.sin(p * Math.PI * 1.2);
  };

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
    speedRef.current = INITIAL_SPEED;
    comboRef.current = 0; bestComboRef.current = 0;
    perfectCountRef.current = 0; doublePizzaDropsRef.current = 0; totalScoreRef.current = 0;
    tiltRef.current = 0; tiltVelRef.current = 0; imbalanceRef.current = 0;

    const cx = getViewportCenter();
    const baseY = getGlobeTopY();
    const vh = window.innerHeight;

    // Build a deeper pre-stack, but keep the gameplay top box anchored to its original height.
    const built: StackedBox[] = [];
    const targetTopBoxY = baseY - BASE_PRE_STACK_COUNT * BOX_STACK_OFFSET;
    for (let i = 0; i < PRE_STACK_COUNT; i++) {
      built.push({
        id: ++_boxId, x: cx - INITIAL_BOX_WIDTH / 2, width: INITIAL_BOX_WIDTH,
        y: targetTopBoxY + (PRE_STACK_COUNT - 1 - i) * BOX_STACK_OFFSET,
        landing: false, offsetFromCenter: 0,
      });
    }

    // Compute rise offset: entire stack starts fully below viewport bottom
    const riseOffset = Math.max(vh - targetTopBoxY + BOX_IMG_HEIGHT + 120, vh * 0.7);
    riseOffsetRef.current = riseOffset;
    setStackRiseOffset(riseOffset);
    setStack(built);

    const timers: ReturnType<typeof setTimeout>[] = [];

    // Phase 1: Globe settle — short pause to let globe drop into position
    timers.push(setTimeout(() => setIntroReady(true), 100));

    // Phase 2: Rising — stack climbs from below after globe is in place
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
          // Phase 3: Ready — brief settling beat before gameplay
          setPhase("ready");
          timers.push(setTimeout(() => {
            // Phase 4: Playing — first box enters from the left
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

  // ── Physics simulation (gravity + sway) ──
  useEffect(() => {
    if (phase !== "playing" && phase !== "wobbling") {
      cancelAnimationFrame(physicsAnimRef.current);
      return;
    }
    if (phase === "wobbling") return; // wobble is CSS-driven

    const tick = (ts: number) => {
      if (lastPhysicsTimeRef.current === 0) lastPhysicsTimeRef.current = ts;
      const dt = Math.min(ts - lastPhysicsTimeRef.current, 32); // cap at ~30fps min
      lastPhysicsTimeRef.current = ts;

      // Gravity pulls tilt toward imbalance direction
      const imbalance = imbalanceRef.current;
      const gravityForce = imbalance * GRAVITY_STRENGTH * (dt / 16);
      tiltVelRef.current += gravityForce;
      tiltVelRef.current *= TILT_DAMPING;
      tiltRef.current += tiltVelRef.current * (dt / 16);

      // Sway oscillation — amplitude grows with imbalance
      swayTimeRef.current += dt * 0.001 * SWAY_BASE_SPEED;
      const imbalanceFactor = Math.min(Math.abs(imbalance) / 80, 1);
      const swayAmp = SWAY_BASE_AMP + imbalanceFactor * SWAY_IMBALANCE_MULT;
      const sway = Math.sin(swayTimeRef.current * Math.PI * 2) * swayAmp;

      setTiltAngle(tiltRef.current);
      setSwayOffset(sway);

      // Check collapse
      if (Math.abs(tiltRef.current) >= TILT_COLLAPSE_THRESHOLD && !gameEndedRef.current) {
        gameEndedRef.current = true;
        collapseDirectionRef.current = tiltRef.current > 0 ? "right" : "left";
        setMovingBox(null);
        // Wobble phase → then collapse
        setPhase("wobbling");
        setTimeout(() => {
          setIsCollapsed(true);
          setPhase("collapsing");
          setTimeout(() => {
            setPhase("ended");
            if (endStackParty) endStackParty(totalScoreRef.current);
          }, 900);
        }, 700);
        return;
      }

      physicsAnimRef.current = requestAnimationFrame(tick);
    };

    lastPhysicsTimeRef.current = 0;
    physicsAnimRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(physicsAnimRef.current);
  }, [phase, endStackParty]);

  // ── Box single-direction travel ──
  useEffect(() => {
    if (phase !== "playing" || !movingBox) return;
    const vw = window.innerWidth;
    const s = { ...movingBox };
    const tick = () => {
      s.x += speedRef.current * s.direction;
      // If box exits the far side without being placed → miss
      if (s.direction === 1 && s.x > vw + 40) {
        // Missed — trigger collapse
        if (!gameEndedRef.current) {
          gameEndedRef.current = true;
          collapseDirectionRef.current = "right";
          setMovingBox(null);
          setPhase("wobbling");
          setTimeout(() => {
            setIsCollapsed(true);
            setPhase("collapsing");
            setTimeout(() => {
              setPhase("ended");
              if (endStackParty) endStackParty(totalScoreRef.current);
            }, 900);
          }, 700);
        }
        return;
      }
      if (s.direction === -1 && s.x + s.width < -40) {
        if (!gameEndedRef.current) {
          gameEndedRef.current = true;
          collapseDirectionRef.current = "left";
          setMovingBox(null);
          setPhase("wobbling");
          setTimeout(() => {
            setIsCollapsed(true);
            setPhase("collapsing");
            setTimeout(() => {
              setPhase("ended");
              if (endStackParty) endStackParty(totalScoreRef.current);
            }, 900);
          }, 700);
        }
        return;
      }
      setMovingBox({ ...s });
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [phase, movingBox?.width, movingBox?.direction, endStackParty]);

  // ── Drop ──
  const handleDrop = useCallback(() => {
    if (phase !== "playing" || !movingBox || gameEndedRef.current) return;
    const top = stack[stack.length - 1];
    if (!top) return;

    // Capture moving box state before clearing it
    const droppedX = movingBox.x;
    const droppedWidth = movingBox.width;
    const droppedDir = movingBox.direction;

    // Box center vs stack center
    const boxCenter = droppedX + droppedWidth / 2;
    const topCenter = top.x + top.width / 2;
    const offset = boxCenter - topCenter;

    // Check overlap
    const oL = Math.max(droppedX, top.x - 40);
    const oR = Math.min(droppedX + droppedWidth, top.x + top.width + 40);
    if (oR - oL <= 0) {
      // Complete miss — wobble then collapse
      gameEndedRef.current = true;
      collapseDirectionRef.current = offset > 0 ? "right" : "left";
      setMovingBox(null);
      setPhase("wobbling");
      setTimeout(() => {
        setIsCollapsed(true);
        setPhase("collapsing");
        setTimeout(() => {
          setPhase("ended");
          if (endStackParty) endStackParty(totalScoreRef.current);
        }, 900);
      }, 700);
      return;
    }

    // IMPORTANT: Clear moving box FIRST so there's no visual duplicate
    setMovingBox(null);

    // The moving box becomes the placed box (same position)
    const placedBox: StackedBox = {
      id: ++_boxId,
      x: droppedX,
      width: droppedWidth,
      y: top.y - BOX_STACK_OFFSET,
      landing: true,
      offsetFromCenter: offset,
    };

    // Update imbalance
    const heightWeight = 1 + (stack.length * 0.15);
    imbalanceRef.current += offset * heightWeight * 0.08;

    // Scoring
    const absOffset = Math.abs(offset);
    const isPerfect = absOffset <= PERFECT_THRESHOLD;
    const isGood = absOffset <= GOOD_THRESHOLD;

    let earned = BASE_SCORE;
    let label = `+${BASE_SCORE}`;
    let color = "hsl(var(--foreground) / 0.7)";
    if (isPerfect) {
      earned += PERFECT_BONUS; label = `+${BASE_SCORE + PERFECT_BONUS} PERFECT!`;
      color = "hsl(45, 90%, 48%)"; perfectCountRef.current += 1; setPerfectCount(perfectCountRef.current);
      imbalanceRef.current *= 0.85;
    } else if (isGood) {
      earned += GOOD_BONUS; label = `+${BASE_SCORE + GOOD_BONUS} GOOD`;
      color = "hsl(150, 60%, 42%)"; setGoodCount(g => g + 1);
    }

    if (isPerfect || isGood) comboRef.current += 1; else comboRef.current = 0;
    setCombo(comboRef.current);
    if (comboRef.current > bestComboRef.current) { bestComboRef.current = comboRef.current; setBestCombo(bestComboRef.current); }

    const mult = getComboMultiplier(comboRef.current);
    if (doublePizzaDropsRef.current > 0) {
      doublePizzaDropsRef.current -= 1; setDoublePizzaDrops(doublePizzaDropsRef.current);
      earned *= 2; label += " ×2🍕";
    }
    earned = Math.round(earned * mult);
    if (mult > 1) label += ` (${mult}x)`;

    totalScoreRef.current += earned; setTotalScore(totalScoreRef.current);
    setTotalDrops(d => d + 1);

    if (perfectCountRef.current > 0 && perfectCountRef.current % 10 === 0) {
      doublePizzaDropsRef.current = 3; setDoublePizzaDrops(3);
    }

    const fid = ++_scoreId;
    setFloatingScores(p => [...p, { id: fid, text: label, x: droppedX + droppedWidth / 2, y: placedBox.y, color }]);
    setTimeout(() => setFloatingScores(p => p.filter(s => s.id !== fid)), 900);

    const ns = [...stack, placedBox];
    setStack(ns);
    setTimeout(() => { placedBox.landing = false; setStack([...ns]); }, 260);

    // Spawn NEXT moving box from the OPPOSITE side
    speedRef.current += SPEED_INCREMENT;
    const nextDir: 1 | -1 = droppedDir === 1 ? -1 : 1;
    setTimeout(() => {
      if (gameEndedRef.current) return;
      setMovingBox({
        x: nextDir === 1 ? -INITIAL_BOX_WIDTH : window.innerWidth,
        width: INITIAL_BOX_WIDTH,
        direction: nextDir,
      });
    }, 180);
  }, [phase, movingBox, stack, endStackParty]);

  useEffect(() => {
    if (phase !== "playing") return;
    const h = (e: PointerEvent) => { e.preventDefault(); handleDrop(); };
    window.addEventListener("pointerdown", h);
    return () => window.removeEventListener("pointerdown", h);
  }, [phase, handleDrop]);

  useEffect(() => {
    if (!isScore) { setShowResult(false); setResultStep(0); return; }
    const t = [setTimeout(() => setShowResult(true), 400)];
    for (let i = 0; i <= 4; i++) t.push(setTimeout(() => setResultStep(i), 800 + i * 350));
    return () => t.forEach(clearTimeout);
  }, [isScore]);

  const baseY = getGlobeTopY();
  const vh = window.innerHeight;
  const visTop = stack.length > 0 ? Math.min(...stack.map(b => b.y)) : baseY;
  const targetZone = vh * 0.30;
  // During rise: stackRiseOffset is large positive → pushes everything down below viewport
  // After rise (0): normal centering kicks in
  const centerShift = stackRiseOffset > 0 ? 0 : Math.max(0, targetZone - visTop);
  const viewShift = centerShift + stackRiseOffset;

  if (!isVisible) return null;

  const isCollapsingUI = isScore || isOutro;
  const stackContainerStyle: React.CSSProperties = isCollapsingUI ? {
    opacity: isOutro ? 0 : 0.6,
    transform: isOutro ? "translateY(60px) scale(0.95)" : "translateY(20px) scale(0.98)",
    transition: "opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
  } : {};

  // The visual tilt + sway applied to the stack pivot
  const totalVisualTilt = tiltAngle + swayOffset;
  const tiltDanger = Math.abs(tiltAngle) / TILT_COLLAPSE_THRESHOLD; // 0-1

  const modifiers: Modifier[] = [];
  if (bonusChainMultiplier > 1) modifiers.push({ icon: "⛓️", label: "Chain Bonus", value: bonusChainMultiplier, isMultiplier: true, color: "hsl(280, 70%, 55%)" });
  if (bestCombo >= 3) modifiers.push({ icon: "🔥", label: "Best Combo", value: bestCombo, color: "hsl(25, 90%, 50%)" });
  if (perfectCount > 0) modifiers.push({ icon: "🎯", label: "Perfects", value: perfectCount, color: "hsl(45, 85%, 48%)" });
  if (totalDrops >= 3) modifiers.push({ icon: "📊", label: "Balance", value: Math.round((1 - tiltDanger) * 100), color: "hsl(200, 50%, 45%)" });

  // ── Isometric box renderer (no clipping — full box always) ──
  const renderIsometricBox = (
    gameX: number, _gameWidth: number,
    topY: number, zIdx: number, isLanding: boolean,
    isPreStack = false,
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
            : isLanding ? "box-land 260ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards" : undefined,
          filter: `drop-shadow(0 3px 2px hsla(25, 40%, 20%, 0.18))`,
        }}
      >
        <img
          src={pizzaBoxImg} alt="" draggable={false}
          style={{ width: INITIAL_BOX_WIDTH, height: BOX_IMG_HEIGHT, display: "block", imageRendering: "auto" }}
        />
      </div>
    );
  };

  // Pivot point for tilt: bottom-center of the stack (base where it meets globe)
  const stackPivotX = getViewportCenter();
  // The pivot should be at the stack's visual base — the bottommost box position + viewShift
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
              ? "opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
              : "opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
            pointerEvents: isActive ? "auto" : "none",
          }}>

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

          {/* ── Arcade HUD — below navbar ── */}
          <motion.div className="absolute left-0 right-0 z-[70] pointer-events-none"
            style={{ top: "60px" }}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: (isCollapsingUI || phase === "globe_settle" || phase === "rising" || phase === "ready") ? 0 : 1, y: (isCollapsingUI || phase !== "playing") ? -16 : 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>

            {/* 3-column grid so center stays centered regardless of combo visibility */}
            <div className="grid grid-cols-3 items-start px-3 sm:px-5 pt-2 gap-2 sm:gap-3">

              {/* ── Score — Left ── */}
              <div className="flex justify-start">
                <motion.div
                  className="flex flex-col items-start px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-2xl"
                  style={{
                    background: "hsla(0,0%,100%,0.88)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 4px 20px hsla(0,0%,0%,0.05), 0 1px 4px hsla(0,0%,0%,0.03), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                    border: "1px solid hsla(0,0%,100%,0.4)",
                  }}>
                  <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] font-medium"
                    style={{ color: "hsl(var(--foreground) / 0.35)", fontFamily: "Inter, system-ui, sans-serif" }}>Score</span>
                  <motion.span
                    key={totalScore}
                    className="text-xl sm:text-2xl font-extrabold tabular-nums leading-none mt-0.5"
                    style={{ color: "hsl(var(--foreground))", fontFamily: "Inter, system-ui, sans-serif" }}
                    initial={{ scale: 1.15, y: -2 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}>
                    {totalScore.toLocaleString()}
                  </motion.span>
                </motion.div>
              </div>

              {/* ── Combo — Center (always takes space) ── */}
              <div className="flex justify-center">
                <AnimatePresence>
                  {combo >= 3 && (
                    <motion.div
                      className="flex flex-col items-center px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl"
                      initial={{ opacity: 0, scale: 0.8, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8, y: -8 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        background: combo >= 10
                          ? "linear-gradient(135deg, hsla(40,100%,55%,0.92), hsla(45,100%,48%,0.92))"
                          : "hsla(25,90%,97%,0.9)",
                        backdropFilter: "blur(20px)",
                        boxShadow: combo >= 10
                          ? "0 0 20px 3px hsla(45,100%,55%,0.18), 0 4px 20px hsla(45,90%,40%,0.1), inset 0 1px 0 hsla(45,100%,85%,0.6)"
                          : "0 4px 20px hsla(0,0%,0%,0.05), 0 1px 4px hsla(0,0%,0%,0.03), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                        border: combo >= 10
                          ? "1px solid hsla(40,80%,65%,0.5)"
                          : "1px solid hsla(25,60%,85%,0.4)",
                      }}>
                      <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] font-medium"
                        style={{ color: combo >= 10 ? "hsla(30,80%,18%,0.7)" : "hsl(var(--foreground) / 0.35)", fontFamily: "Inter, system-ui, sans-serif" }}>
                        Combo
                      </span>
                      <motion.span
                        key={combo}
                        className="text-xl sm:text-2xl font-extrabold leading-none mt-0.5"
                        style={{ color: combo >= 10 ? "hsl(25,90%,15%)" : "hsl(25,70%,40%)", fontFamily: "Inter, system-ui, sans-serif" }}
                        initial={{ scale: 1.3, rotate: -4 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 350, damping: 12 }}>
                        ×{combo}
                      </motion.span>
                      <span className="text-[7px] sm:text-[8px] font-medium mt-0.5 tabular-nums"
                        style={{ color: combo >= 10 ? "hsla(30,70%,25%,0.6)" : "hsl(var(--foreground) / 0.3)", fontFamily: "Inter, system-ui, sans-serif" }}>
                        {getComboMultiplier(combo)}× bonus
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* ── Height — Right ── */}
              <div className="flex justify-end">
                <motion.div
                  className="flex flex-col items-end px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-2xl"
                  style={{
                    background: tiltDanger > 0.6
                      ? `hsla(${Math.round(40 - tiltDanger * 40)}, 90%, 97%, 0.92)`
                      : "hsla(0,0%,100%,0.88)",
                    backdropFilter: "blur(20px)",
                    boxShadow: tiltDanger > 0.6
                      ? `0 0 ${Math.round(tiltDanger * 16)}px hsla(0, 70%, 50%, ${tiltDanger * 0.12}), 0 4px 20px hsla(0,0%,0%,0.05)`
                      : "0 4px 20px hsla(0,0%,0%,0.05), 0 1px 4px hsla(0,0%,0%,0.03), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                    border: tiltDanger > 0.6
                      ? `1px solid hsla(0, 60%, 60%, ${tiltDanger * 0.25})`
                      : "1px solid hsla(0,0%,100%,0.4)",
                    transition: "background 0.3s, box-shadow 0.3s, border 0.3s",
                  }}>
                  <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.18em] font-medium"
                    style={{ color: tiltDanger > 0.6 ? "hsl(0, 60%, 40%)" : "hsl(var(--foreground) / 0.35)", fontFamily: "Inter, system-ui, sans-serif" }}>
                    {tiltDanger > 0.6 ? "⚠ Balance" : "Height"}
                  </span>
                  <motion.span
                    key={totalDrops}
                    className="text-xl sm:text-2xl font-extrabold tabular-nums leading-none mt-0.5"
                    style={{ color: tiltDanger > 0.6 ? "hsl(0, 60%, 35%)" : "hsl(var(--foreground))", fontFamily: "Inter, system-ui, sans-serif" }}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                    {totalDrops}
                  </motion.span>
                  <AnimatePresence>
                    {doublePizzaDrops > 0 && (
                      <motion.span
                        className="text-[7px] sm:text-[8px] font-bold mt-0.5 tabular-nums"
                        style={{ color: "hsl(45,85%,40%)", fontFamily: "Inter, system-ui, sans-serif" }}
                        initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }}>
                        ×2 🍕 {doublePizzaDrops} left
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>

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
                {renderIsometricBox(box.x, box.width, box.y + viewShift, 10 + i, box.landing, phase === "globe_settle" || phase === "rising")}
              </div>
            ))}
          </div>

          {/* Moving box — NOT affected by tilt (it's in the air) */}
          {movingBox && phase === "playing" && renderIsometricBox(
            movingBox.x, movingBox.width,
            (stack.length > 0 ? stack[stack.length - 1].y - BOX_STACK_OFFSET - 6 : baseY - BOX_STACK_OFFSET - 6) + viewShift,
            10 + stack.length + 1, false,
          )}

          {/* Floating scores */}
          <AnimatePresence>
            {floatingScores.map(fs => (
              <motion.div key={fs.id}
                className="fixed pointer-events-none z-[72] font-bold text-sm tabular-nums whitespace-nowrap"
                style={{
                  left: fs.x, top: fs.y + viewShift, color: fs.color,
                  fontFamily: "Inter, system-ui, sans-serif",
                  transform: "translateX(-50%)",
                  textShadow: "0 1px 3px hsla(0, 0%, 100%, 0.8)",
                }}
                initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -40 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}>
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
                Tap to drop
              </div>
            </motion.div>
          )}

          {/* Ready phase pulse — brief "get ready" indicator */}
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
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
            <motion.div className="absolute inset-0"
              style={{ background: "hsla(210, 25%, 12%, 0.25)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }} />
            <motion.div className="relative z-10"
              initial={{ scale: 0.88, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: -8 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}>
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

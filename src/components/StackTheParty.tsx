import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { BonusRewardCard, type Modifier } from "@/components/ui/bonus-reward-card";
import pizzaBoxImg from "@/assets/pizza-box.png";

// ── Box image geometry ──
// The source image is 1670×1348 (isometric pizza box with logo).
// At render width 180 px the proportional height is ~145 px.
// The visible "edge/side" strip at the bottom of the image is ~20 % of height.
const INITIAL_BOX_WIDTH = 180;
const BOX_IMG_RATIO = 1348 / 1670; // h/w
const BOX_IMG_HEIGHT = Math.round(INITIAL_BOX_WIDTH * BOX_IMG_RATIO); // ~145
const BOX_STACK_OFFSET = Math.round(BOX_IMG_HEIGHT * 0.20); // ~29 — edge height

// ── Gameplay tuning ──
const INITIAL_SPEED = 3;
const SPEED_INCREMENT = 0.15;
const PRE_STACK_COUNT = 4;
const PRE_STACK_STAGGER = 180;
const PRE_STACK_ANIM = 300;

const BASE_SCORE = 100;
const PERFECT_BONUS = 200;
const GOOD_BONUS = 100;
const PERFECT_THRESHOLD = 0.9;
const GOOD_THRESHOLD = 0.5;

const COMBO_TIERS = [
  { min: 10, mult: 3 },
  { min: 5, mult: 2 },
  { min: 3, mult: 1.5 },
];

function getComboMultiplier(combo: number): number {
  for (const t of COMBO_TIERS) {
    if (combo >= t.min) return t.mult;
  }
  return 1;
}

// ── Types ──
interface StackedBox {
  id: number;
  /** Left edge in game-coordinate px */
  x: number;
  /** Visible width in game-coordinate px */
  width: number;
  /** Top edge in viewport px (before viewShift) */
  y: number;
  landing?: boolean;
  /** Pixels clipped from the LEFT of the full-size image */
  clipLeft: number;
  /** Pixels clipped from the RIGHT of the full-size image */
  clipRight: number;
}

interface FloatingScore {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
}

interface MovingBoxState {
  x: number;
  width: number;
  direction: 1 | -1;
  clipLeft: number;
  clipRight: number;
}

let boxId = 0;
let scoreId = 0;

// ── Component ──
const StackTheParty = () => {
  const { blastState, endStackParty } = usePizzaCounter();
  const isActive = blastState === "stack_active";
  const isScore = blastState === "stack_score";

  // Game state
  const [phase, setPhase] = useState<"building" | "playing" | "ended">("building");
  const [stack, setStack] = useState<StackedBox[]>([]);
  const [movingBox, setMovingBox] = useState<MovingBoxState | null>(null);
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

  const speedRef = useRef(INITIAL_SPEED);
  const comboRef = useRef(0);
  const bestComboRef = useRef(0);
  const perfectCountRef = useRef(0);
  const doublePizzaDropsRef = useRef(0);
  const totalScoreRef = useRef(0);
  const animRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameEndedRef = useRef(false);

  const getViewportCenter = useCallback(() => window.innerWidth / 2, []);
  const getGlobeTopY = useCallback(() => window.innerHeight * 0.82, []);

  // ── Build initial stack ──
  useEffect(() => {
    if (!isActive) return;
    gameEndedRef.current = false;
    setPhase("building");
    setStack([]);
    setTotalScore(0);
    setCombo(0);
    setBestCombo(0);
    setPerfectCount(0);
    setGoodCount(0);
    setTotalDrops(0);
    setDoublePizzaDrops(0);
    setFloatingScores([]);
    setShowResult(false);
    setResultStep(0);
    speedRef.current = INITIAL_SPEED;
    comboRef.current = 0;
    bestComboRef.current = 0;
    perfectCountRef.current = 0;
    doublePizzaDropsRef.current = 0;
    totalScoreRef.current = 0;

    const cx = getViewportCenter();
    const baseY = getGlobeTopY();
    const newStack: StackedBox[] = [];

    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < PRE_STACK_COUNT; i++) {
      timers.push(
        setTimeout(() => {
          const box: StackedBox = {
            id: ++boxId,
            x: cx - INITIAL_BOX_WIDTH / 2,
            width: INITIAL_BOX_WIDTH,
            y: baseY - (i + 1) * BOX_STACK_OFFSET,
            landing: true,
            clipLeft: 0,
            clipRight: 0,
          };
          newStack.push(box);
          setStack([...newStack]);

          setTimeout(() => {
            box.landing = false;
            setStack([...newStack]);
          }, PRE_STACK_ANIM);
        }, i * PRE_STACK_STAGGER),
      );
    }

    timers.push(
      setTimeout(() => {
        setPhase("playing");
        const topBox = newStack[newStack.length - 1];
        setMovingBox({
          x: 0,
          width: topBox.width,
          direction: 1,
          clipLeft: 0,
          clipRight: 0,
        });
      }, PRE_STACK_COUNT * PRE_STACK_STAGGER + PRE_STACK_ANIM + 200),
    );

    return () => timers.forEach(clearTimeout);
  }, [isActive, getViewportCenter, getGlobeTopY]);

  // ── Oscillation ──
  useEffect(() => {
    if (phase !== "playing" || !movingBox) return;

    const vw = window.innerWidth;
    const boxState = { ...movingBox };

    const tick = () => {
      boxState.x += speedRef.current * boxState.direction;
      if (boxState.x + boxState.width > vw) {
        boxState.x = vw - boxState.width;
        boxState.direction = -1;
      } else if (boxState.x < 0) {
        boxState.x = 0;
        boxState.direction = 1;
      }
      setMovingBox({ ...boxState });
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [phase, movingBox?.width]);

  // ── Drop handler ──
  const handleDrop = useCallback(() => {
    if (phase !== "playing" || !movingBox || gameEndedRef.current) return;

    const topBox = stack[stack.length - 1];
    if (!topBox) return;

    const movLeft = movingBox.x;
    const movRight = movingBox.x + movingBox.width;
    const stackLeft = topBox.x;
    const stackRight = topBox.x + topBox.width;

    const overlapLeft = Math.max(movLeft, stackLeft);
    const overlapRight = Math.min(movRight, stackRight);
    const overlapWidth = overlapRight - overlapLeft;

    if (overlapWidth <= 0) {
      gameEndedRef.current = true;
      setPhase("ended");
      setMovingBox(null);
      setTimeout(() => {
        if (endStackParty) endStackParty(totalScoreRef.current);
      }, 800);
      return;
    }

    // Calculate how much was trimmed from each side of the ORIGINAL full image
    const trimmedFromLeft = overlapLeft - movingBox.x;
    const trimmedFromRight = (movingBox.x + movingBox.width) - overlapRight;
    const newClipLeft = movingBox.clipLeft + trimmedFromLeft;
    const newClipRight = movingBox.clipRight + trimmedFromRight;

    const newY = topBox.y - BOX_STACK_OFFSET;
    const newBox: StackedBox = {
      id: ++boxId,
      x: overlapLeft,
      width: overlapWidth,
      y: newY,
      landing: true,
      clipLeft: newClipLeft,
      clipRight: newClipRight,
    };

    const overlapRatio = overlapWidth / movingBox.width;
    const isPerfect = overlapRatio >= PERFECT_THRESHOLD;
    const isGood = overlapRatio >= GOOD_THRESHOLD;

    let earnedPizzas = BASE_SCORE;
    let label = `+${BASE_SCORE}`;
    let scoreColor = "hsl(var(--foreground) / 0.7)";

    if (isPerfect) {
      earnedPizzas += PERFECT_BONUS;
      label = `+${BASE_SCORE + PERFECT_BONUS} PERFECT!`;
      scoreColor = "hsl(45, 90%, 48%)";
      perfectCountRef.current += 1;
      setPerfectCount(perfectCountRef.current);
    } else if (isGood) {
      earnedPizzas += GOOD_BONUS;
      label = `+${BASE_SCORE + GOOD_BONUS} GOOD`;
      scoreColor = "hsl(150, 60%, 42%)";
      setGoodCount((g) => g + 1);
    }

    if (isPerfect || isGood) {
      comboRef.current += 1;
    } else {
      comboRef.current = 0;
    }
    setCombo(comboRef.current);
    if (comboRef.current > bestComboRef.current) {
      bestComboRef.current = comboRef.current;
      setBestCombo(bestComboRef.current);
    }

    const multiplier = getComboMultiplier(comboRef.current);

    const isDoublePizza = doublePizzaDropsRef.current > 0;
    if (isDoublePizza) {
      doublePizzaDropsRef.current -= 1;
      setDoublePizzaDrops(doublePizzaDropsRef.current);
      earnedPizzas *= 2;
      label += " ×2🍕";
    }

    earnedPizzas = Math.round(earnedPizzas * multiplier);
    if (multiplier > 1) {
      label += ` (${multiplier}x)`;
    }

    totalScoreRef.current += earnedPizzas;
    setTotalScore(totalScoreRef.current);
    setTotalDrops((d) => d + 1);

    if (perfectCountRef.current > 0 && perfectCountRef.current % 10 === 0) {
      doublePizzaDropsRef.current = 3;
      setDoublePizzaDrops(3);
    }

    const fsId = ++scoreId;
    const fs: FloatingScore = {
      id: fsId,
      text: label,
      x: overlapLeft + overlapWidth / 2,
      y: newY,
      color: scoreColor,
    };
    setFloatingScores((prev) => [...prev, fs]);
    setTimeout(() => {
      setFloatingScores((prev) => prev.filter((s) => s.id !== fsId));
    }, 900);

    const newStack = [...stack, newBox];
    setStack(newStack);

    setTimeout(() => {
      newBox.landing = false;
      setStack([...newStack]);
    }, 80);

    speedRef.current += SPEED_INCREMENT;

    setMovingBox({
      x: movingBox.direction === 1 ? 0 : window.innerWidth - overlapWidth,
      width: overlapWidth,
      direction: movingBox.direction,
      clipLeft: newClipLeft,
      clipRight: newClipRight,
    });
  }, [phase, movingBox, stack, endStackParty]);

  // ── Click/tap ──
  useEffect(() => {
    if (phase !== "playing") return;
    const handler = (e: PointerEvent) => {
      e.preventDefault();
      handleDrop();
    };
    window.addEventListener("pointerdown", handler);
    return () => window.removeEventListener("pointerdown", handler);
  }, [phase, handleDrop]);

  // ── Result modal ──
  useEffect(() => {
    if (!isScore) {
      setShowResult(false);
      setResultStep(0);
      return;
    }
    const t1 = setTimeout(() => setShowResult(true), 400);
    const steps: ReturnType<typeof setTimeout>[] = [t1];
    for (let i = 0; i <= 4; i++) {
      steps.push(setTimeout(() => setResultStep(i), 800 + i * 350));
    }
    return () => steps.forEach(clearTimeout);
  }, [isScore]);

  // ── Viewport shift ──
  const baseY = getGlobeTopY();
  const visibleStackTop = stack.length > 0 ? Math.min(...stack.map((b) => b.y)) : baseY;
  const viewShift = Math.max(0, window.innerHeight * 0.15 - visibleStackTop);

  if (!isActive && !isScore) return null;

  // ── Result modifiers ──
  const modifiers: Modifier[] = [];
  if (bestCombo >= 3) {
    modifiers.push({ icon: "🔥", label: "Best Combo", value: bestCombo, color: "hsl(25, 90%, 50%)" });
  }
  if (perfectCount > 0) {
    modifiers.push({ icon: "🎯", label: "Perfects", value: perfectCount });
  }
  const accuracy = totalDrops > 0 ? Math.round(((perfectCount + goodCount) / totalDrops) * 100) : 0;
  if (totalDrops > 0) {
    modifiers.push({ icon: "📊", label: "Accuracy", value: accuracy });
  }

  // ── Render helper: isometric pizza box ──
  const renderBox = (
    x: number,
    width: number,
    clipLeft: number,
    clipRight: number,
    topPx: number,
    zIndex: number,
    isLanding?: boolean,
  ) => {
    // The full image is always INITIAL_BOX_WIDTH wide.
    // We position it so that the clipped left edge aligns with game x.
    // Container = width px wide, overflow hidden, bg-image offset by -clipLeft.
    return (
      <div
        className="absolute"
        style={{
          left: x,
          top: topPx,
          width,
          height: BOX_IMG_HEIGHT,
          zIndex,
          transform: isLanding ? "scaleY(0.95)" : "scaleY(1)",
          transition: "transform 80ms ease-out",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundImage: `url(${pizzaBoxImg})`,
            backgroundSize: `${INITIAL_BOX_WIDTH}px ${BOX_IMG_HEIGHT}px`,
            backgroundPosition: `-${clipLeft}px 0`,
            backgroundRepeat: "no-repeat",
            imageRendering: "auto",
          }}
        />
      </div>
    );
  };

  return (
    <>
      {/* Game overlay */}
      {isActive && (
        <div
          ref={containerRef}
          className="fixed inset-0 z-[65]"
          style={{ touchAction: "manipulation" }}
        >
          {/* HUD – score */}
          <div className="absolute top-4 left-4 z-[70] flex items-center gap-2">
            <div
              className="px-4 py-2 rounded-full text-sm font-bold tabular-nums"
              style={{
                background: "hsla(210, 30%, 98%, 0.85)",
                backdropFilter: "blur(16px)",
                boxShadow:
                  "0 2px 12px hsla(210, 40%, 20%, 0.1), inset 0 1px 0 hsla(0, 0%, 100%, 0.6)",
                border: "1px solid hsla(210, 30%, 80%, 0.2)",
                color: "hsl(var(--foreground))",
                fontFamily: "Inter, system-ui, sans-serif",
              }}
            >
              🍕 {totalScore.toLocaleString()}
            </div>
          </div>

          {/* HUD – combo */}
          {combo >= 3 && (
            <div className="absolute top-4 right-4 z-[70]">
              <div
                className="px-4 py-2 rounded-full text-sm font-bold tabular-nums"
                style={{
                  background: "hsla(25, 80%, 96%, 0.9)",
                  backdropFilter: "blur(16px)",
                  boxShadow: "0 2px 12px hsla(25, 60%, 40%, 0.12)",
                  border: "1px solid hsla(25, 60%, 70%, 0.3)",
                  color: "hsl(25, 70%, 40%)",
                  fontFamily: "Inter, system-ui, sans-serif",
                }}
              >
                🔥 {combo}x combo ({getComboMultiplier(combo)}×)
              </div>
            </div>
          )}

          {/* HUD – double pizza */}
          {doublePizzaDrops > 0 && (
            <div className="absolute top-14 right-4 z-[70]">
              <div
                className="px-3 py-1.5 rounded-full text-xs font-bold"
                style={{
                  background: "hsla(45, 90%, 55%, 0.9)",
                  color: "hsl(35, 80%, 20%)",
                  boxShadow: "0 2px 8px hsla(45, 80%, 40%, 0.2)",
                }}
              >
                ×2 🍕 {doublePizzaDrops} drops left
              </div>
            </div>
          )}

          {/* Stacked boxes — rendered bottom→top with ascending z-index */}
          {stack.map((box, i) =>
            <div key={box.id}>
              {renderBox(
                box.x,
                box.width,
                box.clipLeft,
                box.clipRight,
                box.y + viewShift,
                10 + i,
                box.landing,
              )}
            </div>
          )}

          {/* Moving box */}
          {movingBox && phase === "playing" && (
            renderBox(
              movingBox.x,
              movingBox.width,
              movingBox.clipLeft,
              movingBox.clipRight,
              (stack.length > 0
                ? stack[stack.length - 1].y - BOX_STACK_OFFSET
                : baseY - BOX_STACK_OFFSET) + viewShift,
              10 + stack.length + 1,
            )
          )}

          {/* Floating scores */}
          <AnimatePresence>
            {floatingScores.map((fs) => (
              <motion.div
                key={fs.id}
                className="fixed pointer-events-none z-[72] font-bold text-sm tabular-nums whitespace-nowrap"
                style={{
                  left: fs.x,
                  top: fs.y + viewShift,
                  color: fs.color,
                  fontFamily: "Inter, system-ui, sans-serif",
                  transform: "translateX(-50%)",
                  textShadow: "0 1px 3px hsla(0, 0%, 100%, 0.8)",
                }}
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -40 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                {fs.text}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Tap hint */}
          {phase === "playing" && totalDrops === 0 && (
            <motion.div
              className="absolute bottom-24 left-1/2 -translate-x-1/2 z-[70]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.5, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <div
                className="px-4 py-2 rounded-full text-xs font-medium tracking-wide uppercase"
                style={{
                  background: "hsla(210, 20%, 95%, 0.7)",
                  color: "hsl(var(--foreground) / 0.4)",
                  backdropFilter: "blur(8px)",
                }}
              >
                Tap to drop
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Result modal */}
      <AnimatePresence>
        {isScore && showResult && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0"
              style={{ background: "hsla(210, 30%, 12%, 0.3)", backdropFilter: "blur(6px)" }}
            />
            <div className="relative z-10">
              <BonusRewardCard
                title="Stack the Party"
                titleIcon="📦"
                primaryValue={totalScore}
                primaryLabel="pizzas"
                modifiers={modifiers}
                finalTotal={totalScore}
                revealStep={resultStep}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default StackTheParty;

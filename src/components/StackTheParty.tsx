import { useState, useCallback, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { BonusRewardCard, type Modifier } from "@/components/ui/bonus-reward-card";
import pizzaBoxImg from "@/assets/pizza-box.png";

// ── Box geometry ──
// box.png is 1670×1348, isometric 3/4 view. The visible front-edge strip
// occupies roughly the bottom 18 % of the image.
const INITIAL_BOX_WIDTH = 200; // game-coordinate px for a full-size box
const IMG_ASPECT = 1348 / 1670; // ≈ 0.807
const BOX_IMG_HEIGHT = Math.round(INITIAL_BOX_WIDTH * IMG_ASPECT); // ≈ 161
const BOX_EDGE_RATIO = 0.165; // front-edge height as fraction of image height
const BOX_STACK_OFFSET = Math.round(BOX_IMG_HEIGHT * BOX_EDGE_RATIO); // ≈ 27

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
  for (const t of COMBO_TIERS) if (combo >= t.min) return t.mult;
  return 1;
}

// ── Types ──
interface StackedBox {
  id: number;
  x: number;       // left edge of visible portion (game px)
  width: number;    // visible width (game px)
  y: number;        // top edge before viewShift
  landing: boolean;
  /** px clipped from left of original full-width image */
  clipLeft: number;
  /** px clipped from right of original full-width image */
  clipRight: number;
}

interface FloatingScore {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
}

interface FallingDebris {
  id: number;
  x: number;          // left edge of the debris image
  clipLeft: number;    // clip from left of full image
  clipRight: number;   // clip from right of full image
  y: number;
  side: "left" | "right";
}

interface MovingBox {
  x: number;
  width: number;
  direction: 1 | -1;
  clipLeft: number;
  clipRight: number;
}

let _boxId = 0;
let _scoreId = 0;
let _debrisId = 0;

// ── Landing + debris keyframes (injected once) ──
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
    @keyframes debris-fall-left {
      0%   { transform: translate(0, 0) rotate(0deg); opacity: 1; }
      100% { transform: translate(-30px, 220px) rotate(-18deg); opacity: 0; }
    }
    @keyframes debris-fall-right {
      0%   { transform: translate(0, 0) rotate(0deg); opacity: 1; }
      100% { transform: translate(30px, 220px) rotate(18deg); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

const StackTheParty = () => {
  const { blastState, endStackParty } = usePizzaCounter();
  const isActive = blastState === "stack_active";
  const isScore = blastState === "stack_score";

  const [phase, setPhase] = useState<"building" | "playing" | "ended">("building");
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
  const [fallingDebris, setFallingDebris] = useState<FallingDebris[]>([]);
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
    setTotalScore(0); setCombo(0); setBestCombo(0);
    setPerfectCount(0); setGoodCount(0); setTotalDrops(0);
    setDoublePizzaDrops(0); setFloatingScores([]); setFallingDebris([]); setShowResult(false); setResultStep(0);
    speedRef.current = INITIAL_SPEED;
    comboRef.current = 0; bestComboRef.current = 0;
    perfectCountRef.current = 0; doublePizzaDropsRef.current = 0; totalScoreRef.current = 0;

    const cx = getViewportCenter();
    const baseY = getGlobeTopY();
    const built: StackedBox[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 0; i < PRE_STACK_COUNT; i++) {
      timers.push(setTimeout(() => {
        const box: StackedBox = {
          id: ++_boxId, x: cx - INITIAL_BOX_WIDTH / 2, width: INITIAL_BOX_WIDTH,
          y: baseY - (i + 1) * BOX_STACK_OFFSET,
          landing: true, clipLeft: 0, clipRight: 0,
        };
        built.push(box);
        setStack([...built]);
        setTimeout(() => { box.landing = false; setStack([...built]); }, PRE_STACK_ANIM);
      }, i * PRE_STACK_STAGGER));
    }

    timers.push(setTimeout(() => {
      setPhase("playing");
      setMovingBox({ x: 0, width: INITIAL_BOX_WIDTH, direction: 1, clipLeft: 0, clipRight: 0 });
    }, PRE_STACK_COUNT * PRE_STACK_STAGGER + PRE_STACK_ANIM + 200));

    return () => timers.forEach(clearTimeout);
  }, [isActive, getViewportCenter, getGlobeTopY]);

  // ── Oscillation ──
  useEffect(() => {
    if (phase !== "playing" || !movingBox) return;
    const vw = window.innerWidth;
    const s = { ...movingBox };
    const tick = () => {
      s.x += speedRef.current * s.direction;
      if (s.x + s.width > vw) { s.x = vw - s.width; s.direction = -1; }
      else if (s.x < 0) { s.x = 0; s.direction = 1; }
      setMovingBox({ ...s });
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [phase, movingBox?.width]);

  // ── Drop ──
  const handleDrop = useCallback(() => {
    if (phase !== "playing" || !movingBox || gameEndedRef.current) return;
    const top = stack[stack.length - 1];
    if (!top) return;

    const oL = Math.max(movingBox.x, top.x);
    const oR = Math.min(movingBox.x + movingBox.width, top.x + top.width);
    const oW = oR - oL;

    if (oW <= 0) {
      gameEndedRef.current = true;
      setPhase("ended"); setMovingBox(null);
      setTimeout(() => { if (endStackParty) endStackParty(totalScoreRef.current); }, 800);
      return;
    }

    const trimL = oL - movingBox.x;
    const trimR = (movingBox.x + movingBox.width) - oR;
    const newClipL = movingBox.clipLeft + trimL;
    const newClipR = movingBox.clipRight + trimR;

    const newBox: StackedBox = {
      id: ++_boxId, x: oL, width: oW,
      y: top.y - BOX_STACK_OFFSET,
      landing: true, clipLeft: newClipL, clipRight: newClipR,
    };

    const ratio = oW / movingBox.width;
    const isPerfect = ratio >= PERFECT_THRESHOLD;
    const isGood = ratio >= GOOD_THRESHOLD;

    let earned = BASE_SCORE;
    let label = `+${BASE_SCORE}`;
    let color = "hsl(var(--foreground) / 0.7)";
    if (isPerfect) {
      earned += PERFECT_BONUS; label = `+${BASE_SCORE + PERFECT_BONUS} PERFECT!`;
      color = "hsl(45, 90%, 48%)"; perfectCountRef.current += 1; setPerfectCount(perfectCountRef.current);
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
    setFloatingScores(p => [...p, { id: fid, text: label, x: oL + oW / 2, y: newBox.y, color }]);
    setTimeout(() => setFloatingScores(p => p.filter(s => s.id !== fid)), 900);

    // ── Spawn falling debris for trimmed overhang ──
    const debrisY = newBox.y;
    const newDebris: FallingDebris[] = [];
    if (trimL > 2) {
      // Left overhang: show the slice that was trimmed from the left
      newDebris.push({
        id: ++_debrisId, x: movingBox.x - movingBox.clipLeft,
        clipLeft: movingBox.clipLeft, clipRight: movingBox.clipRight + (movingBox.width - trimL),
        y: debrisY, side: "left",
      });
    }
    if (trimR > 2) {
      // Right overhang: show the slice trimmed from the right
      newDebris.push({
        id: ++_debrisId, x: movingBox.x - movingBox.clipLeft,
        clipLeft: movingBox.clipLeft + (movingBox.width - trimR), clipRight: movingBox.clipRight,
        y: debrisY, side: "right",
      });
    }
    if (newDebris.length > 0) {
      setFallingDebris(p => [...p, ...newDebris]);
      const ids = newDebris.map(d => d.id);
      setTimeout(() => setFallingDebris(p => p.filter(d => !ids.includes(d.id))), 700);
    }

    const ns = [...stack, newBox];
    setStack(ns);
    setTimeout(() => { newBox.landing = false; setStack([...ns]); }, 260);

    speedRef.current += SPEED_INCREMENT;
    setMovingBox({
      x: movingBox.direction === 1 ? 0 : window.innerWidth - oW,
      width: oW, direction: movingBox.direction,
      clipLeft: newClipL, clipRight: newClipR,
    });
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
  const visTop = stack.length > 0 ? Math.min(...stack.map(b => b.y)) : baseY;
  const viewShift = Math.max(0, window.innerHeight * 0.15 - visTop);

  if (!isActive && !isScore) return null;

  const modifiers: Modifier[] = [];
  if (bestCombo >= 3) modifiers.push({ icon: "🔥", label: "Best Combo", value: bestCombo, color: "hsl(25, 90%, 50%)" });
  if (perfectCount > 0) modifiers.push({ icon: "🎯", label: "Perfects", value: perfectCount });
  const acc = totalDrops > 0 ? Math.round(((perfectCount + goodCount) / totalDrops) * 100) : 0;
  if (totalDrops > 0) modifiers.push({ icon: "📊", label: "Accuracy", value: acc });

  // ── Isometric box renderer ──
  // Renders the full pizza-box.png image at INITIAL_BOX_WIDTH × BOX_IMG_HEIGHT,
  // then uses clip-path: inset() to reveal only the un-trimmed portion.
  // The <img> preserves the full isometric perspective — no flat rectangles.
  const renderIsometricBox = (
    gameX: number, _gameWidth: number,
    clipL: number, clipR: number,
    topY: number, zIdx: number, isLanding: boolean,
  ) => {
    // Clip percentages relative to full image
    const clipLPct = (clipL / INITIAL_BOX_WIDTH) * 100;
    const clipRPct = (clipR / INITIAL_BOX_WIDTH) * 100;

    // The full image is positioned so the visible (unclipped) left edge = gameX
    const imgLeft = gameX - clipL;

    return (
      <div
        className="absolute pointer-events-none"
        style={{
          left: imgLeft,
          top: topY,
          width: INITIAL_BOX_WIDTH,
          height: BOX_IMG_HEIGHT,
          zIndex: zIdx,
          clipPath: `inset(0 ${clipRPct}% 0 ${clipLPct}%)`,
          animation: isLanding ? "box-land 260ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards" : undefined,
          filter: `drop-shadow(0 3px 2px hsla(25, 40%, 20%, 0.18))`,
        }}
      >
        <img
          src={pizzaBoxImg}
          alt=""
          draggable={false}
          style={{
            width: INITIAL_BOX_WIDTH,
            height: BOX_IMG_HEIGHT,
            display: "block",
            imageRendering: "auto",
          }}
        />
      </div>
    );
  };

  return (
    <>
      {isActive && (
        <div ref={containerRef} className="fixed inset-0 z-[65]" style={{ touchAction: "manipulation" }}>

          {/* HUD — score */}
          <div className="absolute top-4 left-4 z-[70] flex items-center gap-2">
            <div className="px-4 py-2 rounded-full text-sm font-bold tabular-nums"
              style={{
                background: "hsla(210, 30%, 98%, 0.85)", backdropFilter: "blur(16px)",
                boxShadow: "0 2px 12px hsla(210, 40%, 20%, 0.1), inset 0 1px 0 hsla(0, 0%, 100%, 0.6)",
                border: "1px solid hsla(210, 30%, 80%, 0.2)",
                color: "hsl(var(--foreground))", fontFamily: "Inter, system-ui, sans-serif",
              }}>
              🍕 {totalScore.toLocaleString()}
            </div>
          </div>

          {/* HUD — combo */}
          {combo >= 3 && (
            <div className="absolute top-4 right-4 z-[70]">
              <div className="px-4 py-2 rounded-full text-sm font-bold tabular-nums"
                style={{
                  background: "hsla(25, 80%, 96%, 0.9)", backdropFilter: "blur(16px)",
                  boxShadow: "0 2px 12px hsla(25, 60%, 40%, 0.12)",
                  border: "1px solid hsla(25, 60%, 70%, 0.3)",
                  color: "hsl(25, 70%, 40%)", fontFamily: "Inter, system-ui, sans-serif",
                }}>
                🔥 {combo}x combo ({getComboMultiplier(combo)}×)
              </div>
            </div>
          )}

          {/* HUD — double pizza */}
          {doublePizzaDrops > 0 && (
            <div className="absolute top-14 right-4 z-[70]">
              <div className="px-3 py-1.5 rounded-full text-xs font-bold"
                style={{
                  background: "hsla(45, 90%, 55%, 0.9)",
                  color: "hsl(35, 80%, 20%)",
                  boxShadow: "0 2px 8px hsla(45, 80%, 40%, 0.2)",
                }}>
                ×2 🍕 {doublePizzaDrops} drops left
              </div>
            </div>
          )}

          {/* Stacked boxes — bottom→top z-order */}
          {stack.map((box, i) => (
            <div key={box.id}>
              {renderIsometricBox(box.x, box.width, box.clipLeft, box.clipRight, box.y + viewShift, 10 + i, box.landing)}
            </div>
          ))}

          {/* Falling debris — trimmed overhang pieces */}
          {fallingDebris.map(d => {
            const clipLPct = (d.clipLeft / INITIAL_BOX_WIDTH) * 100;
            const clipRPct = (d.clipRight / INITIAL_BOX_WIDTH) * 100;
            return (
              <div key={`debris-${d.id}`}
                className="absolute pointer-events-none"
                style={{
                  left: d.x,
                  top: d.y + viewShift,
                  width: INITIAL_BOX_WIDTH,
                  height: BOX_IMG_HEIGHT,
                  zIndex: 9,
                  clipPath: `inset(0 ${clipRPct}% 0 ${clipLPct}%)`,
                  animation: `debris-fall-${d.side} 600ms cubic-bezier(0.4, 0, 1, 1) forwards`,
                  filter: `drop-shadow(0 3px 2px hsla(25, 40%, 20%, 0.12))`,
                }}>
                <img src={pizzaBoxImg} alt="" draggable={false}
                  style={{ width: INITIAL_BOX_WIDTH, height: BOX_IMG_HEIGHT, display: "block" }} />
              </div>
            );
          })}

          {/* Moving box */}
          {movingBox && phase === "playing" && renderIsometricBox(
            movingBox.x, movingBox.width, movingBox.clipLeft, movingBox.clipRight,
            (stack.length > 0 ? stack[stack.length - 1].y - BOX_STACK_OFFSET : baseY - BOX_STACK_OFFSET) + viewShift,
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

          {/* Tap hint */}
          {phase === "playing" && totalDrops === 0 && (
            <motion.div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-[70]"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 0.5, y: 0 }} exit={{ opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}>
              <div className="px-4 py-2 rounded-full text-xs font-medium tracking-wide uppercase"
                style={{ background: "hsla(210, 20%, 95%, 0.7)", color: "hsl(var(--foreground) / 0.4)", backdropFilter: "blur(8px)" }}>
                Tap to drop
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Result modal */}
      <AnimatePresence>
        {isScore && showResult && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0" style={{ background: "hsla(210, 30%, 12%, 0.3)", backdropFilter: "blur(6px)" }} />
            <div className="relative z-10">
              <BonusRewardCard title="Stack the Party" titleIcon="📦"
                primaryValue={totalScore} primaryLabel="pizzas"
                modifiers={modifiers} finalTotal={totalScore} revealStep={resultStep} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default StackTheParty;

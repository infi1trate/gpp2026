import pizzabox from "@/assets/pizzabox.png";
import { useState, useCallback, useRef, useMemo, useEffect } from "react";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { addCityPizzas } from "@/lib/cityPizzas";
import { playSound } from "@/lib/audioPreloader";
import { useDeviceTier, usePrefersReducedMotion } from "@/hooks/use-performance";
import SpeechBubble, { getRandomCopy } from "./SpeechBubble";
import { PIZZA_BOX_SCORE, STREAK_BONUSES } from "@/lib/gameConstants";
import { useSearchActive } from "@/lib/searchActivity";
import { trackParachuteTap } from "@/lib/analytics";

// ── Click combo multiplier tiers ──
function getClickMultiplier(combo: number): { mult: number; label: string } {
  if (combo >= 7) return { mult: 3, label: "x3!" };
  if (combo >= 5) return { mult: 2, label: "x2!" };
  if (combo >= 3) return { mult: 1.5, label: "x1.5!" };
  return { mult: 1, label: "" };
}

/** Returns the streak bonus newly earned when crossing a threshold this hit */
function getStreakBonus(prevCombo: number, newCombo: number): { bonus: number; label: string } | null {
  for (const tier of STREAK_BONUSES) {
    if (prevCombo < tier.hits && newCombo >= tier.hits) {
      return { bonus: tier.bonus, label: `${tier.hits} STREAK +${tier.bonus}` };
    }
  }
  return null;
}

interface FloatingMult {
  id: number;
  x: number;
  y: number;
  label: string;
}
let _floatId = 0;

interface FallingBox {
  left: string;
  size: string;
  mobileSize: string;
  delay: string;
  duration: string;
  mirrored: boolean;
  swayDuration: string;
  startAngle: number;
  hideOnMobile?: boolean;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  type: "slice" | "confetti";
  emoji?: string;
  color?: string;
  rotation: number;
  dx: number;
  dy: number;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  particles: BurstParticle[];
}

// Density tuned down: 5 boxes on desktop, 1 on mobile (was 8 / 2).
const boxes: FallingBox[] = [
  { left: "1%",  size: "110px", mobileSize: "42px", delay: "0s",   duration: "20s", mirrored: true,  swayDuration: "2.5s", startAngle: -12 },
  { left: "7%",  size: "55px",  mobileSize: "38px", delay: "-4s",  duration: "22s", mirrored: false, swayDuration: "3.8s", startAngle: 8,   hideOnMobile: true },
  { left: "93%", size: "95px",  mobileSize: "36px", delay: "-14s", duration: "21s", mirrored: true,  swayDuration: "3.0s", startAngle: -18, hideOnMobile: true },
  { left: "90%", size: "48px",  mobileSize: "48px", delay: "-2s",  duration: "23s", mirrored: false, swayDuration: "3.5s", startAngle: 10,  hideOnMobile: true },
  { left: "94%", size: "120px", mobileSize: "38px", delay: "-8s",  duration: "24s", mirrored: true,  swayDuration: "2.8s", startAngle: -8,  hideOnMobile: true },
];

const SLICES = ["🍕"];
const CONFETTI_COLORS = [
  "hsl(5, 85%, 50%)",
  "hsl(45, 95%, 55%)",
  "hsl(25, 90%, 55%)",
  "hsl(200, 80%, 55%)",
  "hsl(340, 75%, 55%)",
];

const MAX_ACTIVE_BURSTS = 3;
let particleIdCounter = 0;

function createBurst(x: number, y: number, tier: string): Burst {
  const particles: BurstParticle[] = [];
  const sliceCount = tier === "low" ? 4 : tier === "mid" ? 6 : 8;
  const confettiCount = tier === "low" ? 6 : tier === "mid" ? 10 : 16;

  for (let i = 0; i < sliceCount; i++) {
    const angle = (i / sliceCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    particles.push({
      id: ++particleIdCounter, x: 0, y: 0, type: "slice", emoji: SLICES[0],
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (60 + Math.random() * 100),
      dy: Math.sin(angle) * (60 + Math.random() * 80) - 40,
    });
  }
  for (let i = 0; i < confettiCount; i++) {
    const angle = (i / confettiCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
    particles.push({
      id: ++particleIdCounter, x: 0, y: 0, type: "confetti",
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (80 + Math.random() * 140),
      dy: Math.sin(angle) * (80 + Math.random() * 100) - 50,
    });
  }
  return { id: ++particleIdCounter, x, y, particles };
}

/** Determine bubble frequency based on progress */
function getBubbleChance(progress: number): number {
  if (progress >= 0.9) return 0.33;
  if (progress >= 0.5) return 0.2;
  return 0.1;
}

const FallingPizzaBoxes = () => {
  const [hiddenBoxes, setHiddenBoxes] = useState<Set<number>>(new Set());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [floatingMults, setFloatingMults] = useState<FloatingMult[]>([]);
  const burstCount = useRef(0);
  const clickComboRef = useRef(0);
  const lastClickTimeRef = useRef(0);
  const comboDecayRef = useRef<ReturnType<typeof setTimeout>>();
  const { increment, selectedCitySlug, state, milestoneProgress, blastState, lifetimePizzas } = usePizzaCounter();
  const blastActive = state.phase === "blast-announce" || state.phase === "blast-active";
  const bonusActive = blastState !== "hero_default";
  const tier = useDeviceTier();
  const reduced = usePrefersReducedMotion();
  const searchActive = useSearchActive();

  // Pause CSS animations when the tab is hidden. iOS Safari keeps animation
  // compositor layers active while backgrounded, draining battery on long
  // sessions; pausing also avoids waking the page when the user returns.
  const [docVisible, setDocVisible] = useState(typeof document === "undefined" ? true : !document.hidden);
  useEffect(() => {
    const onVis = () => setDocVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  const animPlayState = docVisible ? "running" : "paused";

  // Generate speech bubble assignments (stable per render cycle, refreshed on progress changes)
  const bubbleAssignments = useMemo(() => {
    const chance = getBubbleChance(milestoneProgress);
    const assignments: Record<number, string> = {};
    let count = 0;
    for (let i = 0; i < boxes.length; i++) {
      if (count >= 3) break;
      if (Math.random() < chance) {
        assignments[i] = getRandomCopy();
        count++;
      }
    }
    return assignments;
    // Re-roll bubbles periodically based on milestone progress bracket
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Math.floor(milestoneProgress * 10)]);

  const handleClick = useCallback((e: React.MouseEvent, index: number) => {
    if (burstCount.current >= MAX_ACTIVE_BURSTS) return;
    if (hiddenBoxes.has(index)) return;
    if (blastActive) return;

    // ── Click combo tracking ──
    const now = Date.now();
    const prevCombo = clickComboRef.current;
    if (now - lastClickTimeRef.current < 1500) {
      clickComboRef.current += 1;
    } else {
      clickComboRef.current = 1;
    }
    lastClickTimeRef.current = now;
    const newCombo = clickComboRef.current;

    // Clear previous decay timer and set new one
    if (comboDecayRef.current) clearTimeout(comboDecayRef.current);
    comboDecayRef.current = setTimeout(() => { clickComboRef.current = 0; }, 2000);

    const { mult, label } = getClickMultiplier(newCombo);

    // Pizza box base score (same for all boxes; bubble boxes already feel rewarding)
    const baseAmount = PIZZA_BOX_SCORE;
    const amount = Math.round(baseAmount * mult);

    // Streak hit bonus (5/10/20/50)
    const streakBonus = getStreakBonus(prevCombo, newCombo);
    const totalAmount = amount + (streakBonus?.bonus ?? 0);

    increment(totalAmount);
    if (selectedCitySlug) addCityPizzas(selectedCitySlug, totalAmount);

    trackParachuteTap({
      base_score: baseAmount,
      combo: newCombo,
      multiplier: mult,
      streak_bonus: streakBonus?.bonus ?? 0,
      streak_threshold: streakBonus ? Number(streakBonus.label.split(" ")[0]) : null,
      total_awarded: totalAmount,
      city_slug: selectedCitySlug,
      lifetime_pizzas: lifetimePizzas,
      phase: state.phase,
    });

    playSound("/sounds/pizza-explosion.mp3", { volume: 0.25 });

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Show floating multiplier label
    if (label) {
      const fid = ++_floatId;
      setFloatingMults(prev => [...prev, { id: fid, x: cx, y: cy - 20, label }]);
      setTimeout(() => setFloatingMults(prev => prev.filter(f => f.id !== fid)), 900);
    }
    if (streakBonus) {
      const fid = ++_floatId;
      setFloatingMults(prev => [...prev, { id: fid, x: cx, y: cy - 48, label: streakBonus.label }]);
      setTimeout(() => setFloatingMults(prev => prev.filter(f => f.id !== fid)), 1200);
    }

    if (!reduced) {
      const burst = createBurst(cx, cy, tier);
      burstCount.current++;
      setBursts(prev => [...prev, burst]);
      setTimeout(() => {
        setBursts(prev => prev.filter(b => b.id !== burst.id));
        burstCount.current--;
      }, 2000);
    }

    setHiddenBoxes(prev => new Set(prev).add(index));
    setTimeout(() => {
      setHiddenBoxes(prev => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
    }, 4000);
  }, [hiddenBoxes, blastActive, increment, selectedCitySlug, tier, reduced, bubbleAssignments]);

  if (bonusActive) return null;

  return (
    <>
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden z-[45]"
        aria-hidden="true"
        style={{
          opacity: searchActive ? 0 : 1,
          transition: "opacity 0.4s ease-out",
        }}
      >
        {boxes.map((box, i) => (
          <div
            key={i}
            className={`absolute will-change-transform ${reduced ? "" : "animate-pizzabox-fall"} ${box.hideOnMobile ? 'hidden sm:block' : ''}`}
            style={{
              left: box.left,
              animationDelay: box.delay,
              animationDuration: box.duration,
              // Pause boxes while user is searching to avoid wasted compositor work
              animationPlayState: searchActive ? "paused" : animPlayState,
              opacity: hiddenBoxes.has(i) ? 0 : 1,
              transition: "opacity 0.15s ease-out",
              pointerEvents: searchActive ? "none" : "auto",
              cursor: "pointer",
              padding: "24px",
              margin: "-24px",
            }}
            onClick={(e) => handleClick(e, i)}
          >
            {/* Speech bubble */}
            {!hiddenBoxes.has(i) && i in bubbleAssignments && state.phase === "active" && (
              <SpeechBubble text={bubbleAssignments[i]} />
            )}
            <div className="relative">
              <img
                src={pizzabox}
                alt=""
                aria-hidden
                decoding="async"
                className={`${reduced ? "" : "animate-pizzabox-sway"} transition-transform duration-200 hover:scale-110`}
                style={{
                  width: `min(${box.size}, 12vw)`,
                  transform: `${box.mirrored ? "scaleX(-1)" : ""} rotate(${box.startAngle}deg)`,
                  animationDuration: box.swayDuration,
                  animationPlayState: animPlayState,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Floating multiplier indicators */}
      {floatingMults.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-[61]" aria-hidden="true">
          {floatingMults.map(f => (
            <span
              key={f.id}
              className="absolute font-bold text-lg tabular-nums"
              style={{
                left: f.x,
                top: f.y,
                transform: "translate(-50%, -50%)",
                color: "hsl(var(--primary))",
                textShadow: "0 1px 4px hsla(0,0%,0%,0.2)",
                animation: "float-up-fade 0.9s ease-out forwards",
                fontFamily: "Inter, system-ui, sans-serif",
              }}
            >
              {f.label}
            </span>
          ))}
        </div>
      )}

      {bursts.length > 0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[60]" aria-hidden="true">
          {bursts.map(burst => (
            <div key={burst.id} style={{ position: "absolute", left: burst.x, top: burst.y }}>
              {burst.particles.map(p => (
                <span
                  key={p.id}
                  className="absolute will-change-transform"
                  style={{
                    animation: p.type === "slice"
                      ? "pizza-burst-slice 1.4s cubic-bezier(0.22, 0.61, 0.36, 1) forwards"
                      : "pizza-burst-confetti 1.2s cubic-bezier(0.22, 0.61, 0.36, 1) forwards",
                    ["--dx" as string]: `${p.dx}px`,
                    ["--dy" as string]: `${p.dy}px`,
                    ["--rot" as string]: `${p.rotation}deg`,
                    fontSize: p.type === "slice" ? "28px" : "0",
                    left: "-10px",
                    top: "-10px",
                  }}
                >
                  {p.type === "slice" ? p.emoji : (
                    <span style={{
                      display: "block", width: "6px", height: "6px",
                      borderRadius: "1px", backgroundColor: p.color,
                      transform: `rotate(${p.rotation}deg)`,
                    }} />
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default FallingPizzaBoxes;

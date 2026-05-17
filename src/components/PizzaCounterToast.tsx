import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useModalSlot } from "@/contexts/ModalOrchestratorContext";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useMemo } from "react";
import { StatBlock } from "@/components/ui/stat-block";

interface CelebrationParticle {
  id: number;
  emoji: string;
  dx: number;
  dy: number;
  rot: number;
}

let pId = 0;

function createCelebration(): CelebrationParticle[] {
  const emojis = ["🍕", "🎉", "🎊", "✨", "🔥", "🍕", "🍕", "🎉"];
  const particles: CelebrationParticle[] = [];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    particles.push({
      id: ++pId,
      emoji: emojis[i % emojis.length],
      dx: Math.cos(angle) * (40 + Math.random() * 80),
      dy: Math.sin(angle) * (40 + Math.random() * 60) - 30,
      rot: Math.random() * 360,
    });
  }
  return particles;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toLocaleString();
}

function getLiveStreakTitle(pizzas: number): string {
  if (pizzas >= 500) return "Global Pizza Party Mode 🌍";
  if (pizzas >= 200) return "Pizza Distributor 🚀";
  if (pizzas >= 100) return "Feeding the City 🏙️";
  if (pizzas >= 40) return "Running the Route 🍕";
  if (pizzas >= 16) return "Feeding the Block 🔥";
  if (pizzas >= 8) return "Warming Up the Oven 🫕";
  return "";
}

function getHeatColor(progress: number): string {
  if (progress >= 0.9) return "hsl(0, 90%, 48%)";
  if (progress >= 0.7) return "hsl(5, 85%, 50%)";
  if (progress >= 0.4) return "hsl(25, 90%, 50%)";
  return "hsl(45, 95%, 57%)";
}

function getHeatGlow(progress: number): string {
  if (progress >= 0.9) return "0 0 12px hsla(0, 90%, 50%, 0.7), 0 0 4px hsla(0, 90%, 50%, 0.4)";
  if (progress >= 0.7) return "0 0 8px hsla(5, 85%, 50%, 0.5)";
  return "none";
}

/* ── Shared card style — layered reward panel ── */
const CARD_STYLE = {
  borderRadius: "var(--radius-modal)",
  background: "hsla(var(--glass-bg))",
  backdropFilter: "blur(28px)",
  WebkitBackdropFilter: "blur(28px)",
  border: "1px solid hsla(var(--glass-border))",
  boxShadow: "var(--glass-shadow)",
  padding: "5px",
} as const;

const INNER_STYLE = {
  borderRadius: "var(--radius-modal-inner)",
  background: "hsla(0, 0%, 100%, 0.5)",
  border: "1px solid hsla(0, 0%, 100%, 0.6)",
} as const;

const CARD_ANIM = {
  initial: { y: 24, opacity: 0, scale: 0.94 },
  animate: { y: 0, opacity: 1, scale: 1 },
  exit: { y: 14, opacity: 0, scale: 0.96 },
  transition: { type: "spring" as const, stiffness: 340, damping: 22, mass: 0.8 },
};

const WARMUP_CONFIG = {
  1: { label: "🔥 Heating up", color: "hsl(35, 95%, 55%)", glow: "0 0 14px hsla(35, 95%, 55%, 0.55)", pulse: 1.6 },
  2: { label: "🔥🔥 Almost there", color: "hsl(15, 90%, 52%)", glow: "0 0 18px hsla(15, 90%, 52%, 0.7)", pulse: 1.0 },
  3: { label: "🎬 FINALE INCOMING", color: "hsl(0, 90%, 50%)", glow: "0 0 24px hsla(0, 90%, 50%, 0.85), 0 0 8px hsla(45, 95%, 60%, 0.7)", pulse: 0.65 },
} as const;

const FINALE_TARGET = 50_000;
const FINALE_PROGRESS_BASE = 30_000;

const PizzaCounterToast = () => {
  const { state, streakSummary, milestoneInfo, totalPizzas, finalePhase, finaleWarmupTier } = usePizzaCounter();
  const [displayCount, setDisplayCount] = useState(0);
  const [particles, setParticles] = useState<CelebrationParticle[]>([]);
  const prevCount = useRef(0);

  const isCountingPhase = state.phase === "active" || state.phase === "celebrating" || state.phase === "summary";
  const wantsToShow = finalePhase === "idle" && isCountingPhase && state.phase !== "share" && state.phase !== "blast-announce" && state.phase !== "blast-active" && state.phase !== "blast-summary";
  const isVisible = useModalSlot("streak-counter", 2, wantsToShow);
  const isCelebrating = state.phase === "celebrating";
  const isSummary = state.phase === "summary";

  const liveTitle = useMemo(() => getLiveStreakTitle(state.count), [state.count]);

  const isBonusPhase = state.phase === "blast-announce" || state.phase === "blast-active" || state.phase === "blast-summary";
  const showHeatBar = milestoneInfo.nextMilestone !== null && state.phase === "active" && !isBonusPhase;
  const warmup = finaleWarmupTier > 0 ? WARMUP_CONFIG[finaleWarmupTier] : null;
  const finaleProgress = Math.min(1, Math.max(0, (totalPizzas - FINALE_PROGRESS_BASE) / (FINALE_TARGET - FINALE_PROGRESS_BASE)));
  const showFinaleBar = finaleWarmupTier >= 2 && !isBonusPhase;

  // Animate count up
  useEffect(() => {
    if (state.count > prevCount.current && state.count > 0) {
      const target = state.count;
      const start = displayCount;
      const diff = target - start;
      if (diff <= 0) return;

      let frame = 0;
      const totalFrames = Math.min(diff * 3, 12);
      const step = () => {
        frame++;
        const progress = Math.min(frame / totalFrames, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayCount(Math.round(start + diff * eased));
        if (frame < totalFrames) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    prevCount.current = state.count;
  }, [state.count]);

  // Reset display count when idle
  useEffect(() => {
    if (state.phase === "idle") {
      setDisplayCount(0);
      setParticles([]);
    }
  }, [state.phase]);

  // Celebration particles
  useEffect(() => {
    if (isCelebrating) {
      setParticles(createCelebration());
    }
  }, [isCelebrating]);

  const { progress, label, almostReady } = milestoneInfo;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed z-[100] flex items-center justify-center"
          style={{ bottom: "2rem", left: "50%", x: "-50%" }}
          {...CARD_ANIM}
        >
          {/* Celebration particles */}
          <AnimatePresence>
            {particles.map((p) => (
              <motion.span
                key={p.id}
                className="absolute pointer-events-none text-lg"
                initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                animate={{
                  x: p.dx,
                  y: p.dy - 40,
                  opacity: 0,
                  scale: 0.4,
                  rotate: p.rot,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              >
                {p.emoji}
              </motion.span>
            ))}
          </AnimatePresence>

          {/* Toast body — outer shell */}
          <motion.div
            className="relative overflow-hidden"
            style={{
              ...CARD_STYLE,
              ...(warmup ? { boxShadow: `${(CARD_STYLE as { boxShadow?: string }).boxShadow ?? ""}, ${warmup.glow}` } : null),
            }}
            animate={
              isCelebrating
                ? { scale: [1, 1.06, 1.02, 1.04, 1], rotate: [0, -1.5, 1.5, -0.5, 0] }
                : warmup
                  ? { scale: [1, 1.02, 1], rotate: 0 }
                  : { scale: 1, rotate: 0 }
            }
            transition={
              isCelebrating
                ? { duration: 0.5, ease: "easeInOut" }
                : warmup
                  ? { duration: warmup.pulse, repeat: Infinity, ease: "easeInOut" }
                  : { type: "spring", stiffness: 300, damping: 20 }
            }
            layout
          >
            {/* Inner panel */}
            <div className="flex flex-col overflow-hidden" style={INNER_STYLE}>
            {/* Main content row */}
            <div className="flex items-center gap-3 px-5 py-3.5">
              <AnimatePresence mode="wait">
                {isSummary && streakSummary ? (
                  <motion.div
                    key="summary"
                    className="relative flex flex-col items-center gap-2 py-1 w-full"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26 }}
                  >
                    {/* Soft glow behind number */}
                    <div
                      className="absolute pointer-events-none"
                      style={{
                        width: 100, height: 50,
                        top: "4px", left: "50%",
                        transform: "translateX(-50%)",
                        background: "radial-gradient(ellipse at center, hsla(45, 95%, 60%, 0.2) 0%, transparent 70%)",
                        filter: "blur(10px)",
                      }}
                    />
                    <span className="font-data-xl text-[2.75rem] relative" style={{ color: "hsl(var(--foreground))" }}>
                      +{streakSummary.pizzas.toLocaleString()}
                    </span>
                    <span className="font-data text-[10px] tracking-wider uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                      pizzas dropped
                    </span>
                    <div className="flex items-stretch gap-2 mt-1">
                      <StatBlock icon="🌍" value={formatNumber(streakSummary.globalTotal)} label="worldwide" />
                      <StatBlock icon="⚡" value={streakSummary.title.split(" ")[0]} label="streak" />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="counting"
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26 }}
                  >
                    <motion.span
                      className="text-2xl"
                      animate={
                        isCelebrating
                          ? { rotate: [0, -15, 15, -10, 10, 0], scale: [1, 1.3, 1] }
                          : {}
                      }
                      transition={{ duration: 0.5 }}
                    >
                      🍕
                    </motion.span>

                    <div className="flex flex-col items-start leading-tight">
                      <span className="font-data-xl text-2xl" style={{ color: "hsl(var(--foreground))" }}>
                        <motion.span
                          key={displayCount}
                          initial={{ y: -8, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        >
                          {displayCount}
                        </motion.span>
                      </span>
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={liveTitle || "base"}
                          className="text-[10px] font-display whitespace-nowrap"
                          style={{ color: "hsl(var(--muted-foreground))" }}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.22 }}
                        >
                          {liveTitle || "free pizzas dropped!"}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    {displayCount >= 5 && (
                      <motion.span
                        className="text-lg"
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 15 }}
                      >
                        🔥
                      </motion.span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Integrated heat bar */}
            <AnimatePresence>
              {showHeatBar && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.26, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-3.5 pt-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className="font-data text-[10px] sm:text-[11px] font-semibold whitespace-nowrap"
                        style={{ color: almostReady ? getHeatColor(progress) : "hsl(var(--foreground) / 0.6)" }}
                      >
                        {label}
                      </span>
                      <span
                        className="font-data text-[10px] whitespace-nowrap"
                        style={{ color: "hsl(var(--muted-foreground))" }}
                      >
                        {formatNumber(totalPizzas)} / {formatNumber(milestoneInfo.nextMilestone!)}
                      </span>
                    </div>
                    <div
                      className="w-full h-2 rounded-full overflow-hidden"
                      style={{ background: "hsl(var(--border) / 0.25)" }}
                    >
                      <motion.div
                        className="h-full rounded-full transition-colors duration-300"
                        style={{
                          background: `linear-gradient(90deg, hsl(45, 95%, 57%), ${getHeatColor(progress)})`,
                          boxShadow: getHeatGlow(progress),
                        }}
                        animate={{
                          width: `${Math.max(progress * 100, 2)}%`,
                          ...(progress >= 0.9 ? { scale: [1, 1.04, 1] } : {}),
                        }}
                        transition={{
                          width: { type: "spring", stiffness: 200, damping: 20 },
                          scale: { repeat: Infinity, duration: 0.8, ease: "easeInOut" },
                        }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Finale warm-up strip — appears after Stack the Party (≥38k) */}
            <AnimatePresence>
              {warmup && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="overflow-hidden"
                  style={{ borderTop: "1px solid hsla(0, 0%, 100%, 0.4)" }}
                >
                  <div className="px-5 pt-2.5 pb-3">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <motion.span
                        className="font-display text-[11px] sm:text-[12px] font-bold uppercase tracking-wider whitespace-nowrap"
                        style={{ color: warmup.color, textShadow: `0 0 10px ${warmup.color}` }}
                        animate={{ opacity: [0.85, 1, 0.85] }}
                        transition={{ duration: warmup.pulse, repeat: Infinity, ease: "easeInOut" }}
                      >
                        {warmup.label}
                      </motion.span>
                      {showFinaleBar && (
                        <span
                          className="font-data text-[10px] whitespace-nowrap tabular-nums"
                          style={{ color: "hsl(var(--muted-foreground))" }}
                        >
                          {formatNumber(totalPizzas)} / {formatNumber(FINALE_TARGET)}
                        </span>
                      )}
                    </div>
                    {showFinaleBar && (
                      <div
                        className="w-full h-1.5 rounded-full overflow-hidden"
                        style={{ background: "hsl(var(--border) / 0.3)" }}
                      >
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            background: `linear-gradient(90deg, hsl(45, 95%, 57%), ${warmup.color})`,
                            boxShadow: warmup.glow,
                          }}
                          animate={{
                            width: `${Math.max(finaleProgress * 100, 4)}%`,
                            ...(finaleWarmupTier === 3 ? { opacity: [0.7, 1, 0.7] } : {}),
                          }}
                          transition={{
                            width: { type: "spring", stiffness: 200, damping: 22 },
                            opacity: { repeat: Infinity, duration: 0.65, ease: "easeInOut" },
                          }}
                        />
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
export default PizzaCounterToast;

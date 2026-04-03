import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useMemo } from "react";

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

const PizzaCounterToast = () => {
  const { state, streakSummary, milestoneProgress, bonusReady } = usePizzaCounter();
  const [displayCount, setDisplayCount] = useState(0);
  const [particles, setParticles] = useState<CelebrationParticle[]>([]);
  const prevCount = useRef(0);

  const isVisible = state.phase !== "idle" && state.phase !== "share" && state.phase !== "blast-announce" && state.phase !== "blast-active" && state.phase !== "blast-summary";
  const isCelebrating = state.phase === "celebrating";
  const isSummary = state.phase === "summary";

  const liveTitle = useMemo(() => getLiveStreakTitle(state.count), [state.count]);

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

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed z-[100] flex items-center justify-center"
          style={{ bottom: "2rem", left: "50%", x: "-50%" }}
          initial={{ y: 80, opacity: 0, scale: 0.7 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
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

          {/* Toast body */}
          <motion.div
            className="relative flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg border"
            style={{
              background: "hsla(0, 0%, 100%, 0.92)",
              borderColor: "hsl(var(--border))",
              backdropFilter: "blur(12px)",
            }}
            animate={
              isCelebrating
                ? {
                    scale: [1, 1.08, 1.02, 1.06, 1],
                    rotate: [0, -2, 2, -1, 0],
                  }
                : { scale: 1, rotate: 0 }
            }
            transition={
              isCelebrating
                ? { duration: 0.6, ease: "easeInOut" }
                : { type: "spring", stiffness: 300, damping: 20 }
            }
            layout
          >
            <AnimatePresence mode="wait">
              {isSummary && streakSummary ? (
                /* ── Summary view ── */
                <motion.div
                  key="summary"
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="text-2xl">🍕</span>
                  <div className="flex flex-col items-start leading-tight">
                    <span className="font-display font-bold text-sm text-foreground">
                      {streakSummary.title}
                    </span>
                    <span className="font-display font-bold text-lg text-foreground tabular-nums">
                      +{streakSummary.pizzas.toLocaleString()}
                    </span>
                    <span className="text-[10px] font-body text-muted-foreground whitespace-nowrap">
                      {formatNumber(streakSummary.globalTotal)} pizzas dropped worldwide 🌍
                    </span>
                  </div>
                </motion.div>
              ) : (
                /* ── Active counting view ── */
                <motion.div
                  key="counting"
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Pizza icon */}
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

                  {/* Counter */}
                  <div className="flex flex-col items-start leading-tight">
                    <span className="font-display font-bold text-xl text-foreground tabular-nums">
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
                        className="text-[10px] font-display text-muted-foreground whitespace-nowrap"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.25 }}
                      >
                        {liveTitle || "free pizzas dropped!"}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  {/* Fire emoji accent */}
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

            {/* Milestone progress bar — anticipation hint */}
            {milestoneProgress > 0.6 && !bonusReady && state.phase === "active" && (
              <motion.div
                className="absolute -bottom-2.5 left-3 right-3 h-1.5 rounded-full overflow-hidden"
                style={{ background: "hsl(var(--border) / 0.4)" }}
                initial={{ opacity: 0, scaleX: 0.8 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.4 }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: milestoneProgress > 0.9
                      ? "linear-gradient(90deg, hsl(var(--pizza-yellow)), hsl(var(--primary)))"
                      : "hsl(var(--pizza-yellow))",
                  }}
                  initial={{ width: "60%" }}
                  animate={{
                    width: `${milestoneProgress * 100}%`,
                    ...(milestoneProgress > 0.9 ? { boxShadow: "0 0 8px hsla(45, 95%, 55%, 0.6)" } : {}),
                  }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                />
                {milestoneProgress > 0.85 && (
                  <motion.span
                    className="absolute -top-4 right-0 text-[9px] font-display font-bold whitespace-nowrap"
                    style={{ color: "hsl(var(--pizza-yellow))" }}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: [0.6, 1, 0.6], y: 0 }}
                    transition={{ opacity: { repeat: Infinity, duration: 1.2 }, y: { duration: 0.3 } }}
                  >
                    ✨ almost there...
                  </motion.span>
                )}
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaCounterToast;

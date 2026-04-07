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

/** Heat meter color based on progress 0→1 */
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

const PizzaCounterToast = () => {
  const { state, streakSummary, milestoneInfo, totalPizzas } = usePizzaCounter();
  const [displayCount, setDisplayCount] = useState(0);
  const [particles, setParticles] = useState<CelebrationParticle[]>([]);
  const prevCount = useRef(0);

  // Show the toast for active gameplay + celebrations + summary, hide during bonus modes
  const isCountingPhase = state.phase === "active" || state.phase === "celebrating" || state.phase === "summary";
  const isVisible = isCountingPhase && state.phase !== "share" && state.phase !== "blast-announce" && state.phase !== "blast-active" && state.phase !== "blast-summary";
  const isCelebrating = state.phase === "celebrating";
  const isSummary = state.phase === "summary";

  const liveTitle = useMemo(() => getLiveStreakTitle(state.count), [state.count]);

  // Show heat bar at all times when there's a next milestone (idle, active, celebrating)
  const isBonusPhase = state.phase === "blast-announce" || state.phase === "blast-active" || state.phase === "blast-summary";
  const showHeatBar = milestoneInfo.nextMilestone !== null && !isBonusPhase;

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
    <>
      {/* ── Persistent heat bar (always visible when there's a next milestone) ── */}
      <AnimatePresence>
        {showHeatBar && (
          <motion.div
            className="fixed z-[99] flex flex-col items-center gap-1.5"
            style={{ bottom: isVisible ? "6rem" : "1.8rem", left: "50%", x: "-50%" }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{
                background: "hsla(0, 0%, 100%, 0.88)",
                backdropFilter: "blur(8px)",
                boxShadow: "0 2px 12px hsla(0, 0%, 0%, 0.08)",
                border: "1px solid hsl(var(--border) / 0.3)",
              }}
            >
              <span className="text-sm">🔥</span>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="text-[11px] sm:text-xs font-display font-semibold whitespace-nowrap"
                    style={{ color: almostReady ? getHeatColor(progress) : "hsl(var(--foreground) / 0.6)" }}
                  >
                    {label}
                  </span>
                  <span
                    className="text-[10px] font-display tabular-nums whitespace-nowrap"
                    style={{ color: "hsl(var(--muted-foreground))" }}
                  >
                    {formatNumber(totalPizzas)} / {formatNumber(milestoneInfo.nextMilestone!)}
                  </span>
                </div>
                <div
                  className="w-44 sm:w-52 h-2.5 rounded-full overflow-hidden"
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Score toast ── */}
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
                boxShadow: "0 4px 16px hsla(0, 0%, 0%, 0.1)",
              }}
              animate={
                isCelebrating
                  ? { scale: [1, 1.08, 1.02, 1.06, 1], rotate: [0, -2, 2, -1, 0] }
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
                  <motion.div
                    key="counting"
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3 }}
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PizzaCounterToast;

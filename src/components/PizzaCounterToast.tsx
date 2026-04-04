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
  if (progress >= 0.9) return "hsl(0, 90%, 48%)"; // glowing red
  if (progress >= 0.7) return "hsl(5, 85%, 50%)"; // red
  if (progress >= 0.4) return "hsl(25, 90%, 50%)"; // orange
  return "hsl(45, 95%, 57%)"; // yellow
}

function getHeatGlow(progress: number): string {
  if (progress >= 0.9) return "0 0 12px hsla(0, 90%, 50%, 0.7), 0 0 4px hsla(0, 90%, 50%, 0.4)";
  if (progress >= 0.7) return "0 0 8px hsla(5, 85%, 50%, 0.5)";
  return "none";
}

const PizzaCounterToast = () => {
  const { state, streakSummary, milestoneProgress, bonusReady, comboWarning } = usePizzaCounter();
  const [displayCount, setDisplayCount] = useState(0);
  const [particles, setParticles] = useState<CelebrationParticle[]>([]);
  const [showBonusFlash, setShowBonusFlash] = useState(false);
  const prevCount = useRef(0);

  const isVisible = state.phase !== "idle" && state.phase !== "share" && state.phase !== "blast-announce" && state.phase !== "blast-active" && state.phase !== "blast-summary";
  const isCelebrating = state.phase === "celebrating";
  const isSummary = state.phase === "summary";

  // Flash "BONUS UNLOCKED" when bonus becomes ready
  useEffect(() => {
    if (bonusReady) {
      setShowBonusFlash(true);
      const timer = setTimeout(() => setShowBonusFlash(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [bonusReady]);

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

  // Show heat meter when progress > 0 and actively counting
  const showHeatMeter = milestoneProgress > 0 && !bonusReady && state.phase === "active";

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed z-[100] flex items-center justify-center max-w-[calc(100vw-2rem)]"
          style={{ bottom: "max(2rem, env(safe-area-inset-bottom, 0px) + 1rem)", left: "50%", x: "-50%" }}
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
              background: showBonusFlash
                ? "linear-gradient(135deg, hsla(220, 30%, 12%, 0.97), hsla(220, 25%, 18%, 0.97))"
                : "hsla(0, 0%, 100%, 0.92)",
              borderColor: showBonusFlash
                ? "hsla(42, 90%, 58%, 0.6)"
                : bonusReady ? "hsl(var(--pizza-yellow))" : "hsl(var(--border))",
              backdropFilter: "blur(12px)",
              boxShadow: showBonusFlash
                ? "0 0 30px hsla(42, 90%, 55%, 0.5), 0 0 10px hsla(42, 90%, 55%, 0.3), 0 4px 20px hsla(0, 0%, 0%, 0.3)"
                : bonusReady
                  ? "0 0 20px hsla(45, 95%, 57%, 0.4), 0 4px 16px hsla(0, 0%, 0%, 0.1)"
                  : "0 4px 16px hsla(0, 0%, 0%, 0.1)",
            }}
            animate={
              comboWarning && state.phase === "active"
                ? {
                    scale: [1, 1.04, 0.98, 1.02, 1],
                    borderColor: ["hsla(5, 85%, 50%, 0.4)", "hsla(5, 85%, 50%, 0.7)", "hsla(5, 85%, 50%, 0.4)"],
                  }
                : showBonusFlash
                  ? {
                      scale: [1, 1.12, 0.97, 1.04, 1],
                      rotate: [0, -1.5, 1.5, -0.5, 0],
                    }
                  : isCelebrating
                    ? {
                        scale: [1, 1.08, 1.02, 1.06, 1],
                        rotate: [0, -2, 2, -1, 0],
                      }
                    : { scale: 1, rotate: 0 }
            }
            transition={
              comboWarning && state.phase === "active"
                ? { duration: 0.6, repeat: Infinity, ease: "easeInOut" }
                : showBonusFlash
                  ? { duration: 0.5, ease: "easeOut" }
                  : isCelebrating
                    ? { duration: 0.6, ease: "easeInOut" }
                    : { type: "spring", stiffness: 300, damping: 20 }
            }
            layout
          >
            <AnimatePresence mode="wait">
              {showBonusFlash ? (
                /* ── Bonus unlocked flash ── */
                <motion.div
                  key="bonus-flash"
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <motion.span
                    className="text-2xl"
                    animate={{ scale: [1, 1.3, 1], rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    🔥
                  </motion.span>
                  <div className="flex flex-col items-start leading-tight">
                    <motion.span
                      className="font-display font-bold text-sm tracking-wider"
                      style={{ color: "hsla(42, 95%, 65%, 1)" }}
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                    >
                      PIZZA BLAST READY
                    </motion.span>
                    <span className="font-display font-bold text-lg tabular-nums" style={{ color: "hsla(0, 0%, 100%, 0.95)" }}>
                      Tap the headline ⚡
                    </span>
                  </div>
                </motion.div>
              ) : isSummary && streakSummary ? (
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

            {/* Pizza Heat Meter — always visible when accumulating, color-transitions */}
            {showHeatMeter && (
              <motion.div
                className="absolute -bottom-3 left-3 right-3 h-2 rounded-full overflow-hidden"
                style={{ background: "hsl(var(--border) / 0.3)" }}
                initial={{ opacity: 0, scaleX: 0.8 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.4 }}
              >
                <motion.div
                  className="h-full rounded-full transition-colors duration-300"
                  style={{
                    background: `linear-gradient(90deg, hsl(45, 95%, 57%), ${getHeatColor(milestoneProgress)})`,
                    boxShadow: getHeatGlow(milestoneProgress),
                  }}
                  animate={{
                    width: `${Math.max(milestoneProgress * 100, 2)}%`,
                    ...(milestoneProgress >= 0.9 ? { scale: [1, 1.03, 1] } : {}),
                  }}
                  transition={{
                    width: { type: "spring", stiffness: 200, damping: 20 },
                    scale: { repeat: Infinity, duration: 0.8, ease: "easeInOut" },
                  }}
                />
                {milestoneProgress > 0.85 && (
                  <motion.span
                    className="absolute -top-4 right-0 text-[9px] font-display font-bold whitespace-nowrap"
                    style={{ color: getHeatColor(milestoneProgress) }}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: [0.6, 1, 0.6], y: 0 }}
                    transition={{ opacity: { repeat: Infinity, duration: 0.8 }, y: { duration: 0.3 } }}
                  >
                    🔥 HEATING UP
                  </motion.span>
                )}
              </motion.div>
            )}

            {/* Bonus ready glow indicator */}
            {bonusReady && state.phase === "active" && (
              <motion.div
                className="absolute -bottom-3 left-3 right-3 h-2 rounded-full overflow-hidden"
                style={{ background: "hsl(var(--border) / 0.3)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  className="h-full rounded-full w-full"
                  style={{
                    background: "linear-gradient(90deg, hsl(45, 95%, 57%), hsl(0, 90%, 48%))",
                    boxShadow: "0 0 12px hsla(0, 90%, 50%, 0.7)",
                  }}
                  animate={{ opacity: [0.8, 1, 0.8], scale: [1, 1.04, 1] }}
                  transition={{ repeat: Infinity, duration: 0.6, ease: "easeInOut" }}
                />
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaCounterToast;

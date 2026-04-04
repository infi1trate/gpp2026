import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toLocaleString();
}

const RUN_LABELS = [
  "Nice streak!",
  "Pizza run complete",
  "You fed the world",
  "Distribution event",
  "Big slice energy",
  "Legendary pizza run",
  "Slice storm finished",
  "Oven cleared",
];

function getRunLabel(pizzas: number, isMilestone: boolean): string {
  if (isMilestone) return "Legendary pizza run 🏆";
  if (pizzas >= 500) return "Big slice energy 🔥";
  if (pizzas >= 200) return "Distribution event 🚀";
  if (pizzas >= 100) return "You fed the world 🌍";
  // Rotate through lighter labels
  return RUN_LABELS[Math.floor(Math.random() * 4)] + " 🍕";
}

function buildTweetText(pizzas: number, globalTotal: number, isMilestone: boolean): string {
  if (isMilestone) {
    return `🍕 Just dropped ${pizzas.toLocaleString()} free pizzas in a legendary run!\n\n${formatNumber(globalTotal)} pizzas dropped worldwide. Join the party 👇\n\nhttps://gpp2026.lovable.app\n\n#GlobalPizzaParty #GPP2026`;
  }
  return `🍕 Just dropped ${pizzas.toLocaleString()} free pizzas!\n\n${formatNumber(globalTotal)} dropped worldwide. Your turn 👇\n\nhttps://gpp2026.lovable.app\n\n#GlobalPizzaParty #GPP2026`;
}

function getShareUrl(text: string): string {
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
}

const PizzaSharePrompt = () => {
  const { state, streakSummary, dismissShare, isMilestoneStreak } = usePizzaCounter();

  const isVisible = state.phase === "share" && streakSummary;
  if (!isVisible || !streakSummary) return null;

  const isMilestone = isMilestoneStreak || streakSummary.pizzas >= 1000;
  const tweetText = buildTweetText(streakSummary.pizzas, streakSummary.globalTotal, isMilestone);
  const runLabel = getRunLabel(streakSummary.pizzas, isMilestone);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-[101] flex items-end sm:items-center justify-center pointer-events-none pb-6 sm:pb-0 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Subtle scrim */}
          <motion.div
            className="absolute inset-0 pointer-events-auto"
            style={{ background: "hsla(220, 30%, 10%, 0.15)", backdropFilter: "blur(2px)" }}
            onClick={dismissShare}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />

          {/* Card */}
          <motion.div
            className="relative pointer-events-auto flex flex-col items-center w-full max-w-[320px] rounded-2xl overflow-hidden"
            style={{
              background: isMilestone
                ? "linear-gradient(165deg, hsla(40, 50%, 97%, 0.98) 0%, hsla(0, 0%, 100%, 0.97) 100%)"
                : "hsla(0, 0%, 100%, 0.97)",
              border: isMilestone
                ? "1px solid hsla(42, 90%, 55%, 0.35)"
                : "1px solid hsl(var(--border))",
              boxShadow: isMilestone
                ? "0 12px 48px hsla(42, 90%, 50%, 0.18), 0 4px 16px hsla(220, 30%, 10%, 0.1)"
                : "0 8px 32px hsla(220, 30%, 10%, 0.12), 0 2px 8px hsla(220, 30%, 10%, 0.06)",
            }}
            initial={{ y: 40, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
          >
            {/* Top accent bar */}
            <div
              className="w-full h-1"
              style={{
                background: isMilestone
                  ? "linear-gradient(90deg, hsl(var(--pizza-yellow)), hsl(var(--primary)), hsl(var(--pizza-yellow)))"
                  : "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--pizza-yellow)))",
              }}
            />

            <div className="flex flex-col items-center gap-3 px-6 pt-5 pb-4 w-full">
              {/* Run label */}
              <span className="font-display font-bold text-sm tracking-wide text-foreground">
                {runLabel}
              </span>

              {/* Big pizza count */}
              <div className="flex flex-col items-center gap-0.5">
                <motion.span
                  className="font-hub-display text-4xl sm:text-5xl font-bold tabular-nums text-foreground"
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                >
                  +{streakSummary.pizzas.toLocaleString()}
                </motion.span>
                <span className="text-[11px] font-display text-muted-foreground">
                  pizzas dropped
                </span>
              </div>

              {/* Worldwide stat */}
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  background: "hsl(var(--muted) / 0.5)",
                }}
              >
                <span className="text-xs">🌍</span>
                <span className="text-[10px] font-display font-medium text-muted-foreground tabular-nums">
                  {formatNumber(streakSummary.globalTotal)} worldwide
                </span>
              </div>

              {/* Share on X — primary CTA */}
              <a
                href={getShareUrl(tweetText)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTimeout(dismissShare, 300)}
                className="flex items-center justify-center gap-2 w-full px-5 py-2.5 rounded-xl font-display font-bold text-sm transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] mt-1"
                style={{
                  background: "hsl(var(--foreground))",
                  color: "hsl(var(--background))",
                  boxShadow: "0 2px 8px hsla(220, 30%, 10%, 0.15)",
                }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                Share on X
              </a>

              {/* Dismiss */}
              <button
                onClick={dismissShare}
                className="text-[11px] text-muted-foreground font-display hover:text-foreground transition-colors py-1"
              >
                keep playing
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaSharePrompt;

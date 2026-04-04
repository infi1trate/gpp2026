import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { X } from "lucide-react";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return n.toLocaleString();
}

function buildTweetText(pizzas: number, title: string, globalTotal: number, isMilestone: boolean): string {
  const cleanTitle = title.replace(/\s*[\u{1F300}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]+\s*/gu, " ").trim();

  if (isMilestone) {
    return `🍕 I just hit ${cleanTitle} and dropped ${pizzas.toLocaleString()} free pizzas!\n\n${formatNumber(globalTotal)} pizzas dropped worldwide. Join the party 👇\n\nhttps://gpp2026.lovable.app\n\n#GlobalPizzaParty #GPP2026`;
  }

  return `🍕 Just dropped ${pizzas.toLocaleString()} free pizzas — ${cleanTitle}!\n\n${formatNumber(globalTotal)} dropped worldwide. Your turn 👇\n\nhttps://gpp2026.lovable.app\n\n#GlobalPizzaParty #GPP2026`;
}

function getShareUrl(text: string): string {
  return `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
}

const PizzaSharePrompt = () => {
  const { state, streakSummary, dismissShare, isMilestoneStreak } = usePizzaCounter();

  const isVisible = state.phase === "share" && streakSummary;
  if (!isVisible || !streakSummary) return null;

  const isMilestone = isMilestoneStreak || streakSummary.pizzas >= 1000;
  const tweetText = buildTweetText(
    streakSummary.pizzas,
    streakSummary.title,
    streakSummary.globalTotal,
    isMilestone
  );

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed z-[101] flex items-center justify-center"
          style={{ bottom: "2rem", left: "50%", x: "-50%" }}
          initial={{ y: 30, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
        >
          <motion.div
            className="relative flex flex-col items-center gap-2 px-5 py-4 rounded-2xl shadow-lg border overflow-hidden"
            style={{
              background: isMilestone
                ? "linear-gradient(180deg, hsla(45, 95%, 97%, 0.98) 0%, hsla(0, 0%, 100%, 0.96) 100%)"
                : "hsla(0, 0%, 100%, 0.95)",
              borderColor: isMilestone ? "hsla(45, 95%, 55%, 0.4)" : "hsl(var(--border))",
              backdropFilter: "blur(16px)",
              minWidth: "280px",
              maxWidth: "340px",
              boxShadow: isMilestone
                ? "0 8px 32px hsla(45, 95%, 55%, 0.2), 0 2px 8px hsla(220, 30%, 10%, 0.08)"
                : undefined,
            }}
            animate={isMilestone ? {
              boxShadow: [
                "0 8px 32px hsla(45, 95%, 55%, 0.15), 0 2px 8px hsla(220, 30%, 10%, 0.08)",
                "0 8px 40px hsla(45, 95%, 55%, 0.35), 0 2px 8px hsla(220, 30%, 10%, 0.08)",
                "0 8px 32px hsla(45, 95%, 55%, 0.15), 0 2px 8px hsla(220, 30%, 10%, 0.08)",
              ],
            } : {}}
            transition={isMilestone ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
          >
            {/* Dismiss */}
            <button
              onClick={dismissShare}
              className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded-full transition-colors"
              style={{ color: "hsl(var(--muted-foreground))" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-2">
              <span className="text-xl">{isMilestone ? "🏆" : "🍕"}</span>
              <span className="font-display font-bold text-sm text-foreground">
                {isMilestone ? "Legendary Pizza Run!" : "Nice streak!"}
              </span>
              {isMilestone && <span className="text-xl">🏆</span>}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 text-center">
              <div className="flex flex-col items-center">
                <span className="font-display font-bold text-lg text-foreground tabular-nums">
                  {streakSummary.pizzas.toLocaleString()}
                </span>
                <span className="text-[10px] text-muted-foreground">pizzas</span>
              </div>
              <div
                className="w-px h-6"
                style={{ background: "hsl(var(--border))" }}
              />
              <div className="flex flex-col items-center">
                <span className="font-display font-bold text-lg text-foreground tabular-nums">
                  {formatNumber(streakSummary.globalTotal)}
                </span>
                <span className="text-[10px] text-muted-foreground">worldwide</span>
              </div>
            </div>

            <span className="text-[11px] font-display text-muted-foreground">
              {streakSummary.title}
            </span>

            {/* Share on X button */}
            <a
              href={getShareUrl(tweetText)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                // Dismiss after a short delay so the link opens
                setTimeout(dismissShare, 300);
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl font-display font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95 mt-1"
              style={{
                background: "hsl(var(--foreground))",
                color: "hsl(var(--background))",
              }}
            >
              {/* X logo */}
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Share on X
            </a>

            {/* Skip text */}
            <button
              onClick={dismissShare}
              className="text-[10px] text-muted-foreground font-body hover:underline"
            >
              skip
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaSharePrompt;

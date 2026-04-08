import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useModalSlot } from "@/contexts/ModalOrchestratorContext";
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

/* ── Shared card animation config ── */
const CARD_ANIM = {
  initial: { y: 20, opacity: 0, scale: 0.96 },
  animate: { y: 0, opacity: 1, scale: 1 },
  exit: { y: 12, opacity: 0, scale: 0.96 },
  transition: { duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

const CARD_STYLE = {
  borderRadius: "var(--radius-modal)",
  background: "hsla(var(--glass-bg))",
  backdropFilter: "blur(28px)",
  WebkitBackdropFilter: "blur(28px)",
  border: "1px solid hsla(var(--glass-border))",
  boxShadow: "var(--glass-shadow)",
  padding: "6px",
} as const;

const INNER_STYLE = {
  borderRadius: "var(--radius-modal-inner)",
  background: "hsla(0, 0%, 100%, 0.5)",
  border: "1px solid hsla(0, 0%, 100%, 0.6)",
} as const;

const PizzaSharePrompt = () => {
  const { state, streakSummary, dismissShare, isMilestoneStreak } = usePizzaCounter();

  const wantsToShow = state.phase === "share" && !!streakSummary;
  const isVisible = useModalSlot("share-prompt", 2, wantsToShow);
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
          {...CARD_ANIM}
        >
          <motion.div
            className="relative overflow-hidden"
            style={{
              ...CARD_STYLE,
              ...(isMilestone ? {
                background: "linear-gradient(180deg, hsla(45, 95%, 97%, 0.92) 0%, hsla(var(--glass-bg)) 100%)",
                border: "1px solid hsla(45, 80%, 70%, 0.35)",
              } : {}),
            }}
            animate={isMilestone ? {
              boxShadow: [
                "0 12px 48px hsla(45, 95%, 55%, 0.12), 0 4px 16px hsla(220, 25%, 10%, 0.06)",
                "0 12px 48px hsla(45, 95%, 55%, 0.28), 0 4px 16px hsla(220, 25%, 10%, 0.06)",
                "0 12px 48px hsla(45, 95%, 55%, 0.12), 0 4px 16px hsla(220, 25%, 10%, 0.06)",
              ],
            } : {}}
            transition={isMilestone ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" } : {}}
          >
            {/* Inner panel */}
            <div
              className="relative flex flex-col items-center gap-3 px-6 py-5"
              style={{
                ...INNER_STYLE,
                minWidth: "280px",
                maxWidth: "340px",
              }}
            >
              {/* Dismiss */}
              <button
                onClick={dismissShare}
                className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full transition-all duration-200 hover:scale-110"
                style={{ background: "hsla(var(--foreground) / 0.06)", color: "hsl(var(--muted-foreground))" }}
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {/* Header */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-2xl">{isMilestone ? "🏆" : "🍕"}</span>
                <span className="font-hub-display font-bold text-base" style={{ color: "hsl(var(--foreground))" }}>
                  {isMilestone ? "Legendary Pizza Run!" : "Nice streak!"}
                </span>
                {isMilestone && <span className="text-2xl">🏆</span>}
              </div>

              {/* Stats — using data font for numbers */}
              <div className="flex items-center gap-4 text-center">
                <div className="flex flex-col items-center">
                  <span className="font-data-xl text-3xl" style={{ color: "hsl(var(--foreground))" }}>
                    {streakSummary.pizzas.toLocaleString()}
                  </span>
                  <span className="font-data text-[10px] tracking-wider uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                    pizzas
                  </span>
                </div>
                <div className="w-px h-10 rounded-full" style={{ background: "hsl(var(--border))" }} />
                <div className="flex flex-col items-center">
                  <span className="font-data-xl text-3xl" style={{ color: "hsl(var(--foreground))" }}>
                    {formatNumber(streakSummary.globalTotal)}
                  </span>
                  <span className="font-data text-[10px] tracking-wider uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                    worldwide
                  </span>
                </div>
              </div>

              <span className="text-[11px] font-display" style={{ color: "hsl(var(--muted-foreground))" }}>
                {streakSummary.title}
              </span>

              {/* Share on X button */}
              <a
                href={getShareUrl(tweetText)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setTimeout(dismissShare, 300)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-full font-hub-display font-bold text-sm transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
                style={{
                  background: "hsl(var(--foreground))",
                  color: "hsl(var(--background))",
                }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                Share on X
              </a>

              {/* Skip */}
              <button
                onClick={dismissShare}
                className="text-[10px] font-display tracking-wide uppercase transition-opacity hover:opacity-70"
                style={{ color: "hsl(var(--muted-foreground))" }}
              >
                skip
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaSharePrompt;

import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useModalSlot } from "@/contexts/ModalOrchestratorContext";
import { X } from "lucide-react";
import { StatBlock } from "@/components/ui/stat-block";
import { CountUp } from "@/components/ui/count-up";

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
  initial: { y: 24, opacity: 0, scale: 0.94 },
  animate: { y: 0, opacity: 1, scale: 1 },
  exit: { y: 14, opacity: 0, scale: 0.96 },
  transition: { type: "spring" as const, stiffness: 340, damping: 22, mass: 0.8 },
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
          {/* Soft radial glow behind card */}
          <motion.div
            className="absolute pointer-events-none"
            style={{
              width: 360, height: 280,
              background: "radial-gradient(ellipse at center, hsla(45, 90%, 70%, 0.18) 0%, transparent 70%)",
              filter: "blur(20px)",
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          />

          {/* Gentle drifting particles */}
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.span
              key={`drift-${i}`}
              className="absolute pointer-events-none text-xs select-none"
              style={{ opacity: 0 }}
              initial={{
                x: (i % 2 === 0 ? -1 : 1) * (30 + i * 18),
                y: 20 + i * 8,
                opacity: 0,
                scale: 0.6,
              }}
              animate={{
                y: -(40 + i * 20),
                opacity: [0, 0.5, 0],
                scale: [0.6, 0.9, 0.5],
                rotate: (i % 2 === 0 ? 1 : -1) * 30,
              }}
              transition={{
                duration: 2.5 + i * 0.3,
                delay: 0.3 + i * 0.2,
                ease: "easeOut",
              }}
            >
              {["🍕", "✨", "🎉", "🍕", "✨", "🎊"][i]}
            </motion.span>
          ))}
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
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-lg">{isMilestone ? "🏆" : "🍕"}</span>
                <span className="font-hub-display font-bold text-xs tracking-wide uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                  {isMilestone ? "Legendary Run" : "Nice streak!"}
                </span>
                {isMilestone && <span className="text-lg">🏆</span>}
              </div>

              {/* Primary stat with glow */}
              <div className="relative flex flex-col items-center gap-1 py-2">
                {/* Soft glow behind number */}
                <div
                  className="absolute pointer-events-none"
                  style={{
                    width: 120, height: 60,
                    top: "50%", left: "50%",
                    transform: "translate(-50%, -55%)",
                    background: "radial-gradient(ellipse at center, hsla(45, 95%, 60%, 0.22) 0%, transparent 70%)",
                    filter: "blur(12px)",
                  }}
                />
                <span className="font-data-xl text-[3.25rem] relative" style={{ color: "hsl(var(--foreground))" }}>
                  <CountUp target={streakSummary.pizzas} duration={600} />
                </span>
                <span className="font-data text-[10px] tracking-wider uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                  pizzas dropped
                </span>
              </div>

              {/* Secondary stats row */}
              <div className="flex items-stretch gap-2">
                <StatBlock icon="🌍" value={formatNumber(streakSummary.globalTotal)} label="worldwide" />
                <StatBlock icon="🏅" value={streakSummary.title.split(" ")[0]} label="rank" />
              </div>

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

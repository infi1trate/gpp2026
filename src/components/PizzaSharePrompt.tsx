import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { X } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";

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

/* ── Headline variations ── */
const HEADLINES_NORMAL = [
  "You're on fire! 🔥",
  "Pizza legend! 🍕",
  "What a run! 🏃‍♂️",
  "Slice machine! 🍕",
  "That was epic! ⚡",
  "Molto bene! 🇮🇹",
];

const HEADLINES_MILESTONE = [
  "Legendary Pizza Run! 🏆",
  "History was made! 🌍",
  "You absolute legend! 👑",
  "Pizza royalty! 🍕👑",
  "Hall of fame moment! ⭐",
];

/* ── Celebration particles ── */
interface CelebParticle {
  id: number;
  emoji: string;
  x: number; // % from center
  delay: number;
  duration: number;
  angle: number;
  distance: number;
}

let particleId = 0;

function createCelebParticles(count: number): CelebParticle[] {
  const emojis = ["🍕", "🎉", "✨", "🎊", "🔥", "🍕", "⭐", "🍕", "🎉", "✨", "🍕", "🎊"];
  const particles: CelebParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    particles.push({
      id: ++particleId,
      emoji: emojis[i % emojis.length],
      x: 50 + (Math.random() - 0.5) * 40,
      delay: Math.random() * 0.3,
      duration: 1.0 + Math.random() * 0.6,
      angle,
      distance: 60 + Math.random() * 100,
    });
  }
  return particles;
}

const CARD_STYLE = {
  borderRadius: "var(--radius-modal)",
  background: "hsla(var(--glass-bg))",
  backdropFilter: "blur(28px)",
  WebkitBackdropFilter: "blur(28px)",
  border: "1px solid hsla(var(--glass-border))",
  boxShadow: "var(--glass-shadow)",
} as const;

const PizzaSharePrompt = () => {
  const { state, streakSummary, dismissShare, isMilestoneStreak } = usePizzaCounter();
  const [particles, setParticles] = useState<CelebParticle[]>([]);
  const headlineSeed = useRef(Math.random());

  const isVisible = state.phase === "share" && streakSummary;

  const isMilestone = isVisible && streakSummary ? (isMilestoneStreak || streakSummary.pizzas >= 1000) : false;

  const headline = useMemo(() => {
    const list = isMilestone ? HEADLINES_MILESTONE : HEADLINES_NORMAL;
    return list[Math.floor(headlineSeed.current * list.length)];
  }, [isMilestone]);

  // Spawn particles on appear
  useEffect(() => {
    if (isVisible) {
      headlineSeed.current = Math.random();
      setParticles(createCelebParticles(isMilestone ? 18 : 12));
    } else {
      setParticles([]);
    }
  }, [isVisible, isMilestone]);

  if (!isVisible || !streakSummary) return null;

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
          initial={{ y: 30, opacity: 0, scale: 0.92 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 16, opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Celebration particles */}
          {particles.map((p) => (
            <motion.span
              key={p.id}
              className="absolute pointer-events-none text-base sm:text-lg select-none"
              style={{ left: `${p.x}%`, top: "40%" }}
              initial={{ opacity: 1, scale: 0.6, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                scale: 0.3,
                x: Math.cos(p.angle) * p.distance,
                y: Math.sin(p.angle) * p.distance - 40,
                rotate: (Math.random() - 0.5) * 360,
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: "easeOut",
              }}
            >
              {p.emoji}
            </motion.span>
          ))}

          <motion.div
            className="relative flex flex-col items-center gap-3.5 px-7 py-6 overflow-visible"
            style={{
              ...CARD_STYLE,
              minWidth: "290px",
              maxWidth: "360px",
              ...(isMilestone ? {
                background: "linear-gradient(170deg, hsla(45, 95%, 97%, 0.92) 0%, hsla(var(--glass-bg)) 60%)",
                border: "1px solid hsla(45, 80%, 70%, 0.3)",
              } : {}),
            }}
            animate={isMilestone ? {
              boxShadow: [
                "0 12px 48px hsla(45, 95%, 55%, 0.1), 0 4px 16px hsla(220, 25%, 10%, 0.05)",
                "0 12px 56px hsla(45, 95%, 55%, 0.25), 0 4px 16px hsla(220, 25%, 10%, 0.05)",
                "0 12px 48px hsla(45, 95%, 55%, 0.1), 0 4px 16px hsla(220, 25%, 10%, 0.05)",
              ],
            } : {}}
            transition={isMilestone ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" } : {}}
          >
            {/* Dismiss */}
            <button
              onClick={dismissShare}
              className="absolute top-3.5 right-3.5 w-7 h-7 flex items-center justify-center rounded-full transition-all duration-200 hover:scale-110"
              style={{ background: "hsla(var(--foreground) / 0.05)", color: "hsl(var(--muted-foreground))" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>

            {/* Animated headline */}
            <motion.div
              className="flex items-center gap-2 pt-1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="font-hub-display font-bold text-lg sm:text-xl" style={{ color: "hsl(var(--foreground))" }}>
                {headline}
              </span>
            </motion.div>

            {/* Stats — staggered in */}
            <motion.div
              className="flex items-center gap-5 text-center"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-col items-center">
                <motion.span
                  className="font-hub-display font-bold text-2xl tabular-nums"
                  style={{ color: "hsl(var(--foreground))" }}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.4, type: "spring", stiffness: 300, damping: 20 }}
                >
                  {streakSummary.pizzas.toLocaleString()}
                </motion.span>
                <span className="text-[10px] font-display tracking-wider uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                  pizzas
                </span>
              </div>
              <div className="w-px h-9 rounded-full" style={{ background: "hsl(var(--border))" }} />
              <div className="flex flex-col items-center">
                <motion.span
                  className="font-hub-display font-bold text-2xl tabular-nums"
                  style={{ color: "hsl(var(--foreground))" }}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.42, duration: 0.4, type: "spring", stiffness: 300, damping: 20 }}
                >
                  {formatNumber(streakSummary.globalTotal)}
                </motion.span>
                <span className="text-[10px] font-display tracking-wider uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
                  worldwide
                </span>
              </div>
            </motion.div>

            {/* Streak title */}
            <motion.span
              className="text-[11px] font-display"
              style={{ color: "hsl(var(--muted-foreground))" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.3 }}
            >
              {streakSummary.title}
            </motion.span>

            {/* Share on X button */}
            <motion.a
              href={getShareUrl(tweetText)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setTimeout(dismissShare, 300)}
              className="flex items-center gap-2.5 px-6 py-2.5 rounded-full font-hub-display font-bold text-sm transition-all duration-200 hover:scale-[1.04] active:scale-[0.97]"
              style={{
                background: "hsl(var(--foreground))",
                color: "hsl(var(--background))",
              }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Share on X
            </motion.a>

            {/* Skip */}
            <motion.button
              onClick={dismissShare}
              className="text-[10px] font-display tracking-wide uppercase transition-opacity hover:opacity-70"
              style={{ color: "hsl(var(--muted-foreground))" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              transition={{ delay: 0.65, duration: 0.3 }}
            >
              skip
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaSharePrompt;

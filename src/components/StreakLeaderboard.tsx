import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useState, useEffect, useRef, useCallback } from "react";
import { submitScore, type LeaderboardPlayer, type SubmitScoreResult } from "@/lib/leaderboardApi";

const COUNTRY_FLAGS: Record<string, string> = {
  US: "🇺🇸", GB: "🇬🇧", JP: "🇯🇵", DE: "🇩🇪", FR: "🇫🇷", BR: "🇧🇷",
  IN: "🇮🇳", KR: "🇰🇷", MX: "🇲🇽", AU: "🇦🇺", CA: "🇨🇦", IT: "🇮🇹",
  ES: "🇪🇸", NL: "🇳🇱", SE: "🇸🇪", NO: "🇳🇴", PL: "🇵🇱", TR: "🇹🇷",
  AR: "🇦🇷", CO: "🇨🇴", XX: "🌍",
};

function flagFor(code: string): string {
  return COUNTRY_FLAGS[code] || "🌍";
}

const MICRO_COPY = ["stacking slices", "on a run", "going nuclear", "feeding the world", "no brakes", "in the oven", "full send"];

const HEADERS = [
  "🌍 Live Pizza Board",
  "🍕 Global Streaks",
  "🔥 Top Pizza Runs",
  "🌎 Pizza Leaders Right Now",
];

function generateMaskedId(id: string): string {
  return `…${id.slice(-3).toUpperCase()}`;
}

interface DisplayEntry {
  id: string;
  name: string;
  maskedId: string;
  flag: string;
  pizzas: number;
  microCopy: string | null;
  isUser: boolean;
  rank: number;
}

function buildDisplayEntries(
  result: SubmitScoreResult
): { entries: DisplayEntry[]; userRank: number } {
  const seen = new Set<string>();
  const entries: DisplayEntry[] = [];

  // Add top leaderboard entries
  result.leaderboard.forEach((p, i) => {
    if (seen.has(p.id)) return;
    seen.add(p.id);
    entries.push({
      id: p.id,
      name: p.leaderboard_name,
      maskedId: p.id === result.player.id ? "You" : generateMaskedId(p.id),
      flag: flagFor(p.country_code),
      pizzas: p.best_score,
      microCopy: Math.random() < 0.25 ? MICRO_COPY[Math.floor(Math.random() * MICRO_COPY.length)] : null,
      isUser: p.id === result.player.id,
      rank: i + 1,
    });
  });

  const userInTop = entries.some((e) => e.isUser);

  // If user not in top, add nearby + user
  if (!userInTop) {
    // Trim top list to 5 to leave room
    while (entries.length > 5) entries.pop();

    // Add nearby entries
    result.nearby.forEach((p) => {
      if (seen.has(p.id)) return;
      seen.add(p.id);
      const estimatedRank = result.rank + (p.best_score > result.player.best_score ? -1 : 1);
      entries.push({
        id: p.id,
        name: p.leaderboard_name,
        maskedId: generateMaskedId(p.id),
        flag: flagFor(p.country_code),
        pizzas: p.best_score,
        microCopy: null,
        isUser: false,
        rank: Math.max(1, estimatedRank),
      });
    });

    // Add user row
    if (!seen.has(result.player.id)) {
      entries.push({
        id: result.player.id,
        name: result.player.leaderboard_name,
        maskedId: "You",
        flag: flagFor(result.player.country_code),
        pizzas: result.player.best_score,
        microCopy: null,
        isUser: true,
        rank: result.rank,
      });
    }
  }

  // Trim to max 8
  while (entries.length > 8) entries.pop();

  return { entries, userRank: result.rank };
}

const StreakLeaderboard = () => {
  const { state, streakSummary } = usePizzaCounter();
  const [visible, setVisible] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [data, setData] = useState<{ entries: DisplayEntry[]; userRank: number } | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const seedRef = useRef(Date.now());
  const submittingRef = useRef(false);

  const shouldShow = state.phase === "summary" && streakSummary && streakSummary.pizzas >= 8;

  useEffect(() => {
    if (shouldShow && streakSummary && !submittingRef.current) {
      submittingRef.current = true;
      seedRef.current = Date.now();

      submitScore(streakSummary.pizzas, "normal")
        .then((result) => {
          const display = buildDisplayEntries(result);
          setData(display);
          setVisible(true);
          setCollapsed(false);

          dismissTimerRef.current = setTimeout(() => {
            setCollapsed(true);
          }, 10000);
        })
        .catch((err) => {
          console.error("Leaderboard submit failed:", err);
          // Silently fail — don't block the experience
        })
        .finally(() => {
          submittingRef.current = false;
        });

      return () => {
        if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      };
    } else if (state.phase === "idle") {
      setVisible(false);
      setCollapsed(false);
      setData(null);
    }
  }, [shouldShow, streakSummary, state.phase]);

  // Ticking numbers effect
  const [tickOffset, setTickOffset] = useState(0);
  useEffect(() => {
    if (!visible || collapsed) return;
    const interval = setInterval(() => {
      setTickOffset((prev) => prev + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, [visible, collapsed]);

  const header = HEADERS[seedRef.current % HEADERS.length];

  const handlePillClick = useCallback(() => {
    if (collapsed) {
      setCollapsed(false);
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = setTimeout(() => setCollapsed(true), 4000);
    }
  }, [collapsed]);

  if (!data) return null;

  const userInList = data.entries.some((e) => e.isUser && e.rank <= data.entries.filter((x) => !x.isUser || x.rank <= 10).length);

  return (
    <AnimatePresence>
      {visible && !collapsed && (
        <motion.div
          className="fixed z-[95] flex flex-col"
          style={{ bottom: "5.5rem", right: "1rem" }}
          initial={{ y: 40, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
        >
          <motion.div
            className="rounded-2xl border overflow-hidden"
            style={{
              background: "hsla(220, 25%, 10%, 0.92)",
              borderColor: "hsla(0, 0%, 100%, 0.08)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 8px 32px hsla(0, 0%, 0%, 0.4), 0 2px 8px hsla(0, 0%, 0%, 0.2)",
              minWidth: "270px",
              maxWidth: "310px",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center gap-2 px-3.5 py-2.5"
              style={{ borderBottom: "1px solid hsla(0, 0%, 100%, 0.06)" }}
            >
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: "hsl(140, 70%, 50%)" }}
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              />
              <span
                className="font-display font-bold text-sm tracking-wide"
                style={{ color: "hsla(0, 0%, 100%, 0.85)" }}
              >
                {header}
              </span>
            </div>

            {/* Entries */}
            <div className="flex flex-col px-1.5 py-1.5 gap-0.5">
              {data.entries.map((entry, i) => {
                const tick = entry.isUser ? 0 : (tickOffset + i) % 3 === 0 ? (i % 2 === 0 ? 1 : -1) : 0;
                const showSeparator = i > 0 && entry.rank - data.entries[i - 1].rank > 1;

                return (
                  <div key={entry.id}>
                    {showSeparator && (
                      <div
                        className="mx-2.5 my-1"
                        style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }}
                      />
                    )}
                    <motion.div
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                      style={{
                        background: entry.isUser ? "hsla(45, 90%, 55%, 0.12)" : "transparent",
                        borderLeft: entry.isUser
                          ? "2px solid hsla(45, 90%, 55%, 0.6)"
                          : "2px solid transparent",
                      }}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 + 0.1, duration: 0.25 }}
                    >
                      {/* Rank */}
                      <span
                        className="font-display font-bold text-[11px] tabular-nums w-4 text-right"
                        style={{ color: "hsla(0, 0%, 100%, 0.35)" }}
                      >
                        {entry.rank}
                      </span>

                      {/* Name + info */}
                      <div className="flex flex-col flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {entry.isUser && (
                            <span
                              className="text-[10px] font-bold px-1 py-px rounded"
                              style={{
                                background: "hsla(45, 90%, 55%, 0.25)",
                                color: "hsla(45, 90%, 65%, 1)",
                              }}
                            >
                              YOU
                            </span>
                          )}
                          <span
                            className="font-display text-xs font-semibold truncate"
                            style={{
                              color: entry.isUser
                                ? "hsla(45, 90%, 75%, 1)"
                                : "hsla(0, 0%, 100%, 0.75)",
                            }}
                          >
                            {entry.name}
                          </span>
                          <span className="text-[11px]">{entry.flag}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="text-[10px] font-body"
                            style={{ color: "hsla(0, 0%, 100%, 0.3)" }}
                          >
                            {entry.maskedId}
                          </span>
                          {entry.microCopy && (
                            <span
                              className="text-[10px] font-body italic"
                              style={{ color: "hsla(0, 0%, 100%, 0.2)" }}
                            >
                              {entry.microCopy}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Pizza count */}
                      <motion.span
                        className="font-display font-bold text-sm tabular-nums"
                        style={{
                          color: entry.isUser
                            ? "hsla(45, 90%, 70%, 1)"
                            : "hsla(0, 0%, 100%, 0.6)",
                        }}
                        animate={{ opacity: [1, tick ? 0.7 : 1, 1] }}
                        transition={{ duration: 0.3 }}
                      >
                        {(entry.pizzas + tick).toLocaleString()}
                      </motion.span>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Collapsed pill */}
      {visible && collapsed && (
        <motion.button
          className="fixed z-[95] rounded-full border px-3 py-1.5 cursor-pointer"
          style={{
            bottom: "5.5rem",
            right: "1rem",
            background: "hsla(220, 25%, 10%, 0.88)",
            borderColor: "hsla(0, 0%, 100%, 0.1)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 4px 16px hsla(0, 0%, 0%, 0.3)",
          }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.25 }}
          onClick={handlePillClick}
        >
          <span
            className="font-display font-bold text-xs"
            style={{ color: "hsla(0, 0%, 100%, 0.7)" }}
          >
            You're #{data.userRank} 🌍
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default StreakLeaderboard;

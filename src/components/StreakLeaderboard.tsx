import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useState, useEffect, useRef, useCallback } from "react";
import { submitScore, type ScoreSubmissionResult } from "@/lib/leaderboardApi";

const FLAGS: Record<string, string> = {
  US: "🇺🇸", GB: "🇬🇧", JP: "🇯🇵", DE: "🇩🇪", FR: "🇫🇷", BR: "🇧🇷", IN: "🇮🇳",
  KR: "🇰🇷", MX: "🇲🇽", AU: "🇦🇺", CA: "🇨🇦", IT: "🇮🇹", ES: "🇪🇸", NL: "🇳🇱",
  SE: "🇸🇪", NO: "🇳🇴", PL: "🇵🇱", TR: "🇹🇷", AR: "🇦🇷", CO: "🇨🇴", XX: "🌍",
};

const HEADERS = [
  "🌍 Live Pizza Board",
  "🍕 Global Streaks",
  "🔥 Top Pizza Runs",
  "🌎 Pizza Leaders Right Now",
];

function maskedSuffix(id: string): string {
  const short = id.replace(/-/g, "").slice(-4).toUpperCase();
  return `…${short}`;
}

interface DisplayEntry {
  id: string;
  name: string;
  maskedId: string;
  flag: string;
  score: number;
  rank: number;
  isUser: boolean;
  isSeparator?: boolean;
}

function buildDisplayEntries(
  result: ScoreSubmissionResult
): { entries: DisplayEntry[]; userRank: number } {
  const playerId = result.player.id;
  const entries: DisplayEntry[] = [];

  result.top.forEach((e, i) => {
    entries.push({
      id: e.id,
      name: e.leaderboard_name,
      maskedId: e.id === playerId ? "You" : maskedSuffix(e.id),
      flag: FLAGS[e.country_code || "XX"] || "🌍",
      score: e.best_score,
      rank: i + 1,
      isUser: e.id === playerId,
    });
  });

  const userInTop = entries.some(e => e.isUser);

  if (!userInTop) {
    entries.push({
      id: "__sep__", name: "", maskedId: "", flag: "", score: 0, rank: 0, isUser: false, isSeparator: true,
    });

    // Collect nearby + user into one sorted block
    const nearbyBlock = result.nearby
      .filter(e => e.id !== playerId)
      .map(e => ({
        id: e.id,
        name: e.leaderboard_name,
        maskedId: maskedSuffix(e.id),
        flag: FLAGS[e.country_code || "XX"] || "🌍",
        score: e.best_score,
        rank: 0,
        isUser: false,
      }));

    nearbyBlock.push({
      id: playerId,
      name: result.player.leaderboard_name,
      maskedId: "You",
      flag: FLAGS[result.player.country_code || "XX"] || "🌍",
      score: result.player.best_score,
      rank: result.rank,
      isUser: true,
    });

    nearbyBlock.sort((a, b) => b.score - a.score);

    // Assign approximate ranks relative to user's known rank
    const userIdx = nearbyBlock.findIndex(e => e.isUser);
    nearbyBlock.forEach((e, i) => {
      if (!e.isUser) {
        e.rank = result.rank - (userIdx - i);
      }
    });

    entries.push(...nearbyBlock);
  }

  return { entries, userRank: result.rank };
}

const StreakLeaderboard = () => {
  const { state, streakSummary } = usePizzaCounter();
  const [visible, setVisible] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [displayData, setDisplayData] = useState<{ entries: DisplayEntry[]; userRank: number } | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const seedRef = useRef(Date.now());
  const submittedRef = useRef(false);

  const shouldShow = state.phase === "summary" && streakSummary && streakSummary.pizzas >= 8;

  useEffect(() => {
    if (shouldShow && streakSummary && !submittedRef.current) {
      submittedRef.current = true;
      seedRef.current = Date.now();

      submitScore(streakSummary.pizzas)
        .then((result) => {
          setDisplayData(buildDisplayEntries(result));
          setVisible(true);
          setCollapsed(false);
          dismissTimerRef.current = setTimeout(() => setCollapsed(true), 12000);
        })
        .catch((err) => {
          console.error("Leaderboard submit failed:", err);
        });

      return () => {
        if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      };
    } else if (state.phase === "idle" || state.phase === "active") {
      if (state.phase === "idle") {
        setVisible(false);
        setCollapsed(false);
        setDisplayData(null);
      }
      submittedRef.current = false;
    }
  }, [shouldShow, streakSummary, state.phase]);

  const [tickOffset, setTickOffset] = useState(0);
  useEffect(() => {
    if (!visible || collapsed) return;
    const interval = setInterval(() => setTickOffset(prev => prev + 1), 2000);
    return () => clearInterval(interval);
  }, [visible, collapsed]);

  const header = HEADERS[seedRef.current % HEADERS.length];

  const handlePillClick = useCallback(() => {
    if (collapsed) {
      setCollapsed(false);
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = setTimeout(() => setCollapsed(true), 6000);
    }
  }, [collapsed]);

  if (!displayData) return null;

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
              {displayData.entries.map((entry, i) => {
                if (entry.isSeparator) {
                  return (
                    <div
                      key="sep"
                      className="mx-2.5 my-1"
                      style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }}
                    />
                  );
                }

                const tick = entry.isUser ? 0 : ((tickOffset + i) % 3 === 0 ? (i % 2 === 0 ? 1 : -1) : 0);

                return (
                  <motion.div
                    key={entry.id}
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

                    {/* Name + masked ID */}
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {entry.isUser && (
                          <span className="text-[10px] font-bold px-1 py-px rounded" style={{ background: "hsla(45, 90%, 55%, 0.25)", color: "hsla(45, 90%, 65%, 1)" }}>
                            YOU
                          </span>
                        )}
                        <span
                          className="font-display text-xs font-semibold truncate"
                          style={{ color: entry.isUser ? "hsla(45, 90%, 75%, 1)" : "hsla(0, 0%, 100%, 0.75)" }}
                        >
                          {entry.name}
                        </span>
                        <span className="text-[11px]">{entry.flag}</span>
                      </div>
                      <span
                        className="text-[10px] font-body"
                        style={{ color: "hsla(0, 0%, 100%, 0.3)" }}
                      >
                        {entry.maskedId}
                      </span>
                    </div>

                    {/* Score */}
                    <motion.span
                      className="font-display font-bold text-sm tabular-nums"
                      style={{ color: entry.isUser ? "hsla(45, 90%, 70%, 1)" : "hsla(0, 0%, 100%, 0.6)" }}
                      animate={{ opacity: [1, tick ? 0.7 : 1, 1] }}
                      transition={{ duration: 0.3 }}
                    >
                      {(entry.score + tick).toLocaleString()}
                    </motion.span>
                  </motion.div>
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
            You're #{displayData.userRank} 🌍
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default StreakLeaderboard;

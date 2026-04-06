import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useState, useEffect, useRef, useCallback } from "react";
import { submitScore, type ScoreSubmissionResult } from "@/lib/leaderboardApi";
import { ChevronUp, ChevronDown, Trophy } from "lucide-react";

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
): { entries: DisplayEntry[]; userRank: number; top3: DisplayEntry[]; userEntry: DisplayEntry } {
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

  let userEntry: DisplayEntry;

  if (!userInTop) {
    entries.push({
      id: "__sep__", name: "", maskedId: "", flag: "", score: 0, rank: 0, isUser: false, isSeparator: true,
    });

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

    userEntry = {
      id: playerId,
      name: result.player.leaderboard_name,
      maskedId: "You",
      flag: FLAGS[result.player.country_code || "XX"] || "🌍",
      score: result.player.best_score,
      rank: result.rank,
      isUser: true,
    };
    nearbyBlock.push(userEntry);

    nearbyBlock.sort((a, b) => b.score - a.score);

    const userIdx = nearbyBlock.findIndex(e => e.isUser);
    nearbyBlock.forEach((e, i) => {
      if (!e.isUser) {
        e.rank = result.rank - (userIdx - i);
      }
    });

    entries.push(...nearbyBlock);
  } else {
    userEntry = entries.find(e => e.isUser)!;
  }

  const top3 = entries.filter(e => !e.isSeparator).slice(0, 3);

  return { entries, userRank: result.rank, top3, userEntry };
}

/* ── Compact Row ── */
const CompactRow = ({ entry, index }: { entry: DisplayEntry; index: number }) => {
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <motion.div
      className="flex items-center gap-2 px-2 py-1 rounded-lg"
      style={{
        background: entry.isUser ? "hsla(45, 90%, 55%, 0.12)" : "transparent",
      }}
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 + 0.05, duration: 0.2 }}
    >
      <span className="text-xs w-5 text-center">
        {entry.rank <= 3 ? medals[entry.rank - 1] : entry.rank}
      </span>
      <span className="text-[11px]">{entry.flag}</span>
      <span
        className="font-display text-xs font-semibold truncate flex-1"
        style={{ color: entry.isUser ? "hsla(45, 90%, 75%, 1)" : "hsla(0, 0%, 100%, 0.75)" }}
      >
        {entry.isUser ? "You" : entry.name}
      </span>
      <span
        className="font-display font-bold text-xs tabular-nums"
        style={{ color: entry.isUser ? "hsla(45, 90%, 70%, 1)" : "hsla(0, 0%, 100%, 0.55)" }}
      >
        {entry.score.toLocaleString()}
      </span>
    </motion.div>
  );
};

/* ── Full Row (expanded view) ── */
const FullRow = ({ entry, index }: { entry: DisplayEntry; index: number }) => (
  <motion.div
    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
    style={{
      background: entry.isUser ? "hsla(45, 90%, 55%, 0.12)" : "transparent",
      borderLeft: entry.isUser ? "2px solid hsla(45, 90%, 55%, 0.6)" : "2px solid transparent",
    }}
    initial={{ opacity: 0, x: 10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.04 + 0.05, duration: 0.2 }}
  >
    <span
      className="font-display font-bold text-[11px] tabular-nums w-5 text-right"
      style={{ color: "hsla(0, 0%, 100%, 0.35)" }}
    >
      {entry.rank}
    </span>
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
      <span className="text-[10px] font-body" style={{ color: "hsla(0, 0%, 100%, 0.3)" }}>
        {entry.maskedId}
      </span>
    </div>
    <span
      className="font-display font-bold text-sm tabular-nums"
      style={{ color: entry.isUser ? "hsla(45, 90%, 70%, 1)" : "hsla(0, 0%, 100%, 0.6)" }}
    >
      {entry.score.toLocaleString()}
    </span>
  </motion.div>
);

/* ── Main Component ── */
const StreakLeaderboard = () => {
  const { state, streakSummary } = usePizzaCounter();
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [displayData, setDisplayData] = useState<ReturnType<typeof buildDisplayEntries> | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const seedRef = useRef(Date.now());
  const submittedRef = useRef(false);

  // Only show when streak is TRULY over (isFinal flag)
  const shouldShow = state.phase === "summary" && streakSummary && streakSummary.pizzas >= 8 && streakSummary.isFinal === true;

  useEffect(() => {
    if (shouldShow && streakSummary && !submittedRef.current) {
      submittedRef.current = true;
      seedRef.current = Date.now();

      submitScore(streakSummary.pizzas)
        .then((result) => {
          setDisplayData(buildDisplayEntries(result));
          setVisible(true);
          setExpanded(false);
        })
        .catch((err) => {
          console.error("Leaderboard submit failed:", err);
        });
    } else if (state.phase === "idle" || state.phase === "active") {
      if (state.phase === "idle") {
        setVisible(false);
        setExpanded(false);
        setDisplayData(null);
      }
      submittedRef.current = false;
    }
  }, [shouldShow, streakSummary, state.phase]);

  const header = HEADERS[seedRef.current % HEADERS.length];

  const toggleExpand = useCallback(() => {
    setExpanded(prev => !prev);
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
  }, []);

  if (!displayData || !visible) return null;

  const { top3, userEntry, entries, userRank } = displayData;
  const userInTop3 = top3.some(e => e.isUser);

  return (
    <AnimatePresence mode="wait">
      {!expanded ? (
        /* ── Compact Card: Top 3 + User ── */
        <motion.div
          key="compact"
          className="fixed z-[95] flex flex-col cursor-pointer"
          style={{ bottom: "5.5rem", right: "1rem" }}
          initial={{ y: 40, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
          onClick={toggleExpand}
        >
          <motion.div
            className="rounded-2xl border overflow-hidden"
            style={{
              background: "hsla(220, 25%, 10%, 0.92)",
              borderColor: "hsla(0, 0%, 100%, 0.08)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 8px 32px hsla(0, 0%, 0%, 0.4), 0 2px 8px hsla(0, 0%, 0%, 0.2)",
              minWidth: "220px",
              maxWidth: "260px",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-3 py-2"
              style={{ borderBottom: "1px solid hsla(0, 0%, 100%, 0.06)" }}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "hsl(140, 70%, 50%)" }}
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <span className="font-display font-bold text-[11px] tracking-wide" style={{ color: "hsla(0, 0%, 100%, 0.85)" }}>
                  {header}
                </span>
              </div>
              <ChevronUp className="w-3.5 h-3.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }} />
            </div>

            {/* Top 3 */}
            <div className="flex flex-col px-1 py-1 gap-0.5">
              {top3.map((entry, i) => (
                <CompactRow key={entry.id} entry={entry} index={i} />
              ))}

              {/* User placement if not in top 3 */}
              {!userInTop3 && (
                <>
                  <div className="mx-2 my-0.5" style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }} />
                  <CompactRow entry={userEntry} index={3} />
                </>
              )}
            </div>

            {/* Tap hint */}
            <div className="px-3 py-1.5 text-center" style={{ borderTop: "1px solid hsla(0, 0%, 100%, 0.04)" }}>
              <span className="text-[10px] font-body" style={{ color: "hsla(0, 0%, 100%, 0.3)" }}>
                Tap to see full leaderboard
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        /* ── Expanded Card: Full scrollable leaderboard ── */
        <motion.div
          key="expanded"
          className="fixed z-[95] flex flex-col"
          style={{ bottom: "5.5rem", right: "1rem" }}
          initial={{ y: 20, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 350, damping: 28 }}
        >
          <motion.div
            className="rounded-2xl border overflow-hidden flex flex-col"
            style={{
              background: "hsla(220, 25%, 10%, 0.95)",
              borderColor: "hsla(0, 0%, 100%, 0.08)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 12px 48px hsla(0, 0%, 0%, 0.5), 0 4px 12px hsla(0, 0%, 0%, 0.3)",
              minWidth: "280px",
              maxWidth: "320px",
              maxHeight: "420px",
            }}
          >
            {/* Header */}
            <button
              className="flex items-center justify-between px-3.5 py-2.5 w-full cursor-pointer"
              style={{ borderBottom: "1px solid hsla(0, 0%, 100%, 0.06)" }}
              onClick={toggleExpand}
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-3.5 h-3.5" style={{ color: "hsla(45, 90%, 65%, 0.9)" }} />
                <span className="font-display font-bold text-sm tracking-wide" style={{ color: "hsla(0, 0%, 100%, 0.85)" }}>
                  {header}
                </span>
              </div>
              <ChevronDown className="w-4 h-4" style={{ color: "hsla(0, 0%, 100%, 0.4)" }} />
            </button>

            {/* Scrollable entries */}
            <div
              className="flex flex-col px-1.5 py-1.5 gap-0.5 overflow-y-auto"
              style={{ maxHeight: "340px" }}
            >
              {entries.map((entry, i) => {
                if (entry.isSeparator) {
                  return (
                    <div
                      key="sep"
                      className="mx-2.5 my-1"
                      style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }}
                    />
                  );
                }
                return <FullRow key={entry.id} entry={entry} index={i} />;
              })}
            </div>

            {/* User rank footer */}
            <div
              className="px-3 py-2 text-center"
              style={{ borderTop: "1px solid hsla(0, 0%, 100%, 0.06)" }}
            >
              <span className="font-display font-bold text-xs" style={{ color: "hsla(45, 90%, 65%, 0.9)" }}>
                You're #{userRank} 🌍
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StreakLeaderboard;

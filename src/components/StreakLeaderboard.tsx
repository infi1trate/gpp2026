import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useModalSlot } from "@/contexts/ModalOrchestratorContext";
import { useState, useEffect, useRef, useCallback } from "react";
import { submitScore, type ScoreSubmissionResult } from "@/lib/leaderboardApi";
import { ChevronUp, ChevronDown, Trophy } from "lucide-react";
import CircleFlag from "@/components/ui/CircleFlag";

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

/* ── Shared card animation config ── */
const CARD_ANIM = {
  initial: { y: 20, opacity: 0, scale: 0.96 },
  animate: { y: 0, opacity: 1, scale: 1 },
  exit: { y: 12, opacity: 0, scale: 0.96 },
  transition: { duration: 0.26, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

const CARD_STYLE_DARK = {
  borderRadius: "var(--radius-modal)",
  background: "hsla(220, 20%, 12%, 0.88)",
  backdropFilter: "blur(28px)",
  WebkitBackdropFilter: "blur(28px)",
  border: "1px solid hsla(0, 0%, 100%, 0.06)",
  boxShadow: "var(--glass-shadow)",
  padding: "6px",
} as const;

const INNER_STYLE_DARK = {
  borderRadius: "var(--radius-modal-inner)",
  background: "hsla(0, 0%, 100%, 0.04)",
  border: "1px solid hsla(0, 0%, 100%, 0.06)",
} as const;

/* ── Compact Row ── */
const CompactRow = ({ entry, index }: { entry: DisplayEntry; index: number }) => {
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <motion.div
      className="flex items-center gap-2.5 px-3 py-2 rounded-2xl"
      style={{
        background: entry.isUser ? "hsla(45, 90%, 55%, 0.1)" : "transparent",
        boxShadow: entry.isUser ? "0 0 12px hsla(45, 90%, 55%, 0.08), inset 0 0 0 1px hsla(45, 90%, 55%, 0.12)" : "none",
      }}
      initial={{ opacity: 0, y: 6, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.07 + 0.08, duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] as const }}
    >
      <span className="text-sm w-5 text-center">
        {entry.rank <= 3 ? medals[entry.rank - 1] : <span className="font-data text-[11px]" style={{ color: "hsla(0,0%,100%,0.35)" }}>{entry.rank}</span>}
      </span>
      <CircleFlag flag={entry.flag} size={14} />
      <span
        className="font-display text-[13px] font-semibold truncate flex-1"
        style={{ color: entry.isUser ? "hsla(45, 90%, 80%, 1)" : "hsla(0, 0%, 100%, 0.7)" }}
      >
        {entry.isUser ? "You" : entry.name}
      </span>
      <span
        className="font-data-lg text-[14px]"
        style={{ color: entry.isUser ? "hsla(45, 90%, 72%, 1)" : "hsla(0, 0%, 100%, 0.5)" }}
      >
        {entry.score.toLocaleString()}
      </span>
    </motion.div>
  );
};

/* ── Full Row (expanded view) ── */
const FullRow = ({ entry, index }: { entry: DisplayEntry; index: number }) => (
  <motion.div
    className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl"
    style={{
      background: entry.isUser ? "hsla(45, 90%, 55%, 0.1)" : "transparent",
      boxShadow: entry.isUser
        ? "0 0 16px hsla(45, 90%, 55%, 0.1), inset 0 0 0 1px hsla(45, 90%, 55%, 0.15)"
        : "none",
    }}
    initial={{ opacity: 0, y: 8, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ delay: index * 0.05 + 0.06, duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }}
  >
    <span
      className="font-data text-[12px] w-6 text-right"
      style={{ color: "hsla(0, 0%, 100%, 0.3)" }}
    >
      {entry.rank}
    </span>
    <div className="flex flex-col flex-1 min-w-0">
      <div className="flex items-center gap-1.5">
        {entry.isUser && (
          <span
            className="text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider"
            style={{ background: "hsla(45, 90%, 55%, 0.2)", color: "hsla(45, 90%, 70%, 1)" }}
          >
            You
          </span>
        )}
        <span
          className="font-display text-[13px] font-semibold truncate"
          style={{ color: entry.isUser ? "hsla(45, 90%, 80%, 1)" : "hsla(0, 0%, 100%, 0.7)" }}
        >
          {entry.name}
        </span>
        <CircleFlag flag={entry.flag} size={14} />
      </div>
      <span className="text-[10px] font-body" style={{ color: "hsla(0, 0%, 100%, 0.25)" }}>
        {entry.maskedId}
      </span>
    </div>
    <span
      className="font-data-lg text-sm"
      style={{ color: entry.isUser ? "hsla(45, 90%, 72%, 1)" : "hsla(0, 0%, 100%, 0.5)" }}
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

  // Register with modal orchestrator — P2 contextual
  const wantsToShow = !!(displayData && visible);
  const isOrchestratorVisible = useModalSlot("leaderboard", 2, wantsToShow);

  const header = HEADERS[seedRef.current % HEADERS.length];

  const toggleExpand = useCallback(() => {
    setExpanded(prev => !prev);
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
  }, []);

  if (!isOrchestratorVisible || !displayData) return null;

  const { top3, userEntry, entries, userRank } = displayData;
  const userInTop3 = top3.some(e => e.isUser);

  return (
    <AnimatePresence mode="wait">
      {!expanded ? (
        /* ── Compact Card ── */
        <motion.div
          key="compact"
          className="fixed z-[95] flex flex-col cursor-pointer"
          style={{ bottom: "5.5rem", right: "1rem" }}
          {...CARD_ANIM}
          onClick={toggleExpand}
        >
          <div className="overflow-hidden" style={{ ...CARD_STYLE_DARK, minWidth: "220px", maxWidth: "260px" }}>
           <div style={INNER_STYLE_DARK}>
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-2.5"
              style={{ borderBottom: "1px solid hsla(0, 0%, 100%, 0.06)" }}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: "hsl(140, 70%, 50%)" }}
                  animate={{ opacity: [1, 0.4, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
                <span className="font-hub-display font-bold text-[11px] tracking-wide" style={{ color: "hsla(0, 0%, 100%, 0.85)" }}>
                  {header}
                </span>
              </div>
              <ChevronUp className="w-3.5 h-3.5" style={{ color: "hsla(0, 0%, 100%, 0.4)" }} />
            </div>

            {/* Top 3 */}
            <div className="flex flex-col px-1.5 py-1.5 gap-0.5">
              {top3.map((entry, i) => (
                <CompactRow key={entry.id} entry={entry} index={i} />
              ))}

              {!userInTop3 && (
                <>
                  <div className="mx-3 my-1" style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }} />
                  <CompactRow entry={userEntry} index={3} />
                </>
              )}
            </div>

            {/* Tap hint */}
            <div className="px-4 py-2 text-center" style={{ borderTop: "1px solid hsla(0, 0%, 100%, 0.04)" }}>
              <span className="text-[10px] font-display tracking-wide" style={{ color: "hsla(0, 0%, 100%, 0.3)" }}>
                Tap to see full leaderboard
              </span>
            </div>
           </div>
          </div>
        </motion.div>
      ) : (
        /* ── Expanded Card ── */
        <motion.div
          key="expanded"
          className="fixed z-[95] flex flex-col"
          style={{ bottom: "5.5rem", right: "1rem" }}
          {...CARD_ANIM}
        >
          <div
            className="overflow-hidden flex flex-col"
            style={{ ...CARD_STYLE_DARK, minWidth: "280px", maxWidth: "320px", maxHeight: "420px" }}
          >
           <div className="flex flex-col overflow-hidden" style={{ ...INNER_STYLE_DARK, maxHeight: "408px" }}>
            {/* Header */}
            <button
              className="flex items-center justify-between px-4 py-3 w-full cursor-pointer"
              style={{ borderBottom: "1px solid hsla(0, 0%, 100%, 0.06)" }}
              onClick={toggleExpand}
            >
              <div className="flex items-center gap-2">
                <Trophy className="w-3.5 h-3.5" style={{ color: "hsla(45, 90%, 65%, 0.9)" }} />
                <span className="font-hub-display font-bold text-sm tracking-wide" style={{ color: "hsla(0, 0%, 100%, 0.85)" }}>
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
                      className="mx-3 my-1.5"
                      style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }}
                    />
                  );
                }
                return <FullRow key={entry.id} entry={entry} index={i} />;
              })}
            </div>

            {/* User rank footer */}
            <div
              className="px-4 py-2.5 text-center"
              style={{ borderTop: "1px solid hsla(0, 0%, 100%, 0.06)" }}
            >
              <span className="font-data-lg text-xs" style={{ color: "hsla(45, 90%, 65%, 0.9)" }}>
                You're #{userRank} 🌍
              </span>
            </div>
           </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StreakLeaderboard;

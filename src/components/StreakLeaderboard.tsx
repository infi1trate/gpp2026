import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useState, useEffect, useRef, useCallback } from "react";

/* ── Name generation ── */
const DESCRIPTORS = [
  "Cheesy", "Saucy", "Crispy", "Spicy", "Extra",
  "Turbo", "Mega", "Ultra", "Supreme",
  "Sneaky", "Chaotic", "Lucky", "Greedy",
  "Cosmic", "Phantom", "Mystic", "Ancient",
  "Based", "Cursed", "Glitched",
];

const NOUNS = [
  "Slice", "Crust", "Dough", "Oven", "Cheese", "Pepperoni",
  "Wizard", "Goblin", "Pirate", "Oracle", "Beast",
  "Alien", "Droid", "Signal", "Entity",
  "Bandit", "Thief", "Gremlin",
];

const FLAGS = ["🇺🇸", "🇬🇧", "🇯🇵", "🇩🇪", "🇫🇷", "🇧🇷", "🇮🇳", "🇰🇷", "🇲🇽", "🇦🇺", "🇨🇦", "🇮🇹", "🇪🇸", "🇳🇱", "🇸🇪", "🇳🇴", "🇵🇱", "🇹🇷", "🇦🇷", "🇨🇴"];

const MICRO_COPY = ["stacking slices", "on a run", "going nuclear", "feeding the world", "no brakes", "in the oven", "full send"];

const HEADERS = [
  "🌍 Live Pizza Board",
  "🍕 Global Streaks",
  "🔥 Top Pizza Runs",
  "🌎 Pizza Leaders Right Now",
];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

function generateMaskedId(rng: () => number): string {
  const hex = Math.floor(rng() * 0xFFF).toString(16).toUpperCase().padStart(3, "0");
  const formats = [`…${hex}`, `•••${hex.slice(-2)}`, `x${hex}`];
  return formats[Math.floor(rng() * formats.length)];
}

interface LeaderEntry {
  id: number;
  name: string;
  maskedId: string;
  flag: string;
  pizzas: number;
  microCopy: string | null;
  isUser: boolean;
}

function generateLeaderboard(userPizzas: number, seed: number): { entries: LeaderEntry[]; userRank: number } {
  const rng = seededRandom(seed);
  const count = 6 + Math.floor(rng() * 3); // 6-8

  // Generate fake scores distributed around user's score
  const fakeScores: number[] = [];
  for (let i = 0; i < count; i++) {
    const base = userPizzas * (0.3 + rng() * 2.5);
    fakeScores.push(Math.max(5, Math.round(base + rng() * 100)));
  }
  fakeScores.sort((a, b) => b - a);

  // Determine user rank
  let userRank = fakeScores.findIndex(s => userPizzas >= s);
  if (userRank === -1) userRank = fakeScores.length;

  // Build used-name tracker to avoid repeats
  const usedNames = new Set<string>();

  const generateUniqueName = (): string => {
    for (let attempt = 0; attempt < 20; attempt++) {
      const d = DESCRIPTORS[Math.floor(rng() * DESCRIPTORS.length)];
      const n = NOUNS[Math.floor(rng() * NOUNS.length)];
      const name = `${d} ${n}`;
      if (!usedNames.has(name)) {
        usedNames.add(name);
        return name;
      }
    }
    return `Pizza ${Math.floor(rng() * 999)}`;
  };

  const entries: LeaderEntry[] = fakeScores.map((score, i) => ({
    id: i,
    name: generateUniqueName(),
    maskedId: generateMaskedId(rng),
    flag: FLAGS[Math.floor(rng() * FLAGS.length)],
    pizzas: score,
    microCopy: rng() < 0.25 ? MICRO_COPY[Math.floor(rng() * MICRO_COPY.length)] : null,
    isUser: false,
  }));

  // Insert user
  const userName = generateUniqueName();
  const userEntry: LeaderEntry = {
    id: 99,
    name: userName,
    maskedId: "You",
    flag: "🇺🇸",
    pizzas: userPizzas,
    microCopy: null,
    isUser: true,
  };

  // If user is in top list, insert at rank
  if (userRank < entries.length) {
    entries.splice(userRank, 0, userEntry);
    // Trim to 7
    while (entries.length > 7) entries.pop();
  }

  return { entries, userRank: userRank + 1 };
}

const StreakLeaderboard = () => {
  const { state, streakSummary } = usePizzaCounter();
  const [visible, setVisible] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [data, setData] = useState<{ entries: LeaderEntry[]; userRank: number } | null>(null);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const seedRef = useRef(Date.now());

  // Trigger on summary phase
  const shouldShow = state.phase === "summary" && streakSummary && streakSummary.pizzas >= 8;

  useEffect(() => {
    if (shouldShow && streakSummary) {
      seedRef.current = Date.now();
      setData(generateLeaderboard(streakSummary.pizzas, seedRef.current));
      setVisible(true);
      setCollapsed(false);

      // Auto-collapse after 5s
      dismissTimerRef.current = setTimeout(() => {
        setCollapsed(true);
      }, 10000);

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
      setTickOffset(prev => prev + 1);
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

  const userInList = data.entries.some(e => e.isUser);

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
                const tick = entry.isUser ? 0 : ((tickOffset + i) % 3 === 0 ? (i % 2 === 0 ? 1 : -1) : 0);
                return (
                  <motion.div
                    key={entry.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                    style={{
                      background: entry.isUser
                        ? "hsla(45, 90%, 55%, 0.12)"
                        : "transparent",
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
                      {i + 1}
                    </span>

                    {/* Name + info */}
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {entry.isUser && (
                          <span className="text-[10px] font-bold px-1 py-px rounded" style={{ background: "hsla(45, 90%, 55%, 0.25)", color: "hsla(45, 90%, 65%, 1)" }}>
                            YOU
                          </span>
                        )}
                        <span
                          className="font-display text-[11px] font-semibold truncate"
                          style={{ color: entry.isUser ? "hsla(45, 90%, 75%, 1)" : "hsla(0, 0%, 100%, 0.75)" }}
                        >
                          {entry.name}
                        </span>
                        <span className="text-[10px]">{entry.flag}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="text-[9px] font-body"
                          style={{ color: "hsla(0, 0%, 100%, 0.3)" }}
                        >
                          {entry.maskedId}
                        </span>
                        {entry.microCopy && (
                          <span
                            className="text-[9px] font-body italic"
                            style={{ color: "hsla(0, 0%, 100%, 0.2)" }}
                          >
                            {entry.microCopy}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Pizza count */}
                    <motion.span
                      className="font-display font-bold text-xs tabular-nums"
                      style={{ color: entry.isUser ? "hsla(45, 90%, 70%, 1)" : "hsla(0, 0%, 100%, 0.6)" }}
                      animate={{ opacity: [1, tick ? 0.7 : 1, 1] }}
                      transition={{ duration: 0.3 }}
                    >
                      {(entry.pizzas + tick).toLocaleString()}
                    </motion.span>
                  </motion.div>
                );
              })}

              {/* User row if not in top list */}
              {!userInList && (
                <>
                  <div
                    className="mx-2.5 my-1"
                    style={{ borderTop: "1px dashed hsla(0, 0%, 100%, 0.1)" }}
                  />
                  <motion.div
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                    style={{
                      background: "hsla(45, 90%, 55%, 0.12)",
                      borderLeft: "2px solid hsla(45, 90%, 55%, 0.6)",
                    }}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5, duration: 0.25 }}
                  >
                    <span
                      className="font-display font-bold text-[10px] tabular-nums w-4 text-right"
                      style={{ color: "hsla(0, 0%, 100%, 0.35)" }}
                    >
                      {data.userRank}
                    </span>
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="text-[9px] font-bold px-1 py-px rounded" style={{ background: "hsla(45, 90%, 55%, 0.25)", color: "hsla(45, 90%, 65%, 1)" }}>
                        YOU
                      </span>
                      <span
                        className="text-[10px]"
                      >
                        👉
                      </span>
                      <span
                        className="font-display text-[11px] font-semibold"
                        style={{ color: "hsla(45, 90%, 75%, 1)" }}
                      >
                        {data.entries.find(e => e.isUser)?.name ?? "Pizza Runner"}
                      </span>
                      <span className="text-[10px]">🇺🇸</span>
                    </div>
                    <span
                      className="font-display font-bold text-xs tabular-nums"
                      style={{ color: "hsla(45, 90%, 70%, 1)" }}
                    >
                      {streakSummary?.pizzas.toLocaleString()}
                    </span>
                  </motion.div>
                </>
              )}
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
            className="font-display font-bold text-[11px]"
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

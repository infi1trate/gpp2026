import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";
import { toast } from "sonner";

// ── Explicit game states ──
export type GameState =
  | "hero_default"
  | "bonus_blast_intro"
  | "bonus_blast_active"
  | "bonus_blast_outro"
  | "skydrop_intro"
  | "skydrop_active"
  | "skydrop_score"
  | "skydrop_outro";

type Phase = "idle" | "active" | "celebrating" | "summary" | "share" | "blast-announce" | "blast-active" | "blast-summary";

interface PizzaCounterState {
  count: number;
  phase: Phase;
}

interface StreakSummary {
  pizzas: number;
  title: string;
  globalTotal: number;
  isFinal?: boolean;
}

// ── Milestone info exposed to UI ──
export interface MilestoneInfo {
  nextMilestone: number | null;
  nextBonusType: "bonusBlast" | "skyDrop" | null;
  progress: number; // 0→1
  label: string;
  almostReady: boolean;
}

interface PizzaCounterContextValue {
  state: PizzaCounterState;
  increment: (amount?: number) => void;
  hasParticipated: boolean;
  globalCount: number;
  streakSummary: StreakSummary | null;
  dismissShare: () => void;
  milestoneProgress: number;
  milestoneInfo: MilestoneInfo;
  isMilestoneStreak: boolean;
  selectedCitySlug: string | null;
  setSelectedCitySlug: (slug: string | null) => void;
  blastRoundActive: boolean;
  endBlastRound: (blastPizzas: number) => void;
  endSkyDrop: (skyDropPizzas: number) => void;
  pinActivityLevel: "idle" | "active" | "burst";
  blastState: GameState;
  frozenComboCount: number;
  skydropUsed: boolean;
  lifetimePizzas: number;
  totalPizzas: number;
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

// ── Milestone thresholds ──
const BLAST_MILESTONES = [1_000, 4_000, 15_000, 30_000, 50_000, 100_000];
const SKYDROP_THRESHOLD = 8_000;
const ALL_MILESTONES_SORTED = [...BLAST_MILESTONES, SKYDROP_THRESHOLD].sort((a, b) => a - b);
// Result: [1000, 4000, 8000, 15000, 30000, 50000, 100000]

const SHARE_THRESHOLD = 40;
const SIMULATED_BASE = 847_293;
const LAUNCH_DATE = new Date("2026-03-15").getTime();

function getSimulatedGlobal(userTotal: number): number {
  const hoursSinceLaunch = Math.max(0, (Date.now() - LAUNCH_DATE) / 3_600_000);
  return SIMULATED_BASE + Math.floor(hoursSinceLaunch * 12) + userTotal;
}

function getStreakTitle(pizzas: number): string {
  if (pizzas >= 500) return "Global Pizza Party Mode 🌍";
  if (pizzas >= 200) return "Pizza Distributor 🚀";
  if (pizzas >= 100) return "Feeding the City 🏙️";
  if (pizzas >= 40) return "Running the Route 🍕";
  if (pizzas >= 16) return "Feeding the Block 🔥";
  return "Warming Up the Oven 🫕";
}

// ── Centralized milestone logic ──
function getValidMilestones(skydropUsed: boolean): number[] {
  if (skydropUsed) return BLAST_MILESTONES;
  return ALL_MILESTONES_SORTED;
}

function getMilestoneInfo(total: number, claimed: Set<number>, skydropUsed: boolean): MilestoneInfo {
  const valid = getValidMilestones(skydropUsed);
  let nextMilestone: number | null = null;
  for (const m of valid) {
    if (m > total && !claimed.has(m)) {
      nextMilestone = m;
      break;
    }
  }

  if (nextMilestone === null) {
    return { nextMilestone: null, nextBonusType: null, progress: 0, label: "", almostReady: false };
  }

  const nextBonusType: "bonusBlast" | "skyDrop" = (nextMilestone === SKYDROP_THRESHOLD && !skydropUsed) ? "skyDrop" : "bonusBlast";

  // Find prev milestone (the largest milestone <= total, or 0)
  let prev = 0;
  for (const m of valid) {
    if (m <= total) prev = m;
  }

  const range = nextMilestone - prev;
  const progress = range > 0 ? Math.min((total - prev) / range, 1) : 0;
  const almostReady = progress >= 0.85;

  let label: string;
  if (almostReady) {
    label = nextBonusType === "skyDrop" ? "Sky Drop almost ready" : "Bonus almost ready";
  } else {
    label = nextBonusType === "skyDrop"
      ? `Sky Drop at ${nextMilestone.toLocaleString()}`
      : `Next bonus at ${nextMilestone.toLocaleString()}`;
  }

  return { nextMilestone, nextBonusType, progress, label, almostReady };
}

/** Find milestones crossed between prev and next (blast only, since skydrop is handled separately) */
function findCrossedBlastMilestones(prevTotal: number, newTotal: number, claimed: Set<number>): number[] {
  return BLAST_MILESTONES.filter(m => prevTotal < m && newTotal >= m && !claimed.has(m));
}

// ── Persistence (lifetime total only) ──
const STORAGE_KEY = "gpp_user_pizza_total";

function loadUserTotal(): number {
  try { return parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10) || 0; } catch { return 0; }
}
function saveUserTotal(total: number) {
  try { localStorage.setItem(STORAGE_KEY, String(total)); } catch {}
}

// ── Debug logger ──
function debugLog(event: string, data?: Record<string, unknown>) {
  if (import.meta.env.DEV) {
    console.log(`[MILESTONE] ${event}`, data ?? "");
  }
}

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PizzaCounterState>({ count: 0, phase: "idle" });
  const countRef = useRef(0);
  const [hasParticipated, setHasParticipated] = useState(false);

  // Committed lifetime total (persisted to localStorage)
  const committedTotalRef = useRef(loadUserTotal());

  // totalPizzas = committed + current streak (THE source of truth)
  const [totalPizzas, setTotalPizzas] = useState(committedTotalRef.current);
  const totalPizzasRef = useRef(committedTotalRef.current);

  const [globalCount, setGlobalCount] = useState(() => getSimulatedGlobal(committedTotalRef.current));
  const [streakSummary, setStreakSummary] = useState<StreakSummary | null>(null);

  // Session-scoped milestone tracking (resets on page refresh)
  const claimedRef = useRef<Set<number>>(() => {
    // Pre-claim all milestones already below committed total so old milestones don't re-fire
    const s = new Set<number>();
    const ct = committedTotalRef.current;
    for (const m of ALL_MILESTONES_SORTED) {
      if (m <= ct) s.add(m);
    }
    return s;
  });
  // Initialize properly — the function above returns the set
  if (typeof claimedRef.current === "function") {
    claimedRef.current = (claimedRef.current as unknown as () => Set<number>)();
  }

  const skydropUsedRef = useRef(false); // session-only
  const [skydropUsed, setSkydropUsed] = useState(false); // session-only

  const [milestoneInfo, setMilestoneInfo] = useState<MilestoneInfo>(() =>
    getMilestoneInfo(committedTotalRef.current, claimedRef.current as Set<number>, false)
  );

  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string | null>(null);
  const [blastRoundActive, setBlastRoundActive] = useState(false);
  const [gameState, setGameState] = useState<GameState>("hero_default");
  const gameStateRef = useRef<GameState>("hero_default");
  const [frozenComboCount, setFrozenComboCount] = useState(0);
  const bonusPendingRef = useRef(false);
  const preBlastCountRef = useRef(0);

  const STREAK_WARMUP = 3;
  const warmupRef = useRef(0);
  const warmupTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const [pinActivityLevel, setPinActivityLevel] = useState<"idle" | "active" | "burst">("idle");
  const activityTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const summaryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const shareTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const blastStartTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { countRef.current = state.count; }, [state.count]);

  // Keep gameStateRef in sync
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  const clearAllTimeouts = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (summaryTimeoutRef.current) clearTimeout(summaryTimeoutRef.current);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    if (blastStartTimeoutRef.current) clearTimeout(blastStartTimeoutRef.current);
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
    if (warmupTimeoutRef.current) clearTimeout(warmupTimeoutRef.current);
  }, []);

  // ── Update totalPizzas (the single source of truth) ──
  const updateTotalPizzas = useCallback((newTotal: number) => {
    totalPizzasRef.current = newTotal;
    setTotalPizzas(newTotal);
    setGlobalCount(getSimulatedGlobal(newTotal));
    setMilestoneInfo(getMilestoneInfo(newTotal, claimedRef.current as Set<number>, skydropUsedRef.current));

    debugLog("SCORE_UPDATE", {
      totalPizzas: newTotal,
      ...getMilestoneInfo(newTotal, claimedRef.current as Set<number>, skydropUsedRef.current),
      bonusActive: gameStateRef.current !== "hero_default",
      skydropUsed: skydropUsedRef.current,
    });
  }, []);

  // ── Commit current streak to persistent storage ──
  const commitToStorage = useCallback((newCommitted: number) => {
    committedTotalRef.current = newCommitted;
    saveUserTotal(newCommitted);
  }, []);

  const resetToIdle = useCallback(() => {
    countRef.current = 0;
    warmupRef.current = 0;
    bonusPendingRef.current = false;
    setBlastRoundActive(false);
    setGameState("hero_default");
    setIsMilestoneStreak(false);
    setState({ count: 0, phase: "idle" });
    setStreakSummary(null);
    // totalPizzas stays at committed level
    updateTotalPizzas(committedTotalRef.current);
  }, [updateTotalPizzas]);

  useEffect(() => () => clearAllTimeouts(), [clearAllTimeouts]);

  const dismissShare = useCallback(() => {
    clearAllTimeouts();
    resetToIdle();
  }, [clearAllTimeouts, resetToIdle]);

  const finishStreak = useCallback((streakCount: number, wasMilestone: boolean) => {
    // Commit streak to storage
    const newCommitted = committedTotalRef.current + streakCount;
    commitToStorage(newCommitted);
    updateTotalPizzas(newCommitted);

    const newGlobal = getSimulatedGlobal(newCommitted);
    const summary = {
      pizzas: streakCount,
      title: getStreakTitle(streakCount),
      globalTotal: newGlobal,
      isFinal: true,
    };

    setStreakSummary(summary);
    setState({ count: streakCount, phase: "summary" });

    const showShare = wasMilestone || streakCount >= SHARE_THRESHOLD;
    summaryTimeoutRef.current = setTimeout(() => {
      if (showShare) {
        setState({ count: streakCount, phase: "share" });
        shareTimeoutRef.current = setTimeout(() => resetToIdle(), wasMilestone ? 12000 : 8000);
      } else {
        resetToIdle();
      }
    }, wasMilestone ? 4500 : 3500);
  }, [resetToIdle, commitToStorage, updateTotalPizzas]);

  // ── Trigger Bonus Blast ──
  const triggerBonusBlast = useCallback((currentCombo: number, milestone: number) => {
    if (bonusPendingRef.current) return;
    bonusPendingRef.current = true;

    // Mark milestone as claimed
    (claimedRef.current as Set<number>).add(milestone);
    debugLog("QUEUE BONUS BLAST", { milestone, currentCombo, totalPizzas: totalPizzasRef.current });

    setIsMilestoneStreak(true);
    clearAllTimeouts();
    setFrozenComboCount(currentCombo);

    toast("🔥 Bonus Blast starting", { duration: 500, position: "bottom-center" });

    setTimeout(() => {
      debugLog("START BONUS BLAST", { milestone });
      setGameState("bonus_blast_intro");

      countRef.current = currentCombo;
      const newGlobal = getSimulatedGlobal(totalPizzasRef.current);
      setStreakSummary({
        pizzas: currentCombo,
        title: getStreakTitle(currentCombo),
        globalTotal: newGlobal,
      });

      preBlastCountRef.current = currentCombo;
      setState({ count: currentCombo, phase: "blast-announce" });
      setBlastRoundActive(true);

      setPinActivityLevel("burst");
      if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
      activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 8000);

      blastStartTimeoutRef.current = setTimeout(() => {
        countRef.current = 0;
        setState({ count: 0, phase: "blast-active" });
        setGameState("bonus_blast_active");
      }, 500);
    }, 450);
  }, [clearAllTimeouts]);

  // ── Trigger Sky Drop ──
  const triggerSkyDrop = useCallback((currentCombo: number) => {
    if (bonusPendingRef.current) return;
    bonusPendingRef.current = true;
    skydropUsedRef.current = true;
    setSkydropUsed(true);
    (claimedRef.current as Set<number>).add(SKYDROP_THRESHOLD);
    debugLog("QUEUE SKY DROP", { currentCombo, totalPizzas: totalPizzasRef.current });

    setIsMilestoneStreak(true);
    clearAllTimeouts();
    setFrozenComboCount(currentCombo);
    preBlastCountRef.current = currentCombo;

    toast("🪂 Sky Drop starting", { duration: 500, position: "bottom-center" });

    setTimeout(() => {
      debugLog("START SKY DROP");
      setGameState("skydrop_intro");
      setState({ count: currentCombo, phase: "blast-announce" });

      blastStartTimeoutRef.current = setTimeout(() => {
        setGameState("skydrop_active");
      }, 1200);
    }, 450);
  }, [clearAllTimeouts]);

  // ── Central bonus trigger check ──
  const checkBonusTrigger = useCallback((prevTotal: number, newTotal: number, currentCombo: number) => {
    if (bonusPendingRef.current || gameStateRef.current !== "hero_default") return;

    // Check Sky Drop first (priority)
    const skydropCrossed = !skydropUsedRef.current && prevTotal < SKYDROP_THRESHOLD && newTotal >= SKYDROP_THRESHOLD;

    // Check blast milestones
    const blastCrossed = findCrossedBlastMilestones(prevTotal, newTotal, claimedRef.current as Set<number>);

    if (!skydropCrossed && blastCrossed.length === 0) return;

    debugLog("MILESTONE CROSSED", {
      prevTotal,
      newTotal,
      skydropCrossed,
      blastCrossed,
    });

    // Commit streak to storage before bonus
    commitToStorage(newTotal);

    if (skydropCrossed) {
      // Claim any blast milestones that were also crossed — they'll be skipped
      blastCrossed.forEach(m => (claimedRef.current as Set<number>).add(m));
      triggerSkyDrop(currentCombo);
    } else {
      const [first, ...rest] = blastCrossed;
      // Claim remaining crossed milestones immediately
      rest.forEach(m => (claimedRef.current as Set<number>).add(m));
      triggerBonusBlast(currentCombo, first);
    }
  }, [commitToStorage, triggerBonusBlast, triggerSkyDrop]);

  // ── Main increment ──
  const increment = useCallback((amount = 1) => {
    if (gameStateRef.current !== "hero_default") return;

    setHasParticipated(true);

    setPinActivityLevel("active");
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 5000);

    // Combo recovery window
    if (comboRecoveryRef.current) {
      comboRecoveryRef.current = false;
      if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
      clearAllTimeouts();
    } else if (state.phase === "idle" || (state.phase !== "active" && state.phase !== "blast-active" && state.phase !== "blast-announce" && warmupRef.current < STREAK_WARMUP)) {
      if (warmupRef.current < STREAK_WARMUP) {
        warmupRef.current += 1;
        if (warmupTimeoutRef.current) clearTimeout(warmupTimeoutRef.current);

        if (warmupRef.current < STREAK_WARMUP) {
          warmupTimeoutRef.current = setTimeout(() => { warmupRef.current = 0; }, 3000);
          return;
        }
        clearAllTimeouts();
        amount = STREAK_WARMUP;
      }
    } else {
      clearAllTimeouts();
    }

    const nextCount = countRef.current + amount;
    countRef.current = nextCount;
    setState({ count: nextCount, phase: "active" });

    // Update totalPizzas (committed + current streak)
    const prevTotal = totalPizzasRef.current;
    const newTotal = committedTotalRef.current + nextCount;
    updateTotalPizzas(newTotal);

    // Check milestone triggers
    checkBonusTrigger(prevTotal, newTotal, nextCount);

    // If bonus was triggered, don't set idle timeout
    if (bonusPendingRef.current) return;

    timeoutRef.current = setTimeout(() => {
      setState({ count: countRef.current, phase: "celebrating" });
      celebrateTimeoutRef.current = setTimeout(() => {
        finishStreak(countRef.current, false);
      }, 1800);
    }, 3000);
  }, [clearAllTimeouts, finishStreak, state.phase, checkBonusTrigger, updateTotalPizzas]);

  // ── End Bonus Blast ──
  const endBlastRound = useCallback((blastPizzas: number) => {
    clearAllTimeouts();
    bonusPendingRef.current = false;
    setGameState("bonus_blast_outro");

    // Add blast earnings
    const prevTotal = totalPizzasRef.current;
    const newCommitted = committedTotalRef.current + blastPizzas;
    commitToStorage(newCommitted);
    const newTotal = newCommitted; // streak is 0 after blast
    updateTotalPizzas(newTotal);

    const newGlobal = getSimulatedGlobal(newTotal);
    setStreakSummary({
      pizzas: blastPizzas,
      title: "Pizza Blast Bonus 🎯",
      globalTotal: newGlobal,
    });

    const restoredCount = preBlastCountRef.current + blastPizzas;
    countRef.current = restoredCount;
    setBlastRoundActive(false);

    setTimeout(() => {
      setGameState("hero_default");
      setState({ count: restoredCount, phase: "summary" });

      // Check chained milestones (including Sky Drop edge case)
      const skydropTriggerable = !skydropUsedRef.current && prevTotal < SKYDROP_THRESHOLD && newTotal >= SKYDROP_THRESHOLD;
      const newCrossed = findCrossedBlastMilestones(prevTotal, newTotal, claimedRef.current as Set<number>);

      if (skydropTriggerable || newCrossed.length > 0) {
        debugLog("CHAINED MILESTONE after blast", { skydropTriggerable, newCrossed, prevTotal, newTotal });
        summaryTimeoutRef.current = setTimeout(() => {
          setStreakSummary(null);
          bonusPendingRef.current = false;

          if (skydropTriggerable) {
            newCrossed.forEach(m => (claimedRef.current as Set<number>).add(m));
            triggerSkyDrop(restoredCount);
          } else {
            const [first, ...rest] = newCrossed;
            rest.forEach(m => (claimedRef.current as Set<number>).add(m));
            triggerBonusBlast(restoredCount, first);
          }
        }, 3000);
      } else {
        // Normal recovery
        summaryTimeoutRef.current = setTimeout(() => {
          comboRecoveryRef.current = true;
          setState({ count: restoredCount, phase: "active" });
          setStreakSummary(null);

          comboRecoveryTimeoutRef.current = setTimeout(() => {
            if (comboRecoveryRef.current) {
              comboRecoveryRef.current = false;
              const finalCount = countRef.current;
              preBlastCountRef.current = 0;
              if (finalCount >= 8) finishStreak(finalCount, false);
              else {
                countRef.current = 0;
                setIsMilestoneStreak(false);
                setState({ count: 0, phase: "idle" });
                updateTotalPizzas(committedTotalRef.current);
              }
            }
          }, 10000);
        }, 6000);
      }
    }, 600);
  }, [clearAllTimeouts, commitToStorage, finishStreak, triggerBonusBlast, triggerSkyDrop, updateTotalPizzas]);

  // ── End Sky Drop ──
  const endSkyDrop = useCallback((skyDropPizzas: number) => {
    clearAllTimeouts();
    bonusPendingRef.current = false;
    setGameState("skydrop_score");

    const prevTotal = totalPizzasRef.current;
    const newCommitted = committedTotalRef.current + skyDropPizzas;
    commitToStorage(newCommitted);
    const newTotal = newCommitted;
    updateTotalPizzas(newTotal);

    const newGlobal = getSimulatedGlobal(newTotal);
    setStreakSummary({
      pizzas: skyDropPizzas,
      title: "Benny's Sky Drop 🪂",
      globalTotal: newGlobal,
    });

    const restoredCount = preBlastCountRef.current + skyDropPizzas;
    countRef.current = restoredCount;

    setTimeout(() => {
      setGameState("skydrop_outro");
      setState({ count: restoredCount, phase: "summary" });
    }, 3000);

    setTimeout(() => {
      setGameState("hero_default");
      setStreakSummary(null);
      setIsMilestoneStreak(false);
      bonusPendingRef.current = false;

      // Check chained blast milestones
      const newCrossed = findCrossedBlastMilestones(prevTotal, newTotal, claimedRef.current as Set<number>);
      if (newCrossed.length > 0) {
        debugLog("CHAINED MILESTONE after skydrop", { newCrossed });
        const [first, ...rest] = newCrossed;
        rest.forEach(m => (claimedRef.current as Set<number>).add(m));
        setTimeout(() => {
          bonusPendingRef.current = false;
          triggerBonusBlast(restoredCount, first);
        }, 600);
      } else {
        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "active" });
        updateTotalPizzas(newTotal);
        comboRecoveryTimeoutRef.current = setTimeout(() => {
          if (comboRecoveryRef.current) {
            comboRecoveryRef.current = false;
            const finalCount = countRef.current;
            preBlastCountRef.current = 0;
            if (finalCount >= 8) finishStreak(finalCount, false);
            else {
              countRef.current = 0;
              setIsMilestoneStreak(false);
              setState({ count: 0, phase: "idle" });
              updateTotalPizzas(committedTotalRef.current);
            }
          }
        }, 8000);
      }
    }, 4200);
  }, [clearAllTimeouts, commitToStorage, finishStreak, triggerBonusBlast, updateTotalPizzas]);

  useEffect(() => {
    const id = setInterval(() => setGlobalCount(getSimulatedGlobal(totalPizzasRef.current)), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{
      state, increment, hasParticipated, globalCount, streakSummary, dismissShare,
      milestoneProgress: milestoneInfo.progress,
      milestoneInfo,
      isMilestoneStreak, selectedCitySlug, setSelectedCitySlug,
      blastRoundActive, endBlastRound, endSkyDrop, pinActivityLevel, blastState: gameState,
      frozenComboCount, skydropUsed, lifetimePizzas: totalPizzas, totalPizzas,
    }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

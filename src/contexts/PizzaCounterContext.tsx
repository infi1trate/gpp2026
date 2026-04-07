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

interface PizzaCounterContextValue {
  state: PizzaCounterState;
  increment: (amount?: number) => void;
  hasParticipated: boolean;
  globalCount: number;
  streakSummary: StreakSummary | null;
  dismissShare: () => void;
  milestoneProgress: number;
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

const BONUS_AMOUNT = 1000;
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

/** Build sorted milestone list including Sky Drop if still available */
function getAllMilestones(skydropUsed: boolean): number[] {
  const milestones = [...BLAST_MILESTONES];
  if (!skydropUsed) milestones.push(SKYDROP_THRESHOLD);
  return milestones.sort((a, b) => a - b);
}

/** Find next unclaimed milestone above a given total, or null */
function findNextMilestone(total: number, claimed: Set<number>, skydropUsed: boolean): number | null {
  for (const m of getAllMilestones(skydropUsed)) {
    if (m > total && !claimed.has(m)) return m;
  }
  return null;
}

/** Find all milestones that were crossed between prevTotal and newTotal */
function crossedMilestones(prevTotal: number, newTotal: number, claimed: Set<number>): number[] {
  return BLAST_MILESTONES.filter(m => m > prevTotal && m <= newTotal && !claimed.has(m));
}

/** Compute progress toward next milestone (0→1) */
function computeProgress(total: number, claimed: Set<number>, skydropUsed: boolean): number {
  const next = findNextMilestone(total, claimed, skydropUsed);
  if (!next) return 0;
  // Find previous milestone or 0
  const allThresholds = [0, ...getAllMilestones(skydropUsed)];
  let prev = 0;
  for (const m of allThresholds) {
    if (m < next && m <= total) prev = m;
  }
  const range = next - prev;
  if (range <= 0) return 0;
  return Math.min((total - prev) / range, 1);
}

const STORAGE_KEY = "gpp_user_pizza_total";
const SKYDROP_USED_KEY = "gpp_skydrop_used";
const CLAIMED_MILESTONES_KEY = "gpp_claimed_milestones";

function loadUserTotal(): number {
  try { return parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10) || 0; } catch { return 0; }
}
function saveUserTotal(total: number) {
  try { localStorage.setItem(STORAGE_KEY, String(total)); } catch {}
}
function loadSkydropUsed(): boolean {
  try { return localStorage.getItem(SKYDROP_USED_KEY) === "1"; } catch { return false; }
}
function saveSkydropUsed() {
  try { localStorage.setItem(SKYDROP_USED_KEY, "1"); } catch {}
}
function loadClaimedMilestones(): Set<number> {
  try {
    const raw = localStorage.getItem(CLAIMED_MILESTONES_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as number[]);
  } catch { return new Set(); }
}
function saveClaimedMilestones(claimed: Set<number>) {
  try { localStorage.setItem(CLAIMED_MILESTONES_KEY, JSON.stringify([...claimed])); } catch {}
}

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PizzaCounterState>({ count: 0, phase: "idle" });
  const countRef = useRef(0);
  const [hasParticipated, setHasParticipated] = useState(false);
  const userTotalRef = useRef(loadUserTotal());
  const [globalCount, setGlobalCount] = useState(() => getSimulatedGlobal(userTotalRef.current));
  const [streakSummary, setStreakSummary] = useState<StreakSummary | null>(null);
  const [lifetimePizzas, setLifetimePizzas] = useState(loadUserTotal);

  // Milestone tracking
  const claimedMilestonesRef = useRef(loadClaimedMilestones());
  const [milestoneProgress, setMilestoneProgress] = useState(() => computeProgress(loadUserTotal(), loadClaimedMilestones(), loadSkydropUsed()));
  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string | null>(null);
  const [blastRoundActive, setBlastRoundActive] = useState(false);
  const [gameState, setGameState] = useState<GameState>("hero_default");
  const [frozenComboCount, setFrozenComboCount] = useState(0);
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const preBlastCountRef = useRef(0);
  const [skydropUsed, setSkydropUsed] = useState(loadSkydropUsed);
  const skydropUsedRef = useRef(loadSkydropUsed());
  const bonusPendingRef = useRef(false);

  // Queue of pending milestones to trigger after current bonus ends
  const pendingMilestonesRef = useRef<number[]>([]);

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

  useEffect(() => { countRef.current = state.count; }, [state.count]);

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

  const updateLifetime = useCallback((newTotal: number) => {
    userTotalRef.current = newTotal;
    saveUserTotal(newTotal);
    setLifetimePizzas(newTotal);
    setGlobalCount(getSimulatedGlobal(newTotal));
    setMilestoneProgress(computeProgress(newTotal, claimedMilestonesRef.current, skydropUsedRef.current));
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
    setMilestoneProgress(computeProgress(userTotalRef.current, claimedMilestonesRef.current, skydropUsedRef.current));
  }, []);

  useEffect(() => () => clearAllTimeouts(), [clearAllTimeouts]);

  const dismissShare = useCallback(() => {
    clearAllTimeouts();
    resetToIdle();
  }, [clearAllTimeouts, resetToIdle]);

  const finishStreak = useCallback((streakCount: number, wasMilestone: boolean) => {
    updateLifetime(userTotalRef.current + streakCount);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);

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
  }, [resetToIdle, updateLifetime]);

  // ── Determine bonus type for a milestone ──
  const shouldTriggerSkydrop = useCallback((newLifetime: number): boolean => {
    return newLifetime >= SKYDROP_THRESHOLD && !skydropUsedRef.current;
  }, []);

  // ── Trigger Bonus Blast ──
  const triggerBonusBlast = useCallback((currentCombo: number, milestone: number) => {
    if (bonusPendingRef.current) return;
    bonusPendingRef.current = true;

    // Mark milestone as claimed
    claimedMilestonesRef.current.add(milestone);
    saveClaimedMilestones(claimedMilestonesRef.current);

    setIsMilestoneStreak(true);
    clearAllTimeouts();

    setFrozenComboCount(currentCombo);

    // ── Warning toast → then transition ──
    toast("🔥 Bonus Blast starting", { duration: 500, position: "bottom-center" });

    // Brief pause for toast visibility, then enter bonus
    setTimeout(() => {
      setGameState("bonus_blast_intro");

      // Keep combo count visible but don't add BONUS_AMOUNT to lifetime yet
      // Lifetime was already updated by increment() when milestone was crossed
      countRef.current = currentCombo;

      const newGlobal = getSimulatedGlobal(userTotalRef.current);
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
    setSkydropUsed(true);
    skydropUsedRef.current = true;
    saveSkydropUsed();
    setIsMilestoneStreak(true);
    clearAllTimeouts();
    setFrozenComboCount(currentCombo);
    preBlastCountRef.current = currentCombo;

    // ── Warning toast → then transition ──
    toast("🪂 Sky Drop starting", { duration: 500, position: "bottom-center" });

    setTimeout(() => {
      setGameState("skydrop_intro");
      setState({ count: currentCombo, phase: "blast-announce" });

      // Transition to active after brief intro
      blastStartTimeoutRef.current = setTimeout(() => {
        setGameState("skydrop_active");
      }, 1200);
    }, 450);
  }, [clearAllTimeouts]);

  // ── Check and trigger next pending milestone (called after bonus ends) ──
  const triggerNextPending = useCallback(() => {
    const currentTotal = userTotalRef.current;

    // Priority: Sky Drop if available and threshold crossed
    if (shouldTriggerSkydrop(currentTotal)) {
      setTimeout(() => {
        bonusPendingRef.current = false;
        triggerSkyDrop(countRef.current);
      }, 800);
      return true;
    }

    // Check for any unclaimed blast milestones that have been crossed
    const unclaimed = crossedMilestones(0, currentTotal, claimedMilestonesRef.current);
    if (unclaimed.length > 0) {
      const next = unclaimed[0];
      setTimeout(() => {
        bonusPendingRef.current = false;
        triggerBonusBlast(countRef.current, next);
      }, 800);
      return true;
    }

    return false;
  }, [shouldTriggerSkydrop, triggerBonusBlast, triggerSkyDrop]);

  // ── Check milestones against lifetime total ──
  const checkMilestones = useCallback((prevLifetime: number, newLifetime: number, currentCombo: number) => {
    const crossed = crossedMilestones(prevLifetime, newLifetime, claimedMilestonesRef.current);
    if (crossed.length === 0) return false;

    // Priority check: Sky Drop
    if (shouldTriggerSkydrop(newLifetime)) {
      triggerSkyDrop(currentCombo);
      return true;
    }

    // Trigger first crossed milestone, queue the rest
    const [first, ...rest] = crossed;
    pendingMilestonesRef.current = rest;
    triggerBonusBlast(currentCombo, first);
    return true;
  }, [shouldTriggerSkydrop, triggerBonusBlast, triggerSkyDrop]);

  const increment = useCallback((amount = 1) => {
    if (gameState !== "hero_default") return;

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

    // Check lifetime total against milestones
    const prevLifetime = userTotalRef.current;
    const projectedLifetime = prevLifetime + nextCount;

    // Update progress toward next milestone (don't save to lifetime yet — that happens on streak end)
    setMilestoneProgress(computeProgress(projectedLifetime, claimedMilestonesRef.current, skydropUsedRef.current));

    // Check if any milestone was crossed
    const crossed = crossedMilestones(prevLifetime, projectedLifetime, claimedMilestonesRef.current);
    if (crossed.length > 0) {
      // Save the current streak to lifetime before triggering bonus
      updateLifetime(projectedLifetime);

      // Priority: Sky Drop if available and threshold crossed
      if (shouldTriggerSkydrop(projectedLifetime)) {
        triggerSkyDrop(nextCount);
        return;
      }

      const [first, ...rest] = crossed;
      pendingMilestonesRef.current = rest;
      triggerBonusBlast(nextCount, first);
      return;
    }

    timeoutRef.current = setTimeout(() => {
      setState({ count: countRef.current, phase: "celebrating" });
      celebrateTimeoutRef.current = setTimeout(() => {
        finishStreak(countRef.current, false);
      }, 1800);
    }, 3000);
  }, [clearAllTimeouts, finishStreak, gameState, state.phase, shouldTriggerSkydrop, triggerBonusBlast, triggerSkyDrop, updateLifetime]);

  const endBlastRound = useCallback((blastPizzas: number) => {
    clearAllTimeouts();
    bonusPendingRef.current = false;

    setGameState("bonus_blast_outro");

    // Add blast earnings to lifetime
    const prevLifetime = userTotalRef.current;
    updateLifetime(prevLifetime + blastPizzas);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);

    const summary = {
      pizzas: blastPizzas,
      title: "Pizza Blast Bonus 🎯",
      globalTotal: newGlobal,
    };
    setStreakSummary(summary);

    const restoredCount = preBlastCountRef.current + blastPizzas;
    countRef.current = restoredCount;

    setBlastRoundActive(false);

    setTimeout(() => {
      setGameState("hero_default");
      setState({ count: restoredCount, phase: "summary" });

      // Check if blast payout crossed new milestones (including Sky Drop at 8K)
      const newLifetime = userTotalRef.current;
      const newCrossed = crossedMilestones(prevLifetime, newLifetime, claimedMilestonesRef.current);

      // Also check Sky Drop edge case: blast pushed us past 8K
      const skydropTriggerable = !skydropUsedRef.current && prevLifetime < SKYDROP_THRESHOLD && newLifetime >= SKYDROP_THRESHOLD;

      if (skydropTriggerable || newCrossed.length > 0) {
        summaryTimeoutRef.current = setTimeout(() => {
          setStreakSummary(null);

          if (skydropTriggerable) {
            bonusPendingRef.current = false;
            triggerSkyDrop(restoredCount);
          } else if (newCrossed.length > 0) {
            const [first, ...rest] = newCrossed;
            pendingMilestonesRef.current = rest;
            bonusPendingRef.current = false;
            triggerBonusBlast(restoredCount, first);
          }
        }, 3000);
      } else {
        // No chained milestones — normal recovery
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
              }
            }
          }, 10000);
        }, 6000);
      }
    }, 600);
  }, [clearAllTimeouts, finishStreak, skydropUsed, triggerBonusBlast, triggerSkyDrop, updateLifetime]);

  // ── End Sky Drop ──
  const endSkyDrop = useCallback((skyDropPizzas: number) => {
    clearAllTimeouts();
    bonusPendingRef.current = false;
    setGameState("skydrop_score");

    const prevLifetime = userTotalRef.current;
    updateLifetime(prevLifetime + skyDropPizzas);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);

    setStreakSummary({
      pizzas: skyDropPizzas,
      title: "Benny's Sky Drop 🪂",
      globalTotal: newGlobal,
    });

    const restoredCount = preBlastCountRef.current + skyDropPizzas;
    countRef.current = restoredCount;

    // Show score for 3s → outro (score panel stays, rain plays)
    setTimeout(() => {
      setGameState("skydrop_outro");
      setState({ count: restoredCount, phase: "summary" });
    }, 3000);

    // Return to hero quickly — no idle pause
    setTimeout(() => {
      setGameState("hero_default");
      setStreakSummary(null);
      setIsMilestoneStreak(false);
      bonusPendingRef.current = false;

      // Check chained milestones
      const newLifetime = userTotalRef.current;
      const newCrossed = crossedMilestones(prevLifetime, newLifetime, claimedMilestonesRef.current);
      if (newCrossed.length > 0) {
        const [first, ...rest] = newCrossed;
        pendingMilestonesRef.current = rest;
        setTimeout(() => triggerBonusBlast(restoredCount, first), 600);
      } else {
        // Immediate recovery — input resumes now
        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "active" });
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
            }
          }
        }, 8000);
      }
    }, 4200);
  }, [clearAllTimeouts, finishStreak, triggerBonusBlast, updateLifetime]);

  useEffect(() => {
    const id = setInterval(() => setGlobalCount(getSimulatedGlobal(userTotalRef.current)), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{
      state, increment, hasParticipated, globalCount, streakSummary, dismissShare,
      milestoneProgress, isMilestoneStreak, selectedCitySlug, setSelectedCitySlug,
      blastRoundActive, endBlastRound, endSkyDrop, pinActivityLevel, blastState: gameState,
      frozenComboCount, skydropUsed, lifetimePizzas,
    }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

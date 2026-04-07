import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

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
  pinActivityLevel: "idle" | "active" | "burst";
  blastState: GameState;
  frozenComboCount: number;
  skydropUsed: boolean;
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

const BLAST_MILESTONE = 1000;
const SKYDROP_MILESTONE = 5000;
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

const STORAGE_KEY = "gpp_user_pizza_total";
const SKYDROP_USED_KEY = "gpp_skydrop_used";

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

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PizzaCounterState>({ count: 0, phase: "idle" });
  const countRef = useRef(0);
  const [hasParticipated, setHasParticipated] = useState(false);
  const userTotalRef = useRef(loadUserTotal());
  const [globalCount, setGlobalCount] = useState(() => getSimulatedGlobal(userTotalRef.current));
  const [streakSummary, setStreakSummary] = useState<StreakSummary | null>(null);

  const milestoneAccum = useRef(0);
  const [milestoneProgress, setMilestoneProgress] = useState(0);
  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string | null>(null);
  const [blastRoundActive, setBlastRoundActive] = useState(false);
  const [gameState, setGameState] = useState<GameState>("hero_default");
  const [frozenComboCount, setFrozenComboCount] = useState(0);
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const preBlastCountRef = useRef(0);
  const [skydropUsed, setSkydropUsed] = useState(loadSkydropUsed);
  const bonusPendingRef = useRef(false);

  // Track how many blast milestones have been claimed this session
  const blastClaimCount = useRef(0);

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

  const resetToIdle = useCallback(() => {
    countRef.current = 0;
    warmupRef.current = 0;
    milestoneAccum.current = 0;
    bonusPendingRef.current = false;
    setBlastRoundActive(false);
    setGameState("hero_default");
    setMilestoneProgress(0);
    setIsMilestoneStreak(false);
    setState({ count: 0, phase: "idle" });
    setStreakSummary(null);
  }, []);

  useEffect(() => () => clearAllTimeouts(), [clearAllTimeouts]);

  const dismissShare = useCallback(() => {
    clearAllTimeouts();
    resetToIdle();
  }, [clearAllTimeouts, resetToIdle]);

  const finishStreak = useCallback((streakCount: number, wasMilestone: boolean) => {
    userTotalRef.current += streakCount;
    saveUserTotal(userTotalRef.current);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);
    setGlobalCount(newGlobal);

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
  }, [resetToIdle]);

  // ── Auto-trigger bonus when milestone reached ──
  const triggerBonusBlast = useCallback((currentCombo: number) => {
    if (bonusPendingRef.current) return;
    bonusPendingRef.current = true;

    setIsMilestoneStreak(true);
    clearAllTimeouts();
    blastClaimCount.current += 1;

    setFrozenComboCount(currentCombo);

    // Enter intro state — blocks all normal clicks immediately
    setGameState("bonus_blast_intro");

    const nextCount = currentCombo + BONUS_AMOUNT;
    countRef.current = nextCount;

    userTotalRef.current += nextCount;
    saveUserTotal(userTotalRef.current);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);
    setGlobalCount(newGlobal);
    setStreakSummary({
      pizzas: nextCount,
      title: getStreakTitle(nextCount),
      globalTotal: newGlobal,
    });

    preBlastCountRef.current = nextCount;
    setState({ count: nextCount, phase: "blast-announce" });
    setBlastRoundActive(true);

    setPinActivityLevel("burst");
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 8000);

    blastStartTimeoutRef.current = setTimeout(() => {
      countRef.current = 0;
      setState({ count: 0, phase: "blast-active" });
      setGameState("bonus_blast_active");
    }, 500);
  }, [clearAllTimeouts]);

  const increment = useCallback((amount = 1) => {
    // Block clicks during any bonus state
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

    const prevAccum = milestoneAccum.current;
    milestoneAccum.current += amount;
    const prevMilestone = Math.floor(prevAccum / BLAST_MILESTONE);
    const newMilestone = Math.floor(milestoneAccum.current / BLAST_MILESTONE);

    setMilestoneProgress((milestoneAccum.current % BLAST_MILESTONE) / BLAST_MILESTONE);

    const nextCount = countRef.current + amount;
    countRef.current = nextCount;
    setState({ count: nextCount, phase: "active" });

    // ── Auto-trigger: milestone crossed → immediate bonus ──
    if (newMilestone > prevMilestone) {
      // Check if Sky Drop should trigger (at 5000+ and not yet used)
      if (milestoneAccum.current >= SKYDROP_MILESTONE && !skydropUsed) {
        // Sky Drop auto-trigger (future implementation)
        // For now, trigger blast instead
        triggerBonusBlast(nextCount);
      } else {
        triggerBonusBlast(nextCount);
      }
      return; // Don't set idle timeout — we're transitioning
    }

    timeoutRef.current = setTimeout(() => {
      setState({ count: countRef.current, phase: "celebrating" });
      celebrateTimeoutRef.current = setTimeout(() => {
        finishStreak(countRef.current, false);
      }, 1800);
    }, 3000);
  }, [clearAllTimeouts, finishStreak, gameState, state.phase, skydropUsed, triggerBonusBlast]);

  const endBlastRound = useCallback((blastPizzas: number) => {
    clearAllTimeouts();
    bonusPendingRef.current = false;

    setGameState("bonus_blast_outro");

    userTotalRef.current += blastPizzas;
    saveUserTotal(userTotalRef.current);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);
    setGlobalCount(newGlobal);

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

      summaryTimeoutRef.current = setTimeout(() => {
        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "active" });
        setStreakSummary(null);

        comboRecoveryTimeoutRef.current = setTimeout(() => {
          if (comboRecoveryRef.current) {
            comboRecoveryRef.current = false;
            const finalCount = countRef.current;
            preBlastCountRef.current = 0;
            if (finalCount >= 8) {
              finishStreak(finalCount, false);
            } else {
              countRef.current = 0;
              setIsMilestoneStreak(false);
              setState({ count: 0, phase: "idle" });
            }
          }
        }, 10000);
      }, 6000);
    }, 600);
  }, [clearAllTimeouts, finishStreak]);

  useEffect(() => {
    const id = setInterval(() => setGlobalCount(getSimulatedGlobal(userTotalRef.current)), 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{
      state, increment, hasParticipated, globalCount, streakSummary, dismissShare,
      milestoneProgress, isMilestoneStreak, selectedCitySlug, setSelectedCitySlug,
      blastRoundActive, endBlastRound, pinActivityLevel, blastState: gameState,
      frozenComboCount, skydropUsed,
    }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

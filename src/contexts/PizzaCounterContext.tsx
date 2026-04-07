import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

type Phase = "idle" | "active" | "celebrating" | "summary" | "share" | "blast-announce" | "blast-active" | "blast-summary" | "skydrop-announce" | "skydrop-active";

type BlastState = "normal" | "transitioningToBonus" | "bonus" | "transitioningOut";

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
  bonusReady: boolean;
  claimBonus: () => void;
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
  blastState: BlastState;
  frozenComboCount: number;
  skyDropReady: boolean;
  claimSkyDrop: () => void;
  endSkyDrop: (pizzas: number) => void;
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

const MILESTONE_INTERVAL = 1000;
const SKYDROP_THRESHOLD = 5000;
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

function loadUserTotal(): number {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10) || 0;
  } catch {
    return 0;
  }
}

function saveUserTotal(total: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(total));
  } catch {}
}

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PizzaCounterState>({ count: 0, phase: "idle" });
  const countRef = useRef(0);
  const [hasParticipated, setHasParticipated] = useState(false);
  const userTotalRef = useRef(loadUserTotal());
  const [globalCount, setGlobalCount] = useState(() => getSimulatedGlobal(userTotalRef.current));
  const [streakSummary, setStreakSummary] = useState<StreakSummary | null>(null);

  const milestoneAccum = useRef(0);
  const milestoneClaimCount = useRef(0);
  const [bonusReady, setBonusReady] = useState(false);
  const [skyDropReady, setSkyDropReady] = useState(false);
  const [milestoneProgress, setMilestoneProgress] = useState(0);
  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string | null>(null);
  const [blastRoundActive, setBlastRoundActive] = useState(false);
  const [blastState, setBlastState] = useState<BlastState>("normal");
  const [frozenComboCount, setFrozenComboCount] = useState(0);
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const skyDropClaimedRef = useRef(false);
  const preBlastCountRef = useRef(0);

  // Warmup: streak doesn't start until 3 sequential taps
  const STREAK_WARMUP = 3;
  const warmupRef = useRef(0);
  const warmupTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  // Activity tracking for photo pins
  const [pinActivityLevel, setPinActivityLevel] = useState<"idle" | "active" | "burst">("idle");
  const activityTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const summaryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const shareTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const blastAnnounceTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const blastStartTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    countRef.current = state.count;
  }, [state.count]);

  const clearAllTimeouts = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (summaryTimeoutRef.current) clearTimeout(summaryTimeoutRef.current);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    if (blastAnnounceTimeoutRef.current) clearTimeout(blastAnnounceTimeoutRef.current);
    if (blastStartTimeoutRef.current) clearTimeout(blastStartTimeoutRef.current);
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
    if (warmupTimeoutRef.current) clearTimeout(warmupTimeoutRef.current);
  }, []);

  const resetToIdle = useCallback(() => {
    countRef.current = 0;
    warmupRef.current = 0;
    milestoneAccum.current = 0;
    setBlastRoundActive(false);
    setBlastState("normal");
    setBonusReady(false);
    setSkyDropReady(false);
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
        shareTimeoutRef.current = setTimeout(() => {
          resetToIdle();
        }, wasMilestone ? 12000 : 8000);
      } else {
        resetToIdle();
      }
    }, wasMilestone ? 4500 : 3500);
  }, [resetToIdle]);

  const increment = useCallback((amount = 1) => {
    // Block clicks during bonus transitions
    if (blastState === "transitioningToBonus" || blastState === "transitioningOut") return;

    setHasParticipated(true);

    // Signal active engagement to photo pin system
    setPinActivityLevel("active");
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 5000);

    // If in combo recovery window, continue the combo (already past warmup)
    if (comboRecoveryRef.current) {
      comboRecoveryRef.current = false;
      if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
      clearAllTimeouts();
      // Continue streak normally
    } else if (state.phase === "idle" || (state.phase !== "active" && state.phase !== "blast-active" && state.phase !== "blast-announce" && state.phase !== "skydrop-active" && state.phase !== "skydrop-announce" && warmupRef.current < STREAK_WARMUP)) {
      // WARMUP PHASE: accumulate taps but don't start the visible streak yet
      if (warmupRef.current < STREAK_WARMUP) {
        warmupRef.current += 1;
        if (warmupTimeoutRef.current) clearTimeout(warmupTimeoutRef.current);

        if (warmupRef.current < STREAK_WARMUP) {
          // Not enough taps yet — set a timeout to reset warmup if user stops
          warmupTimeoutRef.current = setTimeout(() => {
            warmupRef.current = 0;
          }, 3000);
          return;
        }
        // We just hit STREAK_WARMUP — fall through to start the streak with all warmup taps
        clearAllTimeouts();
        amount = STREAK_WARMUP; // Credit all warmup taps
      }
    } else {
      clearAllTimeouts();
    }

    const prevAccum = milestoneAccum.current;
    milestoneAccum.current += amount;
    const prevMilestone = Math.floor(prevAccum / MILESTONE_INTERVAL);
    const newMilestone = Math.floor(milestoneAccum.current / MILESTONE_INTERVAL);
    if (newMilestone > prevMilestone) {
      // Check if we crossed the sky drop threshold (5000)
      if (milestoneAccum.current >= SKYDROP_THRESHOLD && prevAccum < SKYDROP_THRESHOLD && !skyDropClaimedRef.current) {
        setSkyDropReady(true);
      } else {
        setBonusReady(true);
      }
      setPinActivityLevel("burst");
      if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
      activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 8000);
    }

    setMilestoneProgress((milestoneAccum.current % MILESTONE_INTERVAL) / MILESTONE_INTERVAL);

    const nextCount = countRef.current + amount;
    countRef.current = nextCount;
    setState({ count: nextCount, phase: "active" });

    timeoutRef.current = setTimeout(() => {
      setState({ count: countRef.current, phase: "celebrating" });
      celebrateTimeoutRef.current = setTimeout(() => {
        finishStreak(countRef.current, false);
      }, 1800);
    }, 3000);
  }, [clearAllTimeouts, finishStreak, blastState, state.phase]);

  const claimBonus = useCallback(() => {
    if (!bonusReady) return;

    // Immediately freeze everything — no interaction gap
    setBonusReady(false);
    setIsMilestoneStreak(true);
    clearAllTimeouts();
    milestoneClaimCount.current += 1;

    // Freeze the combo count for display during transition
    const currentCombo = countRef.current;
    setFrozenComboCount(currentCombo);

    // Enter transitioning state — blocks all normal clicks immediately
    setBlastState("transitioningToBonus");

    // Add bonus amount
    const nextCount = currentCombo + BONUS_AMOUNT;
    countRef.current = nextCount;

    // Save streak immediately
    userTotalRef.current += nextCount;
    saveUserTotal(userTotalRef.current);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);
    setGlobalCount(newGlobal);
    setStreakSummary({
      pizzas: nextCount,
      title: getStreakTitle(nextCount),
      globalTotal: newGlobal,
    });

    // Fast transition: announce → active within 150ms
    preBlastCountRef.current = nextCount;
    setState({ count: nextCount, phase: "blast-announce" });
    setBlastRoundActive(true);

    blastStartTimeoutRef.current = setTimeout(() => {
      countRef.current = 0;
      setState({ count: 0, phase: "blast-active" });
      setBlastState("bonus");
    }, 500); // 500ms synchronized entry animation
  }, [bonusReady, clearAllTimeouts]);

  const endBlastRound = useCallback((blastPizzas: number) => {
    clearAllTimeouts();

    // Enter exit transition state
    setBlastState("transitioningOut");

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

    // Restore pre-blast combo count so user can continue
    const restoredCount = preBlastCountRef.current + blastPizzas;
    countRef.current = restoredCount;

    // First: transition earth back smoothly (no toast yet)
    setBlastRoundActive(false);

    // After 600ms (earth settles), show summary toast for 6s
    setTimeout(() => {
      setBlastState("normal");
      setState({ count: restoredCount, phase: "summary" });

      // Keep streak toast visible for 6 seconds
      summaryTimeoutRef.current = setTimeout(() => {
        // Enter combo recovery — user can keep clicking to continue streak
        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "active" });
        setStreakSummary(null);

        // Combo recovery window: 10s to keep clicking
        comboRecoveryTimeoutRef.current = setTimeout(() => {
          if (comboRecoveryRef.current) {
            comboRecoveryRef.current = false;
            const finalCount = countRef.current;
            preBlastCountRef.current = 0;
            // Submit the accumulated score instead of silently discarding it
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

  const claimSkyDrop = useCallback(() => {
    if (!skyDropReady) return;
    setSkyDropReady(false);
    skyDropClaimedRef.current = true;
    clearAllTimeouts();

    const currentCombo = countRef.current;
    setFrozenComboCount(currentCombo);
    setBlastState("transitioningToBonus");

    // Save current streak
    userTotalRef.current += currentCombo;
    saveUserTotal(userTotalRef.current);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);
    setGlobalCount(newGlobal);

    preBlastCountRef.current = currentCombo;
    setState({ count: currentCombo, phase: "skydrop-announce" });

    blastStartTimeoutRef.current = setTimeout(() => {
      countRef.current = 0;
      setState({ count: 0, phase: "skydrop-active" });
      setBlastState("bonus");
    }, 1500);
  }, [skyDropReady, clearAllTimeouts]);

  const endSkyDrop = useCallback((skyDropPizzas: number) => {
    clearAllTimeouts();
    setBlastState("transitioningOut");

    userTotalRef.current += skyDropPizzas;
    saveUserTotal(userTotalRef.current);
    const newGlobal = getSimulatedGlobal(userTotalRef.current);
    setGlobalCount(newGlobal);

    const summary = {
      pizzas: skyDropPizzas,
      title: "Benny's Sky Drop 🪂",
      globalTotal: newGlobal,
    };
    setStreakSummary(summary);

    const restoredCount = preBlastCountRef.current + skyDropPizzas;
    countRef.current = restoredCount;

    setTimeout(() => {
      setBlastState("normal");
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
    const id = setInterval(() => {
      setGlobalCount(getSimulatedGlobal(userTotalRef.current));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{ state, increment, bonusReady, claimBonus, hasParticipated, globalCount, streakSummary, dismissShare, milestoneProgress, isMilestoneStreak, selectedCitySlug, setSelectedCitySlug, blastRoundActive, endBlastRound, pinActivityLevel, blastState, frozenComboCount, skyDropReady, claimSkyDrop, endSkyDrop }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

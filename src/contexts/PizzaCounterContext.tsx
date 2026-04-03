import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

type Phase = "idle" | "active" | "celebrating" | "summary" | "share" | "blast-announce" | "blast-active" | "blast-summary";

interface PizzaCounterState {
  count: number;
  phase: Phase;
}

interface StreakSummary {
  pizzas: number;
  title: string;
  globalTotal: number;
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
  /** 'idle' | 'active' | 'burst' — signals engagement level to the globe */
  pinActivityLevel: "idle" | "active" | "burst";
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

const MILESTONE_INTERVAL = 1000;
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
  const [milestoneProgress, setMilestoneProgress] = useState(0);
  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string | null>(null);
  const [blastRoundActive, setBlastRoundActive] = useState(false);
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const preBlastCountRef = useRef(0);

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
  }, []);

  const resetToIdle = useCallback(() => {
    countRef.current = 0;
    setBlastRoundActive(false);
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
    clearAllTimeouts();
    setHasParticipated(true);

    // Signal active engagement to photo pin system
    setPinActivityLevel("active");
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 5000);

    // If in combo recovery window, continue the combo
    if (comboRecoveryRef.current) {
      comboRecoveryRef.current = false;
      if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
    }

    const prevAccum = milestoneAccum.current;
    milestoneAccum.current += amount;
    const prevMilestone = Math.floor(prevAccum / MILESTONE_INTERVAL);
    const newMilestone = Math.floor(milestoneAccum.current / MILESTONE_INTERVAL);
    if (newMilestone > prevMilestone) {
      setBonusReady(true);
      // Milestone reached — trigger burst of photo pins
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
  }, [clearAllTimeouts, finishStreak]);

  const claimBonus = useCallback(() => {
    if (!bonusReady) return;

    setBonusReady(false);
    setIsMilestoneStreak(true);
    clearAllTimeouts();
    milestoneClaimCount.current += 1;

    const nextCount = countRef.current + BONUS_AMOUNT;
    countRef.current = nextCount;
    setState({ count: nextCount, phase: "active" });

    timeoutRef.current = setTimeout(() => {
      setState({ count: countRef.current, phase: "celebrating" });
      celebrateTimeoutRef.current = setTimeout(() => {
        const streakCount = countRef.current;

        if (true) { // blast round on every milestone
          userTotalRef.current += streakCount;
          saveUserTotal(userTotalRef.current);
          const newGlobal = getSimulatedGlobal(userTotalRef.current);
          setGlobalCount(newGlobal);
          setStreakSummary({
            pizzas: streakCount,
            title: getStreakTitle(streakCount),
            globalTotal: newGlobal,
          });
          setState({ count: streakCount, phase: "summary" });

          // Immediate transition — no delay
          blastAnnounceTimeoutRef.current = setTimeout(() => {
            preBlastCountRef.current = streakCount;
            countRef.current = 0;
            setState({ count: 0, phase: "blast-announce" });
            setBlastRoundActive(true);

            blastStartTimeoutRef.current = setTimeout(() => {
              setState({ count: 0, phase: "blast-active" });
            }, 800); // Fast announce → active transition
          }, 600); // Minimal delay after summary
          return;
        }

        finishStreak(streakCount, true);
      }, 1800);
    }, 3000);
  }, [bonusReady, clearAllTimeouts, finishStreak]);

  const endBlastRound = useCallback((blastPizzas: number) => {
    clearAllTimeouts();
    setBlastRoundActive(false);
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
    setState({ count: restoredCount, phase: "summary" });

    const showShare = blastPizzas >= 100;
    summaryTimeoutRef.current = setTimeout(() => {
      if (showShare) {
        setState({ count: restoredCount, phase: "share" });
        shareTimeoutRef.current = setTimeout(() => {
          // Start 10s combo recovery window instead of immediate reset
          comboRecoveryRef.current = true;
          setState({ count: restoredCount, phase: "idle" });
          setStreakSummary(null);
          comboRecoveryTimeoutRef.current = setTimeout(() => {
            // Recovery expired — truly reset
            if (comboRecoveryRef.current) {
              comboRecoveryRef.current = false;
              countRef.current = 0;
              preBlastCountRef.current = 0;
              setIsMilestoneStreak(false);
              setState({ count: 0, phase: "idle" });
            }
          }, 10000);
        }, 10000);
      } else {
        // Start 10s combo recovery window
        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "idle" });
        setStreakSummary(null);
        comboRecoveryTimeoutRef.current = setTimeout(() => {
          if (comboRecoveryRef.current) {
            comboRecoveryRef.current = false;
            countRef.current = 0;
            preBlastCountRef.current = 0;
            setIsMilestoneStreak(false);
            setState({ count: 0, phase: "idle" });
          }
        }, 10000);
      }
    }, 4000);
  }, [clearAllTimeouts]);

  useEffect(() => {
    const id = setInterval(() => {
      setGlobalCount(getSimulatedGlobal(userTotalRef.current));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{ state, increment, bonusReady, claimBonus, hasParticipated, globalCount, streakSummary, dismissShare, milestoneProgress, isMilestoneStreak, selectedCitySlug, setSelectedCitySlug, blastRoundActive, endBlastRound, pinActivityLevel }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

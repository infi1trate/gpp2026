import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

type Phase = "idle" | "active" | "celebrating" | "summary" | "share" | "blast-announce" | "blast-active" | "blast-summary";
type BlastState = "normal" | "transitioningToBonus" | "bonus" | "transitioningOut";
type EngagementLevel = "idle" | "light" | "active" | "nearBonus";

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
  pinActivityLevel: "idle" | "active" | "burst";
  blastState: BlastState;
  frozenComboCount: number;
  // Gameplay timing
  comboCount: number;
  comboWarning: boolean;
  engagementLevel: EngagementLevel;
  isRecoveryBias: boolean;
  isHotHand: boolean;
  sessionAge: number; // ms since first interaction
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
const COMBO_TIMEOUT = 3000;
const COMBO_WARNING_DELAY = 1750; // 3000 - 1250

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
  const [blastState, setBlastState] = useState<BlastState>("normal");
  const [frozenComboCount, setFrozenComboCount] = useState(0);
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const preBlastCountRef = useRef(0);

  // Gameplay timing state
  const [comboCount, setComboCount] = useState(0);
  const comboCountRef = useRef(0);
  const [comboWarning, setComboWarning] = useState(false);
  const comboWarningTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const [engagementLevel, setEngagementLevel] = useState<EngagementLevel>("idle");
  const [isRecoveryBias, setIsRecoveryBias] = useState(false);
  const recoveryBiasTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const [isHotHand, setIsHotHand] = useState(false);
  const sessionStartRef = useRef<number | null>(null);
  const [sessionAge, setSessionAge] = useState(0);
  const sessionIntervalRef = useRef<ReturnType<typeof setInterval>>();
  const lastInactiveRef = useRef<number>(Date.now());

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

  // Compute engagement level
  const updateEngagement = useCallback(() => {
    const accum = milestoneAccum.current % MILESTONE_INTERVAL;
    const combo = comboCountRef.current;
    if (accum >= 900 && combo > 0) {
      setEngagementLevel("nearBonus");
    } else if (combo >= 5) {
      setEngagementLevel("active");
    } else if (combo > 0) {
      setEngagementLevel("light");
    } else {
      setEngagementLevel("idle");
    }
    // Hot hand: combo > 15
    setIsHotHand(combo > 15);
  }, []);

  const clearAllTimeouts = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (summaryTimeoutRef.current) clearTimeout(summaryTimeoutRef.current);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    if (blastAnnounceTimeoutRef.current) clearTimeout(blastAnnounceTimeoutRef.current);
    if (blastStartTimeoutRef.current) clearTimeout(blastStartTimeoutRef.current);
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
    if (comboWarningTimeoutRef.current) clearTimeout(comboWarningTimeoutRef.current);
  }, []);

  const resetToIdle = useCallback(() => {
    countRef.current = 0;
    comboCountRef.current = 0;
    setComboCount(0);
    setComboWarning(false);
    setBlastRoundActive(false);
    setBlastState("normal");
    setIsMilestoneStreak(false);
    setState({ count: 0, phase: "idle" });
    setStreakSummary(null);
    updateEngagement();
  }, [updateEngagement]);

  useEffect(() => () => {
    clearAllTimeouts();
    if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current);
  }, [clearAllTimeouts]);

  const dismissShare = useCallback(() => {
    clearAllTimeouts();
    resetToIdle();
  }, [clearAllTimeouts, resetToIdle]);

  const finishStreak = useCallback((streakCount: number, wasMilestone: boolean) => {
    // Check recovery bias: if combo drops while milestone accum is 850-980
    const accumMod = milestoneAccum.current % MILESTONE_INTERVAL;
    if (accumMod >= 850 && accumMod < 980 && comboCountRef.current > 3) {
      setIsRecoveryBias(true);
      if (recoveryBiasTimeoutRef.current) clearTimeout(recoveryBiasTimeoutRef.current);
      recoveryBiasTimeoutRef.current = setTimeout(() => setIsRecoveryBias(false), 20000);
    }

    // Reset combo
    comboCountRef.current = 0;
    setComboCount(0);
    setComboWarning(false);
    updateEngagement();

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
  }, [resetToIdle, updateEngagement]);

  const increment = useCallback((amount = 1) => {
    if (blastState === "transitioningToBonus" || blastState === "transitioningOut") return;

    clearAllTimeouts();
    setHasParticipated(true);

    // Session tracking
    if (!sessionStartRef.current) {
      sessionStartRef.current = Date.now();
      sessionIntervalRef.current = setInterval(() => {
        setSessionAge(Date.now() - (sessionStartRef.current || Date.now()));
      }, 1000);
    }
    lastInactiveRef.current = Date.now();

    // Combo tracking
    comboCountRef.current += 1;
    setComboCount(comboCountRef.current);
    setComboWarning(false);
    if (comboWarningTimeoutRef.current) clearTimeout(comboWarningTimeoutRef.current);
    comboWarningTimeoutRef.current = setTimeout(() => setComboWarning(true), COMBO_WARNING_DELAY);
    updateEngagement();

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
    }, COMBO_TIMEOUT);
  }, [clearAllTimeouts, finishStreak, blastState, updateEngagement]);

  const claimBonus = useCallback(() => {
    if (!bonusReady) return;

    setBonusReady(false);
    setIsMilestoneStreak(true);
    clearAllTimeouts();
    milestoneClaimCount.current += 1;

    const currentCombo = countRef.current;
    setFrozenComboCount(currentCombo);

    setBlastState("transitioningToBonus");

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

    // Reset combo state for blast
    comboCountRef.current = 0;
    setComboCount(0);
    setComboWarning(false);
    updateEngagement();

    // Quick transition — match intro sequence timing (~1s total)
    blastStartTimeoutRef.current = setTimeout(() => {
      countRef.current = 0;
      setState({ count: 0, phase: "blast-active" });
      setBlastState("bonus");
    }, 1050); // PHASE_FLASH(50) + PHASE_FOCUS(350) + PHASE_RINGS(200) + PHASE_CANNON(200) + PHASE_INTRO(200) + buffer(50)
  }, [bonusReady, clearAllTimeouts, updateEngagement]);

  const endBlastRound = useCallback((blastPizzas: number) => {
    clearAllTimeouts();

    // Begin earth transition back IMMEDIATELY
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

    const restoredCount = preBlastCountRef.current + blastPizzas;
    countRef.current = restoredCount;

    setBlastRoundActive(false);

    // Globe returns immediately (transitioningOut → normal after transition completes)
    setTimeout(() => {
      setBlastState("normal");
      setState({ count: restoredCount, phase: "summary" });

      // Resume streak quickly — 3s instead of 6s
      summaryTimeoutRef.current = setTimeout(() => {
        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "active" });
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
      }, 3000);
    }, 400);
  }, [clearAllTimeouts]);

  useEffect(() => {
    const id = setInterval(() => {
      setGlobalCount(getSimulatedGlobal(userTotalRef.current));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{
      state, increment, bonusReady, claimBonus, hasParticipated, globalCount,
      streakSummary, dismissShare, milestoneProgress, isMilestoneStreak,
      selectedCitySlug, setSelectedCitySlug, blastRoundActive, endBlastRound,
      pinActivityLevel, blastState, frozenComboCount,
      comboCount, comboWarning, engagementLevel, isRecoveryBias, isHotHand, sessionAge,
    }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

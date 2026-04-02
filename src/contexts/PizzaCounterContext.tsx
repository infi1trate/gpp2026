import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

type Phase = "idle" | "active" | "celebrating" | "summary" | "share";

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
  milestoneProgress: number; // 0–1 progress toward next 1000
  isMilestoneStreak: boolean; // true if this streak included a milestone claim
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

const MILESTONE_INTERVAL = 1000;
const BONUS_AMOUNT = 1000;
const SHARE_THRESHOLD = 40; // minimum streak to show share prompt

// Simulated community base — grows slowly over time
const SIMULATED_BASE = 847_293;
const LAUNCH_DATE = new Date("2026-03-15").getTime();

function getSimulatedGlobal(userTotal: number): number {
  const hoursSinceLaunch = Math.max(0, (Date.now() - LAUNCH_DATE) / 3_600_000);
  // ~12 pizzas/hour organic growth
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
  const [state, setState] = useState<PizzaCounterState>({
    count: 0,
    phase: "idle",
  });

  const [hasParticipated, setHasParticipated] = useState(false);
  const userTotalRef = useRef(loadUserTotal());
  const [globalCount, setGlobalCount] = useState(() => getSimulatedGlobal(userTotalRef.current));
  const [streakSummary, setStreakSummary] = useState<StreakSummary | null>(null);

  // Milestone tracking
  const milestoneAccum = useRef(0);
  const [bonusReady, setBonusReady] = useState(false);
  const [milestoneProgress, setMilestoneProgress] = useState(0);
  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const summaryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const shareTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const clearAllTimeouts = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (summaryTimeoutRef.current) clearTimeout(summaryTimeoutRef.current);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
  }, []);

  const dismissShare = useCallback(() => {
    setState({ count: 0, phase: "idle" });
    setStreakSummary(null);
  }, []);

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
    setState((prev) => ({ ...prev, phase: "summary" }));

    // After summary, transition to share if meaningful or milestone
    const showShare = wasMilestone || streakCount >= SHARE_THRESHOLD;
    summaryTimeoutRef.current = setTimeout(() => {
      if (showShare) {
        setState((prev) => ({ ...prev, phase: "share" }));
        shareTimeoutRef.current = setTimeout(() => {
          setState({ count: 0, phase: "idle" });
          setStreakSummary(null);
          setIsMilestoneStreak(false);
        }, wasMilestone ? 12000 : 8000);
      } else {
        setState({ count: 0, phase: "idle" });
        setStreakSummary(null);
        setIsMilestoneStreak(false);
      }
    }, wasMilestone ? 4500 : 3500);
  }, []);

  const increment = useCallback((amount = 1) => {
    clearAllTimeouts();
    setHasParticipated(true);

    // Track milestone accumulation
    const prevAccum = milestoneAccum.current;
    milestoneAccum.current += amount;
    const prevMilestone = Math.floor(prevAccum / MILESTONE_INTERVAL);
    const newMilestone = Math.floor(milestoneAccum.current / MILESTONE_INTERVAL);
    if (newMilestone > prevMilestone) {
      setBonusReady(true);
    }

    // Update milestone progress
    setMilestoneProgress((milestoneAccum.current % MILESTONE_INTERVAL) / MILESTONE_INTERVAL);

    setState((prev) => ({
      count: prev.count + amount,
      phase: "active",
    }));

    // 3s inactivity → celebrate → summary
    timeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, phase: "celebrating" }));
      celebrateTimeoutRef.current = setTimeout(() => {
        setState((prev) => {
          finishStreak(prev.count, false);
          return prev;
        });
      }, 1800);
    }, 3000);
  }, [clearAllTimeouts, finishStreak]);

  const claimBonus = useCallback(() => {
    if (!bonusReady) return;
    setBonusReady(false);
    setIsMilestoneStreak(true);
    clearAllTimeouts();

    setState((prev) => ({
      count: prev.count + BONUS_AMOUNT,
      phase: "active",
    }));

    timeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, phase: "celebrating" }));
      celebrateTimeoutRef.current = setTimeout(() => {
        setState((prev) => {
          finishStreak(prev.count, true);
          return prev;
        });
      }, 1800);
    }, 3000);
  }, [bonusReady, clearAllTimeouts, finishStreak]);

  // Update global count periodically
  useEffect(() => {
    const id = setInterval(() => {
      setGlobalCount(getSimulatedGlobal(userTotalRef.current));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{ state, increment, bonusReady, claimBonus, hasParticipated, globalCount, streakSummary, dismissShare, milestoneProgress, isMilestoneStreak }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

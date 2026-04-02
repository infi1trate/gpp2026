import { createContext, useContext, useCallback, useRef, useState, type ReactNode } from "react";

interface PizzaCounterState {
  count: number;
  visible: boolean;
  celebrating: boolean;
}

interface PizzaCounterContextValue {
  state: PizzaCounterState;
  increment: (amount?: number) => void;
  bonusReady: boolean;
  claimBonus: () => void;
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

const MILESTONE_INTERVAL = 1000;
const BONUS_AMOUNT = 1000;

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PizzaCounterState>({
    count: 0,
    visible: false,
    celebrating: false,
  });

  // Milestone tracking — only counts non-bonus increments
  const milestoneAccum = useRef(0);
  const [bonusReady, setBonusReady] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const increment = useCallback((amount = 1) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

    // Track milestone accumulation (non-bonus clicks only)
    const prevAccum = milestoneAccum.current;
    milestoneAccum.current += amount;
    const prevMilestone = Math.floor(prevAccum / MILESTONE_INTERVAL);
    const newMilestone = Math.floor(milestoneAccum.current / MILESTONE_INTERVAL);
    if (newMilestone > prevMilestone) {
      setBonusReady(true);
    }

    setState((prev) => ({
      count: prev.count + amount,
      visible: true,
      celebrating: false,
    }));

    timeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, celebrating: true }));
      hideTimeoutRef.current = setTimeout(() => {
        setState({ count: 0, visible: false, celebrating: false });
      }, 1800);
    }, 3000);
  }, []);

  const claimBonus = useCallback(() => {
    if (!bonusReady) return;
    setBonusReady(false);

    // Add bonus to tally but NOT to milestoneAccum
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

    setState((prev) => ({
      count: prev.count + BONUS_AMOUNT,
      visible: true,
      celebrating: false,
    }));

    timeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, celebrating: true }));
      hideTimeoutRef.current = setTimeout(() => {
        setState({ count: 0, visible: false, celebrating: false });
      }, 1800);
    }, 3000);
  }, [bonusReady]);

  return (
    <PizzaCounterContext.Provider value={{ state, increment, bonusReady, claimBonus }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

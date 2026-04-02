import { createContext, useContext, useCallback, useRef, useState, type ReactNode } from "react";

interface PizzaCounterState {
  count: number;
  visible: boolean;
  celebrating: boolean;
}

interface PizzaCounterContextValue {
  state: PizzaCounterState;
  increment: (amount?: number) => void;
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PizzaCounterState>({
    count: 0,
    visible: false,
    celebrating: false,
  });

  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const increment = useCallback((amount = 1) => {
    // Clear any pending dismiss/celebration timers
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);

    setState((prev) => ({
      count: prev.count + amount,
      visible: true,
      celebrating: false,
    }));

    // After 3s of no interaction → celebrate then hide
    timeoutRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, celebrating: true }));

      // After celebration animation (1.2s) → hide and reset
      hideTimeoutRef.current = setTimeout(() => {
        setState({ count: 0, visible: false, celebrating: false });
      }, 1800);
    }, 3000);
  }, []);

  return (
    <PizzaCounterContext.Provider value={{ state, increment }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

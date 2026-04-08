import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

/**
 * Modal Orchestrator — centralized priority-based modal manager.
 *
 * Priority tiers:
 *   1 = passive (toasts, speech bubbles) — always visible, not managed
 *   2 = contextual (streak counter, leaderboard, share prompt) — one at a time
 *   3 = critical (bonus modes, results) — overrides all lower priorities
 *
 * Rules:
 *   - Only one P2 modal visible at a time (latest registrant wins)
 *   - P3 modals suppress all P2 modals
 *   - Same-priority modals replace each other
 *   - When a P3 modal closes, the most recent P2 modal (if any) becomes visible
 */

export type ModalPriority = 1 | 2 | 3;

interface ModalSlot {
  id: string;
  priority: ModalPriority;
  active: boolean;
  registeredAt: number;
}

interface ModalOrchestratorContextValue {
  register: (id: string, priority: ModalPriority) => void;
  unregister: (id: string) => void;
  setActive: (id: string, active: boolean) => void;
  isVisible: (id: string) => boolean;
}

const ModalOrchestratorContext = createContext<ModalOrchestratorContextValue | null>(null);

export function useModalOrchestrator() {
  const ctx = useContext(ModalOrchestratorContext);
  if (!ctx) throw new Error("useModalOrchestrator must be inside ModalOrchestratorProvider");
  return ctx;
}

/**
 * Hook for components to register with the orchestrator.
 * Returns whether this modal should currently be visible.
 */
export function useModalSlot(id: string, priority: ModalPriority, wantsToShow: boolean): boolean {
  const { register, unregister, setActive, isVisible } = useModalOrchestrator();

  useEffect(() => {
    register(id, priority);
    return () => unregister(id);
  }, [id, priority, register, unregister]);

  useEffect(() => {
    setActive(id, wantsToShow);
  }, [id, wantsToShow, setActive]);

  return isVisible(id);
}

export function ModalOrchestratorProvider({ children }: { children: ReactNode }) {
  const slotsRef = useRef<Map<string, ModalSlot>>(new Map());
  const [, forceRender] = useState(0);

  const rerender = useCallback(() => forceRender(c => c + 1), []);

  const register = useCallback((id: string, priority: ModalPriority) => {
    if (!slotsRef.current.has(id)) {
      slotsRef.current.set(id, { id, priority, active: false, registeredAt: Date.now() });
    }
  }, []);

  const unregister = useCallback((id: string) => {
    if (slotsRef.current.delete(id)) {
      rerender();
    }
  }, [rerender]);

  const setActive = useCallback((id: string, active: boolean) => {
    const slot = slotsRef.current.get(id);
    if (slot && slot.active !== active) {
      slot.active = active;
      if (active) slot.registeredAt = Date.now(); // bump timestamp on activation
      rerender();
    }
  }, [rerender]);

  const isVisible = useCallback((id: string): boolean => {
    const slots = slotsRef.current;
    const target = slots.get(id);
    if (!target || !target.active) return false;

    // P1 modals are always visible (passive)
    if (target.priority === 1) return true;

    // Check if any P3 modal is active
    const hasP3 = Array.from(slots.values()).some(s => s.priority === 3 && s.active);

    // P2 modals are suppressed when P3 is active
    if (target.priority === 2) {
      if (hasP3) return false;
      // Only the most recently activated P2 modal is visible
      const activeP2 = Array.from(slots.values())
        .filter(s => s.priority === 2 && s.active);
      if (activeP2.length <= 1) return true;
      // Latest activation wins
      const latest = activeP2.reduce((a, b) => a.registeredAt > b.registeredAt ? a : b);
      return latest.id === id;
    }

    // P3: only the most recently activated P3 wins
    if (target.priority === 3) {
      const activeP3 = Array.from(slots.values())
        .filter(s => s.priority === 3 && s.active);
      if (activeP3.length <= 1) return true;
      const latest = activeP3.reduce((a, b) => a.registeredAt > b.registeredAt ? a : b);
      return latest.id === id;
    }

    return true;
  }, []);

  return (
    <ModalOrchestratorContext.Provider value={{ register, unregister, setActive, isVisible }}>
      {children}
    </ModalOrchestratorContext.Provider>
  );
}

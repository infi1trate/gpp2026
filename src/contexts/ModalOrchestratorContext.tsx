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
 *   - When P3 activates, all P2 modals are deactivated (queue cleared)
 *   - Post-bonus: only ONE P2 modal is allowed (first to activate wins)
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
  /** Deactivate all P2 modals (called when P3 takes over) */
  clearP2Queue: () => void;
  /** Begin post-bonus window: only the first P2 modal to activate will be shown */
  beginPostBonusWindow: () => void;
  /** Check if a P3 modal is currently active */
  hasActiveP3: () => boolean;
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

  // Post-bonus window: only the first P2 modal to activate gets shown
  const postBonusActiveRef = useRef(false);
  const postBonusClaimedByRef = useRef<string | null>(null);
  const postBonusTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const rerender = useCallback(() => forceRender(c => c + 1), []);

  const register = useCallback((id: string, priority: ModalPriority) => {
    if (!slotsRef.current.has(id)) {
      slotsRef.current.set(id, { id, priority, active: false, registeredAt: Date.now() });
    }
  }, []);

  const unregister = useCallback((id: string) => {
    if (slotsRef.current.delete(id)) {
      if (postBonusClaimedByRef.current === id) {
        postBonusClaimedByRef.current = null;
      }
      rerender();
    }
  }, [rerender]);

  const setActive = useCallback((id: string, active: boolean) => {
    const slot = slotsRef.current.get(id);
    if (!slot) return;

    if (slot.active === active) return;
    slot.active = active;
    if (active) slot.registeredAt = Date.now();

    // When a P3 modal activates, clear all P2 and reset post-bonus window
    if (active && slot.priority === 3) {
      postBonusActiveRef.current = false;
      postBonusClaimedByRef.current = null;
      if (postBonusTimerRef.current) clearTimeout(postBonusTimerRef.current);

      // Deactivate all P2 modals
      for (const s of slotsRef.current.values()) {
        if (s.priority === 2 && s.active) {
          s.active = false;
        }
      }
    }

    // Post-bonus: first P2 to activate claims the slot
    if (active && slot.priority === 2 && postBonusActiveRef.current) {
      if (postBonusClaimedByRef.current === null) {
        postBonusClaimedByRef.current = id;
      }
    }

    rerender();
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

      // Post-bonus window: only the claimed P2 is visible
      if (postBonusActiveRef.current && postBonusClaimedByRef.current !== null) {
        return postBonusClaimedByRef.current === id;
      }

      // Normal mode: only the most recently activated P2 modal is visible
      const activeP2 = Array.from(slots.values())
        .filter(s => s.priority === 2 && s.active);
      if (activeP2.length <= 1) return true;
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

  const clearP2Queue = useCallback(() => {
    for (const s of slotsRef.current.values()) {
      if (s.priority === 2 && s.active) {
        s.active = false;
      }
    }
    rerender();
  }, [rerender]);

  const beginPostBonusWindow = useCallback(() => {
    postBonusActiveRef.current = true;
    postBonusClaimedByRef.current = null;

    // Auto-expire post-bonus window after 15s
    if (postBonusTimerRef.current) clearTimeout(postBonusTimerRef.current);
    postBonusTimerRef.current = setTimeout(() => {
      postBonusActiveRef.current = false;
      postBonusClaimedByRef.current = null;
    }, 15000);
  }, []);

  const hasActiveP3 = useCallback((): boolean => {
    return Array.from(slotsRef.current.values()).some(s => s.priority === 3 && s.active);
  }, []);

  return (
    <ModalOrchestratorContext.Provider value={{
      register, unregister, setActive, isVisible,
      clearP2Queue, beginPostBonusWindow, hasActiveP3,
    }}>
      {children}
    </ModalOrchestratorContext.Provider>
  );
}

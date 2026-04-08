import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

/**
 * Modal Orchestrator — centralized priority-based modal manager.
 *
 * Priority tiers:
 *   1 = passive (toasts, speech bubbles) — always visible, not managed
 *   2 = contextual (streak counter, leaderboard, share prompt) — strictly one at a time
 *   3 = critical (bonus modes, results) — overrides all lower priorities
 *
 * Strict conflict rules:
 *   - NEVER two P2 modals simultaneously — new P2 forcefully deactivates old ones
 *   - P3 blocks ALL P2 modals and clears the queue
 *   - Post-bonus: only ONE P2 modal allowed (first to activate wins, rest blocked)
 *   - Same-priority modals replace each other instantly
 *   - Gameplay modes (P3) block everything below
 */

export type ModalPriority = 1 | 2 | 3;

interface ModalSlot {
  id: string;
  priority: ModalPriority;
  active: boolean;
  registeredAt: number;
}

// The single visible P2 modal ID — source of truth for conflict prevention
type OrchestratorState = {
  visibleP2Id: string | null;
  visibleP3Id: string | null;
  postBonusActive: boolean;
  postBonusClaimed: string | null;
  revision: number; // bump to force re-render
};

interface ModalOrchestratorContextValue {
  register: (id: string, priority: ModalPriority) => void;
  unregister: (id: string) => void;
  setActive: (id: string, active: boolean) => void;
  isVisible: (id: string) => boolean;
  clearP2Queue: () => void;
  beginPostBonusWindow: () => void;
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
  const postBonusTimerRef = useRef<ReturnType<typeof setTimeout>>();

  // Single state object drives all visibility — prevents stale closures
  const [orchState, setOrchState] = useState<OrchestratorState>({
    visibleP2Id: null,
    visibleP3Id: null,
    postBonusActive: false,
    postBonusClaimed: null,
    revision: 0,
  });

  const recompute = useCallback(() => {
    const slots = slotsRef.current;

    // Find active P3 (latest wins)
    let visibleP3: ModalSlot | null = null;
    for (const s of slots.values()) {
      if (s.priority === 3 && s.active) {
        if (!visibleP3 || s.registeredAt > visibleP3.registeredAt) {
          visibleP3 = s;
        }
      }
    }

    // Find active P2 — blocked if P3 is active
    let visibleP2: ModalSlot | null = null;
    if (!visibleP3) {
      for (const s of slots.values()) {
        if (s.priority === 2 && s.active) {
          if (!visibleP2 || s.registeredAt > visibleP2.registeredAt) {
            visibleP2 = s;
          }
        }
      }
    }

    setOrchState(prev => {
      const next: OrchestratorState = {
        visibleP2Id: visibleP2?.id ?? null,
        visibleP3Id: visibleP3?.id ?? null,
        postBonusActive: prev.postBonusActive,
        postBonusClaimed: prev.postBonusClaimed,
        revision: prev.revision + 1,
      };

      // Post-bonus enforcement: once a P2 is claimed, block others
      if (next.postBonusActive && visibleP2) {
        if (prev.postBonusClaimed === null) {
          // First P2 to activate claims the slot
          next.postBonusClaimed = visibleP2.id;
          next.visibleP2Id = visibleP2.id;
        } else {
          // Only the claimed modal is visible
          next.visibleP2Id = prev.postBonusClaimed;
          // Verify the claimed modal is still active
          const claimed = slots.get(prev.postBonusClaimed);
          if (!claimed || !claimed.active) {
            next.visibleP2Id = null;
            next.postBonusClaimed = null;
          }
        }
      }

      return next;
    });
  }, []);

  const register = useCallback((id: string, priority: ModalPriority) => {
    if (!slotsRef.current.has(id)) {
      slotsRef.current.set(id, { id, priority, active: false, registeredAt: Date.now() });
    }
  }, []);

  const unregister = useCallback((id: string) => {
    slotsRef.current.delete(id);
    recompute();
  }, [recompute]);

  const setActive = useCallback((id: string, active: boolean) => {
    const slot = slotsRef.current.get(id);
    if (!slot) return;
    if (slot.active === active) return;

    slot.active = active;
    if (active) slot.registeredAt = Date.now();

    // When a P3 activates, force-deactivate all P2 modals
    if (active && slot.priority === 3) {
      for (const s of slotsRef.current.values()) {
        if (s.priority === 2 && s.active) {
          s.active = false;
        }
      }
      // Reset post-bonus window
      setOrchState(prev => ({
        ...prev,
        postBonusActive: false,
        postBonusClaimed: null,
      }));
      if (postBonusTimerRef.current) clearTimeout(postBonusTimerRef.current);
    }

    // When a new P2 activates, force-deactivate all OTHER P2 modals
    if (active && slot.priority === 2) {
      for (const s of slotsRef.current.values()) {
        if (s.priority === 2 && s.active && s.id !== id) {
          s.active = false;
        }
      }
    }

    recompute();
  }, [recompute]);

  const isVisible = useCallback((id: string): boolean => {
    const slot = slotsRef.current.get(id);
    if (!slot || !slot.active) return false;
    if (slot.priority === 1) return true;
    if (slot.priority === 2) return orchState.visibleP2Id === id;
    if (slot.priority === 3) return orchState.visibleP3Id === id;
    return false;
  }, [orchState]);

  const clearP2Queue = useCallback(() => {
    for (const s of slotsRef.current.values()) {
      if (s.priority === 2) s.active = false;
    }
    recompute();
  }, [recompute]);

  const beginPostBonusWindow = useCallback(() => {
    setOrchState(prev => ({
      ...prev,
      postBonusActive: true,
      postBonusClaimed: null,
    }));

    if (postBonusTimerRef.current) clearTimeout(postBonusTimerRef.current);
    postBonusTimerRef.current = setTimeout(() => {
      setOrchState(prev => ({
        ...prev,
        postBonusActive: false,
        postBonusClaimed: null,
      }));
    }, 15000);
  }, []);

  const hasActiveP3 = useCallback((): boolean => {
    return orchState.visibleP3Id !== null;
  }, [orchState]);

  return (
    <ModalOrchestratorContext.Provider value={{
      register, unregister, setActive, isVisible,
      clearP2Queue, beginPostBonusWindow, hasActiveP3,
    }}>
      {children}
    </ModalOrchestratorContext.Provider>
  );
}

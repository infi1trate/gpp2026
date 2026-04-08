import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";

/**
 * Modal Orchestrator — centralized priority-based modal manager.
 *
 * Priority tiers:
 *   1 = passive (toasts, speech bubbles) — always visible, not managed
 *   2 = contextual (streak counter, leaderboard, share prompt) — strictly one at a time
 *   3 = critical (bonus modes, results) — overrides all lower priorities
 *
 * Timing & pacing:
 *   - P2 transitions have a 600ms cooldown to prevent flickering
 *   - Post-bonus breathing room: 1.2s delay before any P2 can appear
 *   - P3→P2 transition includes a settling period
 *   - Rapid-fire P2 activations are debounced
 */

export type ModalPriority = 1 | 2 | 3;

interface ModalSlot {
  id: string;
  priority: ModalPriority;
  active: boolean;
  registeredAt: number;
}

type OrchestratorState = {
  visibleP2Id: string | null;
  visibleP3Id: string | null;
  postBonusActive: boolean;
  postBonusClaimed: string | null;
  /** P2 modals are frozen (invisible) until this timestamp */
  p2CooldownUntil: number;
  revision: number;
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

// ── Timing constants ──
const P2_TRANSITION_COOLDOWN = 600;   // ms between P2 modal switches
const POST_BONUS_BREATHING = 1200;    // ms delay before P2 appears after P3 ends
const POST_BONUS_WINDOW_TTL = 15000;  // ms post-bonus exclusive window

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
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const [orchState, setOrchState] = useState<OrchestratorState>({
    visibleP2Id: null,
    visibleP3Id: null,
    postBonusActive: false,
    postBonusClaimed: null,
    p2CooldownUntil: 0,
    revision: 0,
  });

  const recompute = useCallback(() => {
    const slots = slotsRef.current;
    const now = Date.now();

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
        p2CooldownUntil: prev.p2CooldownUntil,
        revision: prev.revision + 1,
      };

      // Cooldown: if we're within the cooldown window, suppress P2 changes
      if (now < prev.p2CooldownUntil && !visibleP3) {
        // Keep the previous P2 visible (or null if it was cleared)
        next.visibleP2Id = prev.visibleP2Id;
        // But if the previous P2 is no longer active, allow the transition
        if (prev.visibleP2Id) {
          const prevSlot = slots.get(prev.visibleP2Id);
          if (!prevSlot || !prevSlot.active) {
            next.visibleP2Id = null; // old one dismissed, but don't show new one yet (cooldown)
          }
        }
      }

      // Post-bonus enforcement: first P2 to activate claims the slot
      if (next.postBonusActive && visibleP2) {
        if (prev.postBonusClaimed === null) {
          next.postBonusClaimed = visibleP2.id;
          next.visibleP2Id = visibleP2.id;
        } else {
          // Only the claimed modal is visible
          const claimed = slots.get(prev.postBonusClaimed);
          if (claimed && claimed.active) {
            next.visibleP2Id = prev.postBonusClaimed;
          } else {
            next.visibleP2Id = null;
            next.postBonusClaimed = null;
          }
        }
      }

      // P2 transition cooldown: when visible P2 changes, set cooldown
      if (next.visibleP2Id !== prev.visibleP2Id && next.visibleP2Id !== null && prev.visibleP2Id !== null) {
        next.p2CooldownUntil = now + P2_TRANSITION_COOLDOWN;
      }

      return next;
    });
  }, []);

  // Schedule a delayed recompute when cooldown expires
  const schedulePostCooldownRecompute = useCallback((cooldownEnd: number) => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    const delay = Math.max(0, cooldownEnd - Date.now());
    cooldownTimerRef.current = setTimeout(() => recompute(), delay + 50);
  }, [recompute]);

  // Watch for cooldown state and schedule recompute
  useEffect(() => {
    if (orchState.p2CooldownUntil > Date.now()) {
      schedulePostCooldownRecompute(orchState.p2CooldownUntil);
    }
  }, [orchState.p2CooldownUntil, schedulePostCooldownRecompute]);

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
      setOrchState(prev => ({
        ...prev,
        postBonusActive: false,
        postBonusClaimed: null,
        p2CooldownUntil: 0,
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
    if (slot.priority === 2) {
      // Block during cooldown from post-bonus breathing
      if (orchState.p2CooldownUntil > Date.now() && orchState.visibleP2Id !== id) return false;
      return orchState.visibleP2Id === id;
    }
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
    const breathingEnd = Date.now() + POST_BONUS_BREATHING;
    setOrchState(prev => ({
      ...prev,
      postBonusActive: true,
      postBonusClaimed: null,
      p2CooldownUntil: breathingEnd, // Enforce breathing room
    }));

    // Schedule recompute after breathing room
    schedulePostCooldownRecompute(breathingEnd);

    if (postBonusTimerRef.current) clearTimeout(postBonusTimerRef.current);
    postBonusTimerRef.current = setTimeout(() => {
      setOrchState(prev => ({
        ...prev,
        postBonusActive: false,
        postBonusClaimed: null,
      }));
    }, POST_BONUS_WINDOW_TTL);
  }, [schedulePostCooldownRecompute]);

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

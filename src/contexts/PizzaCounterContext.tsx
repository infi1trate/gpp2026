import { createContext, useContext, useCallback, useRef, useState, useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { useModalOrchestrator } from "@/contexts/ModalOrchestratorContext";
import {
  FIRST_BONUS_SCORE,
  SECOND_BONUS_SCORE,
  FINAL_BONUS_SCORE,
  FINALE_UNLOCK_SCORE,
  FINALE_WARMUP_TIER1,
  FINALE_WARMUP_TIER2,
  FINALE_WARMUP_TIER3,
} from "@/lib/gameConstants";
import {
  trackBonusStart,
  trackBonusEnd,
  trackFinaleUnlocked,
  trackFinaleVideoStarted,
  trackFinaleVideoFinished,
  trackFinaleWarmup,
  type BonusType,
} from "@/lib/analytics";
import { stopAllSounds } from "@/lib/audioPreloader";

// ── Finale phases (one-time celebratory sequence; gameplay continues afterward) ──
export type FinalePhase = "idle" | "transition" | "video" | "endcard";

// ── Explicit game states ──
export type GameState =
  | "hero_default"
  | "bonus_blast_intro"
  | "bonus_blast_active"
  | "bonus_blast_outro"
  | "skydrop_intro"
  | "skydrop_active"
  | "skydrop_score"
  | "skydrop_outro"
  | "stack_intro"
  | "stack_active"
  | "stack_score"
  | "stack_outro";

type Phase = "idle" | "active" | "celebrating" | "summary" | "share" | "blast-announce" | "blast-active" | "blast-summary";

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

// ── Milestone info exposed to UI ──
export interface MilestoneInfo {
  nextMilestone: number | null;
  nextBonusType: "bonusBlast" | "skyDrop" | "stackParty" | null;
  progress: number; // 0→1
  label: string;
  almostReady: boolean;
}

interface PizzaCounterContextValue {
  state: PizzaCounterState;
  increment: (amount?: number) => void;
  hasParticipated: boolean;
  globalCount: number;
  streakSummary: StreakSummary | null;
  dismissShare: () => void;
  milestoneProgress: number;
  milestoneInfo: MilestoneInfo;
  isMilestoneStreak: boolean;
  selectedCitySlug: string | null;
  setSelectedCitySlug: (slug: string | null) => void;
  blastRoundActive: boolean;
  endBlastRound: (blastPizzas: number, perf?: { hits?: number }) => void;
  endSkyDrop: (skyDropPizzas: number, perf?: { rewards?: number; chests?: number; damage?: number; bitcoin?: number; max_combo?: number }) => void;
  endStackParty: (stackPizzas: number, perf?: { stacks_placed?: number; max_height?: number; best_combo?: number; toppled?: boolean }) => void;
  pinActivityLevel: "idle" | "active" | "burst";
  blastState: GameState;
  frozenComboCount: number;
  skydropUsed: boolean;
  lifetimePizzas: number;
  totalPizzas: number;
  skydropProgress: number;
  setSkydropProgress: (p: number) => void;
  stackProgress: number;
  setStackProgress: (p: number) => void;
  bonusChainMultiplier: number;
  // ── Finale ──
  finalePhase: FinalePhase;
  startFinaleVideo: () => void;
  finishFinaleVideo: () => void;
  playAgain: () => void;
  closeFinale: () => void;
  finaleWarmupTier: 0 | 1 | 2 | 3;
}

const PizzaCounterContext = createContext<PizzaCounterContextValue | null>(null);

export function usePizzaCounter() {
  const ctx = useContext(PizzaCounterContext);
  if (!ctx) throw new Error("usePizzaCounter must be inside PizzaCounterProvider");
  return ctx;
}

/** Safe version that returns null outside the provider instead of throwing */
export function usePizzaCounterOptional() {
  return useContext(PizzaCounterContext);
}

// ── Milestone thresholds (sourced from gameConstants) ──
const BLAST_MILESTONES = [FIRST_BONUS_SCORE];
const SKYDROP_THRESHOLD = SECOND_BONUS_SCORE;
const STACK_THRESHOLD = FINAL_BONUS_SCORE;
const ALL_MILESTONES_SORTED = [...BLAST_MILESTONES, SKYDROP_THRESHOLD, STACK_THRESHOLD].sort((a, b) => a - b);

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

// ── Centralized milestone logic ──
function getValidMilestones(skydropUsed: boolean, stackUsed: boolean): number[] {
  const milestones = [...BLAST_MILESTONES];
  if (!skydropUsed) milestones.push(SKYDROP_THRESHOLD);
  if (!stackUsed) milestones.push(STACK_THRESHOLD);
  return milestones.sort((a, b) => a - b);
}

function getMilestoneInfo(total: number, claimed: Set<number>, skydropUsed: boolean, stackUsed: boolean): MilestoneInfo {
  const valid = getValidMilestones(skydropUsed, stackUsed);
  let nextMilestone: number | null = null;
  for (const m of valid) {
    if (m > total && !claimed.has(m)) {
      nextMilestone = m;
      break;
    }
  }

  if (nextMilestone === null) {
    return { nextMilestone: null, nextBonusType: null, progress: 0, label: "", almostReady: false };
  }

  const nextBonusType: "bonusBlast" | "skyDrop" | "stackParty" =
    (nextMilestone === SKYDROP_THRESHOLD && !skydropUsed) ? "skyDrop" :
    (nextMilestone === STACK_THRESHOLD && !stackUsed) ? "stackParty" :
    "bonusBlast";

  let prev = 0;
  for (const m of valid) {
    if (m <= total) prev = m;
  }

  const range = nextMilestone - prev;
  const progress = range > 0 ? Math.min((total - prev) / range, 1) : 0;
  const almostReady = progress >= 0.85;

  let label: string;
  if (almostReady) {
    label = nextBonusType === "skyDrop" ? "Sky Drop almost ready" : nextBonusType === "stackParty" ? "Stack Party almost ready" : "Bonus almost ready";
  } else {
    label = nextBonusType === "skyDrop"
      ? `Sky Drop at ${nextMilestone.toLocaleString()}`
      : nextBonusType === "stackParty"
      ? `Stack Party at ${nextMilestone.toLocaleString()}`
      : `Next bonus at ${nextMilestone.toLocaleString()}`;
  }

  return { nextMilestone, nextBonusType, progress, label, almostReady };
}

/** Find milestones crossed between prev and next (blast only, since skydrop is handled separately) */
function findCrossedBlastMilestones(prevTotal: number, newTotal: number, claimed: Set<number>): number[] {
  return BLAST_MILESTONES.filter(m => prevTotal < m && newTotal >= m && !claimed.has(m));
}

// ── Persistence (hidden lifetime total only) ──
const STORAGE_KEY = "gpp_user_pizza_total";

function loadUserTotal(): number {
  try { return parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10) || 0; } catch { return 0; }
}
function saveUserTotal(total: number) {
  try { localStorage.setItem(STORAGE_KEY, String(total)); } catch {}
}

type PendingBonus = {
  type: "bonusBlast" | "skyDrop" | "stackParty";
  threshold: number;
} | null;

function getNextEligibleBonus(total: number, claimed: Set<number>, skydropUsed: boolean, stackUsed: boolean): PendingBonus {
  if (!skydropUsed && total >= SKYDROP_THRESHOLD && !claimed.has(SKYDROP_THRESHOLD)) {
    return { type: "skyDrop", threshold: SKYDROP_THRESHOLD };
  }

  if (!stackUsed && total >= STACK_THRESHOLD && !claimed.has(STACK_THRESHOLD)) {
    return { type: "stackParty", threshold: STACK_THRESHOLD };
  }

  const nextBlast = BLAST_MILESTONES.find((milestone) => total >= milestone && !claimed.has(milestone));
  return nextBlast ? { type: "bonusBlast", threshold: nextBlast } : null;
}

// ── Debug logger ──
function debugLog(event: string, data?: Record<string, unknown>) {
  console.log(`[MILESTONE] ${event}`, data ?? "");
}

export function PizzaCounterProvider({ children }: { children: ReactNode }) {
  const { clearP2Queue, beginPostBonusWindow } = useModalOrchestrator();
  const [state, setState] = useState<PizzaCounterState>({ count: 0, phase: "idle" });
  const countRef = useRef(0);
  const [hasParticipated, setHasParticipated] = useState(false);

  const lifetimeTotalRef = useRef(loadUserTotal());
  const [lifetimePizzas, setLifetimePizzas] = useState(lifetimeTotalRef.current);
  const sessionCommittedRef = useRef(0);
  const committedVisibleBaseRef = useRef(0);

  // totalPizzas = current session total only (milestones must never use lifetime totals)
  const [totalPizzas, setTotalPizzas] = useState(0);
  const totalPizzasRef = useRef(0);

  const [globalCount, setGlobalCount] = useState(() => getSimulatedGlobal(lifetimeTotalRef.current));
  const [streakSummary, setStreakSummary] = useState<StreakSummary | null>(null);

  // Session-only milestone consumption
  const claimedRef = useRef<Set<number>>(new Set());
  const queuedBonusRef = useRef<PendingBonus>(null);

  const skydropUsedRef = useRef(false);
  const [skydropUsed, setSkydropUsed] = useState(false);
  const stackUsedRef = useRef(false);
  const [stackUsed, setStackUsed] = useState(false);

  const [milestoneInfo, setMilestoneInfo] = useState<MilestoneInfo>(() =>
    getMilestoneInfo(0, claimedRef.current, false, false)
  );

  const [isMilestoneStreak, setIsMilestoneStreak] = useState(false);
  const [selectedCitySlug, setSelectedCitySlug] = useState<string | null>(null);
  const [blastRoundActive, setBlastRoundActive] = useState(false);
  const [gameState, setGameState] = useState<GameState>("hero_default");
  const [skydropProgress, setSkydropProgress] = useState(0);
  const [stackProgress, setStackProgress] = useState(0);
  const gameStateRef = useRef<GameState>("hero_default");
  const [frozenComboCount, setFrozenComboCount] = useState(0);
  const bonusPendingRef = useRef(false);
  const preBlastCountRef = useRef(0);
  const chainCountRef = useRef(0);
  const [bonusChainMultiplier, setBonusChainMultiplier] = useState(1);

  // ── Finale state ──
  const [finalePhase, setFinalePhaseState] = useState<FinalePhase>("idle");
  const finalePhaseRef = useRef<FinalePhase>("idle");
  const setFinalePhase = useCallback((p: FinalePhase) => {
    finalePhaseRef.current = p;
    setFinalePhaseState(p);
  }, []);
  const finaleTriggeredRef = useRef(false);

  // ── Bonus timing (PostHog) ──
  const bonusStartedAtRef = useRef<number | null>(null);
  const activeBonusTypeRef = useRef<BonusType | null>(null);
  const activeBonusTriggerScoreRef = useRef<number>(0);

  const emitBonusStart = useCallback((type: BonusType, triggerScore: number) => {
    bonusStartedAtRef.current = performance.now();
    activeBonusTypeRef.current = type;
    activeBonusTriggerScoreRef.current = triggerScore;
    trackBonusStart(type, {
      trigger_score: triggerScore,
      chain_multiplier: 1 + chainCountRef.current * 0.5,
      lifetime_pizzas: lifetimeTotalRef.current,
      city_slug: selectedCitySlug,
    });
  }, [selectedCitySlug]);

  const emitBonusEnd = useCallback((type: BonusType, pizzasAwarded: number, extra?: Record<string, unknown>) => {
    const startedAt = bonusStartedAtRef.current;
    trackBonusEnd(type, {
      trigger_score: activeBonusTriggerScoreRef.current,
      chain_multiplier: 1 + chainCountRef.current * 0.5,
      lifetime_pizzas: lifetimeTotalRef.current,
      city_slug: selectedCitySlug,
      duration_ms: startedAt != null ? Math.round(performance.now() - startedAt) : null,
      pizzas_awarded: pizzasAwarded,
      outcome: "completed",
      ...extra,
    });
    bonusStartedAtRef.current = null;
    activeBonusTypeRef.current = null;
  }, [selectedCitySlug]);

  const startFinaleVideo = useCallback(() => {
    trackFinaleVideoStarted({ lifetime_pizzas: lifetimeTotalRef.current, total_pizzas: totalPizzasRef.current, city_slug: selectedCitySlug });
    setFinalePhase("video");
  }, [setFinalePhase, selectedCitySlug]);
  const finishFinaleVideo = useCallback(() => {
    trackFinaleVideoFinished({ lifetime_pizzas: lifetimeTotalRef.current, total_pizzas: totalPizzasRef.current, city_slug: selectedCitySlug });
    setFinalePhase("endcard");
  }, [setFinalePhase, selectedCitySlug]);
  const closeFinale = useCallback(() => setFinalePhase("idle"), [setFinalePhase]);

  // ── Finale warm-up tiers (between Stack 30k and Finale 50k) ──
  const finaleWarmupTier: 0 | 1 | 2 | 3 = (() => {
    if (finalePhase !== "idle" || finaleTriggeredRef.current) return 0;
    if (totalPizzas >= FINALE_WARMUP_TIER3) return 3;
    if (totalPizzas >= FINALE_WARMUP_TIER2) return 2;
    if (totalPizzas >= FINALE_WARMUP_TIER1) return 1;
    return 0;
  })();
  const warmupFiredRef = useRef<{ 1: boolean; 2: boolean; 3: boolean }>({ 1: false, 2: false, 3: false });
  useEffect(() => {
    if (finaleWarmupTier === 0) return;
    if (!warmupFiredRef.current[finaleWarmupTier]) {
      warmupFiredRef.current[finaleWarmupTier] = true;
      trackFinaleWarmup(finaleWarmupTier, {
        score: totalPizzas,
        city_slug: selectedCitySlug,
        lifetime_pizzas: lifetimeTotalRef.current,
      });
      if (finaleWarmupTier === 3) {
        toast("🎬 Finale incoming — keep going!", {
          description: `${(FINALE_UNLOCK_SCORE - totalPizzas).toLocaleString()} pizzas to unlock the finale.`,
          duration: 4000,
        });
      }
    }
  }, [finaleWarmupTier, totalPizzas, selectedCitySlug]);


  const STREAK_WARMUP = 3;
  const warmupRef = useRef(0);
  const warmupTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const [pinActivityLevel, setPinActivityLevel] = useState<"idle" | "active" | "burst">("idle");
  const activityTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const celebrateTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const summaryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const shareTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const blastStartTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const comboRecoveryRef = useRef(false);
  const comboRecoveryTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { countRef.current = state.count; }, [state.count]);
  useEffect(() => {
    gameStateRef.current = gameState;
    console.log(`[MODE] -> ${gameState}`);
  }, [gameState]);

  const clearAllTimeouts = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (celebrateTimeoutRef.current) clearTimeout(celebrateTimeoutRef.current);
    if (summaryTimeoutRef.current) clearTimeout(summaryTimeoutRef.current);
    if (shareTimeoutRef.current) clearTimeout(shareTimeoutRef.current);
    if (blastStartTimeoutRef.current) clearTimeout(blastStartTimeoutRef.current);
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
    if (warmupTimeoutRef.current) clearTimeout(warmupTimeoutRef.current);
  }, []);

  const updateTotalPizzas = useCallback((newSessionTotal: number, lifetimePreviewTotal = lifetimeTotalRef.current) => {
    totalPizzasRef.current = newSessionTotal;
    setTotalPizzas(newSessionTotal);
    setGlobalCount(getSimulatedGlobal(lifetimePreviewTotal));

    const nextInfo = getMilestoneInfo(newSessionTotal, claimedRef.current, skydropUsedRef.current, stackUsedRef.current);
    setMilestoneInfo(nextInfo);

    debugLog("SCORE_UPDATE", {
      totalPizzas: newSessionTotal,
      nextMilestone: nextInfo.nextMilestone,
      nextBonusType: nextInfo.nextBonusType,
      progressPercent: Math.round(nextInfo.progress * 100),
      label: nextInfo.label,
      almostReady: nextInfo.almostReady,
      bonusActive: gameStateRef.current !== "hero_default",
      bonusQueued: queuedBonusRef.current ? `${queuedBonusRef.current.type}:${queuedBonusRef.current.threshold}` : null,
      skydropConsumed: skydropUsedRef.current,
    });
  }, []);

  const commitLifetimePizzas = useCallback((earned: number) => {
    if (earned <= 0) return lifetimeTotalRef.current;
    const nextLifetimeTotal = lifetimeTotalRef.current + earned;
    lifetimeTotalRef.current = nextLifetimeTotal;
    setLifetimePizzas(nextLifetimeTotal);
    saveUserTotal(nextLifetimeTotal);
    return nextLifetimeTotal;
  }, []);

  const claimMilestone = useCallback((milestone: number) => {
    if (!claimedRef.current.has(milestone)) {
      claimedRef.current.add(milestone);
      debugLog("MILESTONE CONSUMED", { milestone });
    }
  }, []);

  const getUncommittedVisibleDelta = useCallback((visibleCount: number) => {
    return Math.max(0, visibleCount - committedVisibleBaseRef.current);
  }, []);

  const commitVisibleProgress = useCallback((visibleCount: number) => {
    const delta = getUncommittedVisibleDelta(visibleCount);
    if (delta <= 0) {
      updateTotalPizzas(sessionCommittedRef.current, lifetimeTotalRef.current);
      return 0;
    }

    sessionCommittedRef.current += delta;
    const nextLifetimeTotal = commitLifetimePizzas(delta);
    committedVisibleBaseRef.current = visibleCount;
    updateTotalPizzas(sessionCommittedRef.current, nextLifetimeTotal);

    debugLog("COMMIT_VISIBLE_PROGRESS", {
      visibleCount,
      delta,
      sessionTotal: sessionCommittedRef.current,
      lifetimeTotal: nextLifetimeTotal,
    });

    return delta;
  }, [commitLifetimePizzas, getUncommittedVisibleDelta, updateTotalPizzas]);

  const resetToIdle = useCallback(() => {
    countRef.current = 0;
    warmupRef.current = 0;
    bonusPendingRef.current = false;
    queuedBonusRef.current = null;
    comboRecoveryRef.current = false;
    committedVisibleBaseRef.current = 0;
    preBlastCountRef.current = 0;
    chainCountRef.current = 0;
    setBonusChainMultiplier(1);
    setBlastRoundActive(false);
    setGameState("hero_default");
    setIsMilestoneStreak(false);
    setState({ count: 0, phase: "idle" });
    setStreakSummary(null);
    updateTotalPizzas(sessionCommittedRef.current, lifetimeTotalRef.current);
  }, [updateTotalPizzas]);

  useEffect(() => () => clearAllTimeouts(), [clearAllTimeouts]);

  // Safety valve: if game state gets stuck in a non-default state, force reset
  // Stack game is infinite — give it 300s; other bonus games get 30s
  useEffect(() => {
    if (gameState === "hero_default") return;
    const isStackState = gameState.startsWith("stack_");
    const timeout = isStackState ? 300_000 : 30_000;
    const safetyTimer = setTimeout(() => {
      console.warn("[SAFETY] Game state stuck in", gameState, "— forcing reset to hero_default");
      clearAllTimeouts();
      bonusPendingRef.current = false;
      queuedBonusRef.current = null;
      comboRecoveryRef.current = false;
      setBlastRoundActive(false);
      setGameState("hero_default");
      setStreakSummary(null);
      setIsMilestoneStreak(false);
      setState((prev) => ({ count: prev.count, phase: "idle" }));
    }, timeout);
    return () => clearTimeout(safetyTimer);
  }, [gameState, clearAllTimeouts]);

  const dismissShare = useCallback(() => {
    clearAllTimeouts();
    resetToIdle();
  }, [clearAllTimeouts, resetToIdle]);

  const finishStreak = useCallback((streakCount: number, wasMilestone: boolean) => {
    commitVisibleProgress(streakCount);

    const newGlobal = getSimulatedGlobal(lifetimeTotalRef.current);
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
        shareTimeoutRef.current = setTimeout(() => resetToIdle(), wasMilestone ? 12000 : 8000);
      } else {
        resetToIdle();
      }
    }, wasMilestone ? 5000 : 4000); // Increased breathing room for result display
  }, [commitVisibleProgress, resetToIdle]);

  const triggerBonusBlast = useCallback((currentCombo: number, milestone: number) => {
    if (bonusPendingRef.current) return;

    bonusPendingRef.current = true;
    queuedBonusRef.current = { type: "bonusBlast", threshold: milestone };
    claimMilestone(milestone);

    debugLog(`QUEUE BONUS BLAST @ ${milestone}`, {
      currentCombo,
      totalPizzas: totalPizzasRef.current,
    });

    setIsMilestoneStreak(true);
    clearAllTimeouts();
    setFrozenComboCount(currentCombo);
    clearP2Queue(); // Dismiss all contextual modals before bonus

    toast("🔥 Bonus Blast starting", { duration: 1400, position: "bottom-center" });

    // 1.2s intentional delay before entering bonus mode
    setTimeout(() => {
      debugLog("START BONUS BLAST", { milestone, totalPizzas: totalPizzasRef.current });
      stopAllSounds();
      setGameState("bonus_blast_intro");
      emitBonusStart("pizza_blast", milestone);

      countRef.current = currentCombo;
      const newGlobal = getSimulatedGlobal(lifetimeTotalRef.current);
      setStreakSummary({
        pizzas: currentCombo,
        title: getStreakTitle(currentCombo),
        globalTotal: newGlobal,
      });

      preBlastCountRef.current = currentCombo;
      setState({ count: currentCombo, phase: "blast-announce" });
      setBlastRoundActive(true);

      setPinActivityLevel("burst");
      if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
      activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 8000);

      // Delay active state until globe animation (900ms) has settled
      blastStartTimeoutRef.current = setTimeout(() => {
        queuedBonusRef.current = null;
        countRef.current = 0;
        setState({ count: 0, phase: "blast-active" });
        setGameState("bonus_blast_active");
      }, 2500);
    }, 1200); // 1.2s pre-bonus breathing
  }, [claimMilestone, clearAllTimeouts, clearP2Queue, emitBonusStart]);

  const triggerSkyDrop = useCallback((currentCombo: number) => {
    if (bonusPendingRef.current) return;

    bonusPendingRef.current = true;
    queuedBonusRef.current = { type: "skyDrop", threshold: SKYDROP_THRESHOLD };
    skydropUsedRef.current = true;
    setSkydropUsed(true);
    claimMilestone(SKYDROP_THRESHOLD);

    debugLog(`QUEUE SKY DROP @ ${SKYDROP_THRESHOLD}`, {
      currentCombo,
      totalPizzas: totalPizzasRef.current,
    });

    setIsMilestoneStreak(true);
    clearAllTimeouts();
    setFrozenComboCount(currentCombo);
    preBlastCountRef.current = currentCombo;
    clearP2Queue(); // Dismiss all contextual modals before bonus

    toast("🪂 Sky Drop starting", { duration: 1400, position: "bottom-center" });

    // 1.2s intentional delay before entering sky drop
    setTimeout(() => {
      debugLog("START SKY DROP", { totalPizzas: totalPizzasRef.current });
      queuedBonusRef.current = null;
      stopAllSounds();
      setGameState("skydrop_intro");
      emitBonusStart("sky_drop", SKYDROP_THRESHOLD);
      setState({ count: currentCombo, phase: "blast-announce" });

      blastStartTimeoutRef.current = setTimeout(() => {
        setGameState("skydrop_active");
      }, 1200);
    }, 1200); // 1.2s pre-bonus breathing
  }, [claimMilestone, clearAllTimeouts, clearP2Queue, emitBonusStart]);

  const triggerStackParty = useCallback((currentCombo: number, milestone: number) => {
    if (bonusPendingRef.current) return;

    bonusPendingRef.current = true;
    queuedBonusRef.current = { type: "stackParty", threshold: milestone };
    stackUsedRef.current = true;
    setStackUsed(true);
    claimMilestone(milestone);

    debugLog(`QUEUE STACK PARTY @ ${milestone}`, { currentCombo, totalPizzas: totalPizzasRef.current });

    setIsMilestoneStreak(true);
    clearAllTimeouts();
    setFrozenComboCount(currentCombo);
    preBlastCountRef.current = currentCombo;
    clearP2Queue();

    toast("📦 Stack the Party starting", { duration: 1400, position: "bottom-center" });

    setTimeout(() => {
      debugLog("START STACK PARTY", { totalPizzas: totalPizzasRef.current });
      queuedBonusRef.current = null;
      stopAllSounds();
      setGameState("stack_intro");
      emitBonusStart("stack_party", milestone);
      setState({ count: currentCombo, phase: "blast-announce" });

      blastStartTimeoutRef.current = setTimeout(() => {
        setGameState("stack_active");
      }, 2000);
    }, 1200);
  }, [claimMilestone, clearAllTimeouts, clearP2Queue, emitBonusStart]);

  const checkBonusTrigger = useCallback((prevTotal: number, newTotal: number, currentCombo: number, force = false) => {
    if (bonusPendingRef.current || gameStateRef.current !== "hero_default") return false;

    const pendingBonus = getNextEligibleBonus(newTotal, claimedRef.current, skydropUsedRef.current, stackUsedRef.current);
    if (!pendingBonus) return false;

    const crossedMilestone = prevTotal < pendingBonus.threshold && newTotal >= pendingBonus.threshold;
    if (!force && !crossedMilestone) return false;

    debugLog("MILESTONE_CHECK", {
      prevTotal,
      newTotal,
      crossedMilestone,
      pendingBonus: `${pendingBonus.type}:${pendingBonus.threshold}`,
      bonusActive: gameStateRef.current !== "hero_default",
      bonusQueued: queuedBonusRef.current ? `${queuedBonusRef.current.type}:${queuedBonusRef.current.threshold}` : null,
      skydropConsumed: skydropUsedRef.current,
    });

    commitVisibleProgress(currentCombo);

    if (pendingBonus.type === "skyDrop") {
      triggerSkyDrop(currentCombo);
    } else if (pendingBonus.type === "stackParty") {
      triggerStackParty(currentCombo, pendingBonus.threshold);
    } else {
      triggerBonusBlast(currentCombo, pendingBonus.threshold);
    }

    return true;
  }, [commitVisibleProgress, triggerBonusBlast, triggerSkyDrop, triggerStackParty]);

  const increment = useCallback((amount = 1) => {
    if (bonusPendingRef.current || gameStateRef.current !== "hero_default") return;
    // Finale runs as an overlay; gameplay continues after. Only block input during transition/video.
    if (finalePhaseRef.current === "transition" || finalePhaseRef.current === "video") return;

    setHasParticipated(true);

    setPinActivityLevel("active");
    if (activityTimeoutRef.current) clearTimeout(activityTimeoutRef.current);
    activityTimeoutRef.current = setTimeout(() => setPinActivityLevel("idle"), 5000);

    if (comboRecoveryRef.current) {
      comboRecoveryRef.current = false;
      if (comboRecoveryTimeoutRef.current) clearTimeout(comboRecoveryTimeoutRef.current);
      clearAllTimeouts();
    } else if (state.phase === "idle" || (state.phase !== "active" && state.phase !== "blast-active" && state.phase !== "blast-announce" && warmupRef.current < STREAK_WARMUP)) {
      if (warmupRef.current < STREAK_WARMUP) {
        warmupRef.current += 1;
        if (warmupTimeoutRef.current) clearTimeout(warmupTimeoutRef.current);

        if (warmupRef.current < STREAK_WARMUP) {
          warmupTimeoutRef.current = setTimeout(() => { warmupRef.current = 0; }, 3000);
          return;
        }
        clearAllTimeouts();
        amount = STREAK_WARMUP;
      }
    } else {
      clearAllTimeouts();
    }

    const nextCount = countRef.current + amount;
    countRef.current = nextCount;
    setState({ count: nextCount, phase: "active" });

    const prevTotal = totalPizzasRef.current;
    const uncommittedDelta = getUncommittedVisibleDelta(nextCount);
    const newTotal = sessionCommittedRef.current + uncommittedDelta;
    const lifetimePreview = lifetimeTotalRef.current + uncommittedDelta;
    updateTotalPizzas(newTotal, lifetimePreview);

    // ── Finale trigger: 50,000 pizzas delivered (one-time, non-resetting) ──
    // Score and streak are preserved; spawning is briefly paused by the overlay only.
    if (!finaleTriggeredRef.current && newTotal >= FINALE_UNLOCK_SCORE) {
      finaleTriggeredRef.current = true;
      trackFinaleUnlocked({ lifetime_pizzas: lifetimeTotalRef.current, total_pizzas: newTotal, city_slug: selectedCitySlug });
      setFinalePhase("transition");
      // Continue normal flow: do not clamp score, do not interrupt streak/bonus pipeline.
    }

    const didQueueBonus = checkBonusTrigger(prevTotal, newTotal, nextCount);
    if (didQueueBonus || bonusPendingRef.current) return;

    timeoutRef.current = setTimeout(() => {
      setState({ count: countRef.current, phase: "celebrating" });
      celebrateTimeoutRef.current = setTimeout(() => {
        finishStreak(countRef.current, false);
      }, 1800);
    }, 3000);
  }, [clearAllTimeouts, finishStreak, getUncommittedVisibleDelta, state.phase, checkBonusTrigger, updateTotalPizzas]);

  const endBlastRound = useCallback((blastPizzas: number, perf?: { hits?: number }) => {
    clearAllTimeouts();
    queuedBonusRef.current = null;
    setGameState("bonus_blast_outro");
    emitBonusEnd("pizza_blast", blastPizzas, perf);

    const prevTotal = totalPizzasRef.current;
    const restoredCount = preBlastCountRef.current + blastPizzas;

    sessionCommittedRef.current += blastPizzas;
    const nextLifetimeTotal = commitLifetimePizzas(blastPizzas);
    committedVisibleBaseRef.current = restoredCount;
    updateTotalPizzas(sessionCommittedRef.current, nextLifetimeTotal);

    const newGlobal = getSimulatedGlobal(nextLifetimeTotal);
    setStreakSummary({
      pizzas: blastPizzas,
      title: "Pizza Blast Bonus 🎯",
      globalTotal: newGlobal,
    });

    countRef.current = restoredCount;
    setBlastRoundActive(false);

    // Outro animation is 900ms — wait for it to complete before releasing to hero_default
    setTimeout(() => {
      gameStateRef.current = "hero_default";
      setGameState("hero_default");
      beginPostBonusWindow(); // Only one P2 modal allowed after bonus
      setState({ count: restoredCount, phase: "summary" });

      // 4s breathing room for result modal before transitioning
      summaryTimeoutRef.current = setTimeout(() => {
        setStreakSummary(null);
        bonusPendingRef.current = false;

        const queuedNextBonus = checkBonusTrigger(prevTotal, totalPizzasRef.current, restoredCount, true);
        if (queuedNextBonus) {
          chainCountRef.current += 1;
          setBonusChainMultiplier(1 + chainCountRef.current * 0.5);
          debugLog("CHAINED BONUS AFTER BLAST", { totalPizzas: totalPizzasRef.current, chainMultiplier: 1 + chainCountRef.current * 0.5 });
          return;
        }

        // No chain — reset multiplier
        chainCountRef.current = 0;
        setBonusChainMultiplier(1);

        comboRecoveryRef.current = true;
        setState({ count: restoredCount, phase: "active" });

        comboRecoveryTimeoutRef.current = setTimeout(() => {
          if (comboRecoveryRef.current) {
            comboRecoveryRef.current = false;
            const finalCount = countRef.current;
            preBlastCountRef.current = 0;
            if (finalCount >= 8) finishStreak(finalCount, false);
            else {
              countRef.current = 0;
              committedVisibleBaseRef.current = 0;
              setIsMilestoneStreak(false);
              setState({ count: 0, phase: "idle" });
              updateTotalPizzas(sessionCommittedRef.current, lifetimeTotalRef.current);
            }
          }
        }, 10000);
      }, 4000);
    }, 1000); // Matches blast outro animation (900ms + 100ms buffer)
  }, [checkBonusTrigger, clearAllTimeouts, commitLifetimePizzas, finishStreak, updateTotalPizzas, beginPostBonusWindow, emitBonusEnd]);

  const endSkyDrop = useCallback((skyDropPizzas: number, perf?: { rewards?: number; chests?: number; damage?: number; bitcoin?: number; max_combo?: number }) => {
    clearAllTimeouts();
    queuedBonusRef.current = null;
    setGameState("skydrop_score");
    emitBonusEnd("sky_drop", skyDropPizzas, perf);

    const prevTotal = totalPizzasRef.current;
    const restoredCount = preBlastCountRef.current + skyDropPizzas;

    sessionCommittedRef.current += skyDropPizzas;
    const nextLifetimeTotal = commitLifetimePizzas(skyDropPizzas);
    committedVisibleBaseRef.current = restoredCount;
    updateTotalPizzas(sessionCommittedRef.current, nextLifetimeTotal);

    const newGlobal = getSimulatedGlobal(nextLifetimeTotal);
    setStreakSummary({
      pizzas: skyDropPizzas,
      title: "Benny's Sky Drop 🪂",
      globalTotal: newGlobal,
    });

    countRef.current = restoredCount;

    setTimeout(() => {
      setGameState("skydrop_outro");
    }, 5500);

    setTimeout(() => {
      gameStateRef.current = "hero_default";
      setGameState("hero_default");
      beginPostBonusWindow();
      setStreakSummary(null);
      setIsMilestoneStreak(false);
      bonusPendingRef.current = false;

      // Check for chained bonus instead of auto-claiming
      const queuedNextBonus = checkBonusTrigger(prevTotal, totalPizzasRef.current, restoredCount, true);
      if (queuedNextBonus) {
        chainCountRef.current += 1;
        setBonusChainMultiplier(1 + chainCountRef.current * 0.5);
        debugLog("CHAINED BONUS AFTER SKYDROP", { totalPizzas: totalPizzasRef.current, chainMultiplier: 1 + chainCountRef.current * 0.5 });
        return;
      }

      // No chain — reset multiplier
      chainCountRef.current = 0;
      setBonusChainMultiplier(1);

      comboRecoveryRef.current = true;
      setState({ count: restoredCount, phase: "active" });
      updateTotalPizzas(totalPizzasRef.current, lifetimeTotalRef.current);

      comboRecoveryTimeoutRef.current = setTimeout(() => {
        if (comboRecoveryRef.current) {
          comboRecoveryRef.current = false;
          const finalCount = countRef.current;
          preBlastCountRef.current = 0;
          if (finalCount >= 8) finishStreak(finalCount, false);
          else {
            countRef.current = 0;
            committedVisibleBaseRef.current = 0;
            setIsMilestoneStreak(false);
            setState({ count: 0, phase: "idle" });
            updateTotalPizzas(sessionCommittedRef.current, lifetimeTotalRef.current);
          }
        }
      }, 8000);
    }, 6500);
  }, [checkBonusTrigger, clearAllTimeouts, commitLifetimePizzas, finishStreak, updateTotalPizzas, beginPostBonusWindow, emitBonusEnd]);


  const endStackParty = useCallback((stackPizzas: number, perf?: { stacks_placed?: number; max_height?: number; best_combo?: number; toppled?: boolean }) => {
    clearAllTimeouts();
    queuedBonusRef.current = null;
    setGameState("stack_score");
    emitBonusEnd("stack_party", stackPizzas, perf);

    const prevTotal = totalPizzasRef.current;
    const restoredCount = preBlastCountRef.current + stackPizzas;

    sessionCommittedRef.current += stackPizzas;
    const nextLifetimeTotal = commitLifetimePizzas(stackPizzas);
    committedVisibleBaseRef.current = restoredCount;
    updateTotalPizzas(sessionCommittedRef.current, nextLifetimeTotal);

    const newGlobal = getSimulatedGlobal(nextLifetimeTotal);
    setStreakSummary({
      pizzas: stackPizzas,
      title: "Stack the Party 📦",
      globalTotal: newGlobal,
    });

    countRef.current = restoredCount;

    setTimeout(() => {
      setGameState("stack_outro");
    }, 3000);

    // Wait for stack_outro + globe return animation (2000ms) + small buffer
    setTimeout(() => {
      gameStateRef.current = "hero_default";
      setGameState("hero_default");
      beginPostBonusWindow();
      setStreakSummary(null);
      setIsMilestoneStreak(false);
      bonusPendingRef.current = false;

      // Check for chained bonus instead of auto-claiming
      const queuedNextBonus = checkBonusTrigger(prevTotal, totalPizzasRef.current, restoredCount, true);
      if (queuedNextBonus) {
        chainCountRef.current += 1;
        setBonusChainMultiplier(1 + chainCountRef.current * 0.5);
        debugLog("CHAINED BONUS AFTER STACK", { totalPizzas: totalPizzasRef.current, chainMultiplier: 1 + chainCountRef.current * 0.5 });
        return;
      }

      // No chain — reset multiplier
      chainCountRef.current = 0;
      setBonusChainMultiplier(1);

      comboRecoveryRef.current = true;
      setState({ count: restoredCount, phase: "active" });
      updateTotalPizzas(totalPizzasRef.current, lifetimeTotalRef.current);

      comboRecoveryTimeoutRef.current = setTimeout(() => {
        if (comboRecoveryRef.current) {
          comboRecoveryRef.current = false;
          const finalCount = countRef.current;
          preBlastCountRef.current = 0;
          if (finalCount >= 8) finishStreak(finalCount, false);
          else {
            countRef.current = 0;
            committedVisibleBaseRef.current = 0;
            setIsMilestoneStreak(false);
            setState({ count: 0, phase: "idle" });
            updateTotalPizzas(sessionCommittedRef.current, lifetimeTotalRef.current);
          }
        }
      }, 8000);
    }, 5200); // 3000ms (stack_outro delay) + 2000ms (globe return) + 200ms buffer
  }, [checkBonusTrigger, clearAllTimeouts, commitLifetimePizzas, finishStreak, updateTotalPizzas, beginPostBonusWindow, emitBonusEnd]);

  useEffect(() => {
    const id = setInterval(() => {
      const previewLifetimeTotal = lifetimeTotalRef.current + Math.max(0, countRef.current - committedVisibleBaseRef.current);
      setGlobalCount(getSimulatedGlobal(previewLifetimeTotal));
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  // ── Full reset for "Play Again" ──
  const playAgain = useCallback(() => {
    clearAllTimeouts();
    finaleTriggeredRef.current = false;
    warmupFiredRef.current = { 1: false, 2: false, 3: false };
    setFinalePhase("idle");
    sessionCommittedRef.current = 0;
    committedVisibleBaseRef.current = 0;
    claimedRef.current = new Set();
    queuedBonusRef.current = null;
    bonusPendingRef.current = false;
    skydropUsedRef.current = false;
    setSkydropUsed(false);
    stackUsedRef.current = false;
    setStackUsed(false);
    chainCountRef.current = 0;
    setBonusChainMultiplier(1);
    countRef.current = 0;
    warmupRef.current = 0;
    setStreakSummary(null);
    setIsMilestoneStreak(false);
    setBlastRoundActive(false);
    setGameState("hero_default");
    setState({ count: 0, phase: "idle" });
    updateTotalPizzas(0, lifetimeTotalRef.current);
  }, [clearAllTimeouts, updateTotalPizzas]);

  return (
    <PizzaCounterContext.Provider value={{
      state, increment, hasParticipated, globalCount, streakSummary, dismissShare,
      milestoneProgress: milestoneInfo.progress,
      milestoneInfo,
      isMilestoneStreak, selectedCitySlug, setSelectedCitySlug,
      blastRoundActive, endBlastRound, endSkyDrop, endStackParty, pinActivityLevel, blastState: gameState,
      frozenComboCount, skydropUsed, lifetimePizzas, totalPizzas,
      skydropProgress, setSkydropProgress,
      stackProgress, setStackProgress,
      bonusChainMultiplier,
      finalePhase, startFinaleVideo, finishFinaleVideo, playAgain, closeFinale,
      finaleWarmupTier,
    }}>
      {children}
    </PizzaCounterContext.Provider>
  );
}

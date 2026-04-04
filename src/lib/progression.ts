// ── Hidden Progression System ──
// Tracks player stats in localStorage and computes a hidden tier (0-3)
// that subtly improves the experience over repeated sessions.
// NEVER expose tier or stats to the user.

const STORAGE_KEY = "gpp_progression";

export interface ProgressionStats {
  lifetimePizzas: number;
  highestCombo: number;
  totalSessions: number;
  totalBoxClicks: number;
  totalBusClicks: number;
  totalSpeechClicks: number;
  totalBonusRounds: number;
  totalCityCardsOpened: number;
  highComboSessions: number; // sessions where combo exceeded 150
}

export type ProgressionTier = 0 | 1 | 2 | 3;

const DEFAULT_STATS: ProgressionStats = {
  lifetimePizzas: 0,
  highestCombo: 0,
  totalSessions: 0,
  totalBoxClicks: 0,
  totalBusClicks: 0,
  totalSpeechClicks: 0,
  totalBonusRounds: 0,
  totalCityCardsOpened: 0,
  highComboSessions: 0,
};

function loadStats(): ProgressionStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    return { ...DEFAULT_STATS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

function saveStats(stats: ProgressionStats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {}
}

// ── Tier computation ──
export function computeTier(stats: ProgressionStats): ProgressionTier {
  // Tier 3
  if (
    stats.lifetimePizzas >= 10_000 ||
    stats.totalBonusRounds >= 20 ||
    stats.highestCombo >= 500
  ) return 3;

  // Tier 2
  if (
    stats.lifetimePizzas >= 2_000 ||
    stats.totalBonusRounds >= 5 ||
    stats.highComboSessions >= 3
  ) return 2;

  // Tier 1
  if (
    stats.lifetimePizzas >= 500 ||
    stats.totalSessions >= 3 ||
    stats.totalBonusRounds >= 1
  ) return 1;

  return 0;
}

// ── Tier-aware config helpers ──
export interface TierConfig {
  speechBubbleChanceBoost: number; // multiplier on base speech chance
  luckyBoxChanceBoost: number;     // multiplier on base lucky chance
  payloadInterval: [number, number]; // hits between payload moments
  bonusDurationMs: number;         // blast round duration
  exitRainCount: number;           // pizza rain emoji count at end of bonus
  phrasePoolTier: ProgressionTier; // which phrase pools to use
  bonusReadyEmphasis: number;      // 1 = normal, 1.2 = stronger glow
}

export function getTierConfig(tier: ProgressionTier): TierConfig {
  switch (tier) {
    case 3:
      return {
        speechBubbleChanceBoost: 1.25,
        luckyBoxChanceBoost: 1.6,
        payloadInterval: [12, 22],
        bonusDurationMs: 15000,
        exitRainCount: 800,
        phrasePoolTier: 3,
        bonusReadyEmphasis: 1.3,
      };
    case 2:
      return {
        speechBubbleChanceBoost: 1.15,
        luckyBoxChanceBoost: 1.3,
        payloadInterval: [14, 26],
        bonusDurationMs: Math.random() < 0.3 ? 13500 + Math.random() * 1500 : 15000,
        exitRainCount: 650,
        phrasePoolTier: 2,
        bonusReadyEmphasis: 1.15,
      };
    case 1:
      return {
        speechBubbleChanceBoost: 1.08,
        luckyBoxChanceBoost: 1.15,
        payloadInterval: [16, 28],
        bonusDurationMs: 15000,
        exitRainCount: 600,
        phrasePoolTier: 1,
        bonusReadyEmphasis: 1.0,
      };
    default:
      return {
        speechBubbleChanceBoost: 1.0,
        luckyBoxChanceBoost: 1.0,
        payloadInterval: [20, 30],
        bonusDurationMs: 15000,
        exitRainCount: 500,
        phrasePoolTier: 0,
        bonusReadyEmphasis: 1.0,
      };
  }
}

// ── Extended phrase pools by tier ──
export const PHRASES_TIER1 = [
  "keep it up!", "pizza chain!", "combo!", "stack em!", "on a roll!",
  "chef's kiss!", "dough rising!", "no stopping!", "oven's hot!", "delivery mode!",
];

export const PHRASES_TIER2 = [
  "MEGA COMBO!", "WORLDWIDE!", "SUPREME!", "LEGENDARY RUN!", "CHEF STATUS!",
  "GLOBAL DELIVERY!", "FULL OVEN!", "MASTERCLASS!", "DOUGH BOSS!", "ABSOLUTE UNIT!",
];

export const PHRASES_TIER3 = [
  "🌟 MYTHIC!", "👑 PIZZA ROYALTY!", "💎 DIAMOND HANDS!", "🏆 HALL OF FAME!",
  "🔥 INFERNO MODE!", "⚡ TRANSCENDENT!", "🌍 WORLD RECORD!", "💥 NUCLEAR OVEN!",
  "🎯 PRECISION CHEF!", "✨ ENLIGHTENED!",
];

// ── Singleton tracker ──
class ProgressionTracker {
  private stats: ProgressionStats;
  private tier: ProgressionTier;
  private config: TierConfig;
  private dirty = false;
  private sessionComboMax = 0;

  constructor() {
    this.stats = loadStats();
    // Increment session count on construction (once per page load)
    this.stats.totalSessions += 1;
    this.tier = computeTier(this.stats);
    this.config = getTierConfig(this.tier);
    saveStats(this.stats);
  }

  getTier(): ProgressionTier { return this.tier; }
  getConfig(): TierConfig { return this.config; }
  getStats(): Readonly<ProgressionStats> { return this.stats; }

  trackBoxClick(type: "normal" | "speech" | "lucky") {
    this.stats.totalBoxClicks += 1;
    if (type === "speech") this.stats.totalSpeechClicks += 1;
    this.dirty = true;
    this.debouncedSave();
  }

  trackBusClick() {
    this.stats.totalBusClicks += 1;
    this.dirty = true;
    this.debouncedSave();
  }

  trackPizzas(amount: number) {
    this.stats.lifetimePizzas += amount;
    this.dirty = true;
    this.debouncedSave();
  }

  trackCombo(comboCount: number) {
    if (comboCount > this.stats.highestCombo) {
      this.stats.highestCombo = comboCount;
      this.dirty = true;
    }
    if (comboCount > this.sessionComboMax) {
      this.sessionComboMax = comboCount;
      if (this.sessionComboMax > 150) {
        // Check if we already counted this session
        // We only increment once per session
        this.stats.highComboSessions = Math.max(
          this.stats.highComboSessions,
          this.stats.totalSessions // Use session count as proxy
        );
        this.dirty = true;
      }
    }
    this.debouncedSave();
  }

  trackBonusRound() {
    this.stats.totalBonusRounds += 1;
    this.dirty = true;
    this.recomputeTier();
    this.debouncedSave();
  }

  trackCityCardOpened() {
    this.stats.totalCityCardsOpened += 1;
    this.dirty = true;
    this.debouncedSave();
  }

  private recomputeTier() {
    const newTier = computeTier(this.stats);
    if (newTier !== this.tier) {
      this.tier = newTier;
      this.config = getTierConfig(newTier);
    }
  }

  private saveTimeout: ReturnType<typeof setTimeout> | null = null;
  private debouncedSave() {
    if (this.saveTimeout) return;
    this.saveTimeout = setTimeout(() => {
      if (this.dirty) {
        this.recomputeTier();
        saveStats(this.stats);
        this.dirty = false;
      }
      this.saveTimeout = null;
    }, 2000);
  }
}

// Single instance for the app lifetime
export const progression = new ProgressionTracker();

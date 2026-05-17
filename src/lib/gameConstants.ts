/**
 * Central scoring + threshold config for the Global Pizza Party game.
 * Tune values here — all components/contexts import from this file.
 */

// ── Per-action scoring ──
export const PIZZA_BOX_SCORE = 20;
export const PIZZA_SLICE_SCORE = 10;
export const BUS_SMASH_SCORE = 100;

// ── Streak hit bonuses (flat, awarded once when reaching N hits in a row) ──
export const STREAK_BONUSES: ReadonlyArray<{ hits: number; bonus: number }> = [
  { hits: 5, bonus: 50 },
  { hits: 10, bonus: 150 },
  { hits: 20, bonus: 400 },
  { hits: 50, bonus: 1500 },
];

// ── Bonus thresholds (session-total points) ──
export const FIRST_BONUS_SCORE = 1_000;   // bonus_1: Pizza Blast
export const SECOND_BONUS_SCORE = 10_000; // bonus_2: Sky Drop
export const FINAL_BONUS_SCORE = 30_000;  // final_bonus: Stack the Party
export const FINALE_UNLOCK_SCORE = 50_000; // triggers finale sequence (one-time per run, gameplay continues)

// ── Finale warm-up tiers (between Stack the Party 30k and Finale 50k) ──
export const FINALE_WARMUP_TIER1 = 38_000; // "Heating up"
export const FINALE_WARMUP_TIER2 = 44_000; // "Almost there"
export const FINALE_WARMUP_TIER3 = 49_000; // "Finale incoming"

// ── Finale ──
export const FINALE_VIDEO_URL =
  "https://www.dropbox.com/scl/fi/kzlju1p7luo6uhypjuqvq/PizzaDAO-Benny-Game-Video540.mp4?rlkey=ag5sv9myru0owugkukm2r9kxu&raw=1";

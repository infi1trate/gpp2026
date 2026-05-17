# PostHog Gameplay Event Tracking

Add a small, consistent set of named events so you can answer:
- How often are parachute boxes and the hero bus actually being tapped?
- How many people enter each bonus round, how long do they last, and how do they score?

All events go through the existing `track()` wrapper in `src/lib/analytics.ts` (already initialized, safe no-op until ready). No new deps.

## Event schema

### 1. Parachute (falling pizza boxes) — `src/components/FallingPizzaBoxes.tsx`

Event: **`parachute_tap`** — fired inside `handleClick`, once per successful tap.

Properties:
- `base_score`: number (always `PIZZA_BOX_SCORE`)
- `combo`: number (`newCombo`)
- `multiplier`: number (`mult` — 1, 1.5, 2, 3)
- `streak_bonus`: number (0 if none, else `streakBonus.bonus`)
- `streak_threshold`: number | null (5/10/20/50 when crossed)
- `total_awarded`: number (`totalAmount`)
- `city_slug`: string | null (`selectedCitySlug`)
- `lifetime_pizzas`: number (from context)
- `phase`: string (`state.phase`)

Sampling: send every tap. Volume is bounded by `MAX_ACTIVE_BURSTS` and human click rate; fine for PostHog.

### 2. Hero bus — `src/components/HeroBus.tsx`

Event: **`bus_tap`** — fired inside `handleBusTap`.

Properties:
- `score`: number (`BUS_SMASH_SCORE`)
- `in_streak`: boolean (the existing `inStreak` flag — second tap within 2s)
- `city_slug`: string | null
- `lifetime_pizzas`: number
- `device_tier`: "low" | "mid" | "high" (`tier`)

### 3. Bonus rounds (Blast / Sky Drop / Stack the Party)

One consistent triad per round so you can compute funnel + duration in PostHog:

- **`bonus_start`** — when the round becomes active
- **`bonus_end`** — when the round resolves (always fires, even if skipped/timed out)
- *(optional)* **`bonus_skip`** — only if user explicitly closes/skips before scoring

Common properties on all three:
- `bonus_type`: `"pizza_blast"` | `"sky_drop"` | `"stack_party"`
- `trigger_score`: number (the milestone that fired it — 1k / 10k / 30k)
- `chain_multiplier`: number (`bonusChainMultiplier`)
- `lifetime_pizzas`: number
- `city_slug`: string | null

Additional on `bonus_end`:
- `duration_ms`: number (from a `performance.now()` stamp captured at start)
- `pizzas_awarded`: number (the value passed to `endBlastRound` / `endSkyDrop` / `endStackParty`)
- `outcome`: `"completed"` | `"skipped"` | `"timeout"`
- Type-specific perf field:
  - Blast: `hits` (taps landed)
  - Sky Drop: `caught`, `missed`, `lanes_used`
  - Stack: `stacks_placed`, `max_height`, `toppled` (boolean)

Wiring point: fire `bonus_start` where the context flips into the matching `GameState` (`bonus_blast_intro`, `skydrop_intro`, `stack_intro`) in `src/contexts/PizzaCounterContext.tsx`, and fire `bonus_end` inside `endBlastRound` / `endSkyDrop` / `endStackParty`. That guarantees one start↔one end per round regardless of which component renders the UI.

The per-bonus components (`PizzaBlastBonus.tsx`, `SkyDrop.tsx`, `StackTheParty.tsx`) only need to forward the perf counters (hits, caught/missed, stacks_placed) into the `end*` calls — small signature additions.

### 4. Finale (cheap freebie while we're here)

- **`finale_unlocked`** — fired once when `FINALE_UNLOCK_SCORE` crosses (in the increment handler that already sets `finaleTriggeredRef.current = true`)
- **`finale_video_started`** / **`finale_video_finished`** — from `startFinaleVideo` / `finishFinaleVideo`

Properties: `lifetime_pizzas`, `total_pizzas`, `city_slug`.

## Files to edit

- `src/lib/analytics.ts` — add named helpers: `trackParachuteTap`, `trackBusTap`, `trackBonusStart`, `trackBonusEnd`, `trackFinale*`. Keeps event names typo-proof.
- `src/components/FallingPizzaBoxes.tsx` — one call inside `handleClick`.
- `src/components/HeroBus.tsx` — one call inside `handleBusTap`.
- `src/contexts/PizzaCounterContext.tsx` — `bonus_start` at each `*_intro` transition; `bonus_end` inside each `end*` round handler; finale events at the existing trigger points. Add a `bonusStartTimeRef` for `duration_ms`.
- `src/components/PizzaBlastBonus.tsx`, `SkyDrop.tsx`, `StackTheParty.tsx` — extend the existing `end*` call sites to pass perf counters (hits / caught / missed / stacks_placed / max_height / toppled). Most of these counters already exist locally.

## What this gets you in PostHog

- Trends: daily `parachute_tap` and `bus_tap` counts; tap-rate per session via `pageviewsPerVisit`-style breakdowns.
- Funnel: `page_open` → `bonus_start{pizza_blast}` → `bonus_end{outcome=completed}`; same for sky_drop and stack_party.
- Performance: median `duration_ms` and `pizzas_awarded` per `bonus_type`, broken down by `device_tier` or `country`.
- Drop-off: `bonus_start` minus `bonus_end{completed}` = abandon rate per bonus.

## Out of scope

- No new tables, no edge functions, no backend changes — purely client analytics.
- Not changing any gameplay logic, scoring, or UI.

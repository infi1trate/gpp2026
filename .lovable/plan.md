## Plumb per-bonus perf counters into `bonus_end`

`emitBonusEnd(type, pizzasAwarded, extra?)` already accepts an `extra` record, and the three round handlers in `PizzaCounterContext.tsx` already forward it. We just need to:

1. Widen the public end-round signatures so each bonus component can hand back its perf counters.
2. Pass the existing local refs/state in each bonus component.

### 1. `src/contexts/PizzaCounterContext.tsx`

Change signatures (interface + `useCallback` definitions, no logic change):

- `endBlastRound: (blastPizzas: number, perf?: { hits?: number }) => void`
- `endSkyDrop: (skyDropPizzas: number, perf?: { rewards?: number; chests?: number; damage?: number; bitcoin?: number; max_combo?: number }) => void`
- `endStackParty: (stackPizzas: number, perf?: { stacks_placed?: number; max_height?: number; best_combo?: number; toppled?: boolean }) => void`

Forward the `perf` object as the third arg into the existing `emitBonusEnd(..., perf)` calls.

### 2. `src/components/PizzaBlastBonus.tsx`

At line 390 in the end-of-round timer, pass perf:
```ts
endBlastRoundRef.current(chainedScore, { hits: hitCountRef.current });
```

### 3. `src/components/SkyDrop.tsx`

At line 560:
```ts
endSkyDropRef.current(chainedTotal, {
  rewards: rewardCountRef.current,
  chests: chestCountRef.current,
  damage: damageCountRef.current,
  bitcoin: bitcoinCountRef.current,
  max_combo: maxComboRef.current,
});
```

### 4. `src/components/StackTheParty.tsx`

At line 273 (collapse end). `triggerCollapse` already knows it's a topple; pieces placed = `stack.length` captured via a ref to avoid stale closure (add `stackLengthRef` updated alongside `setStack`, or read from `stackRef` which already exists nearby). Pass:
```ts
endStackParty(totalScoreRef.current, {
  stacks_placed: stackLengthRef.current,
  max_height: stackLengthRef.current,
  best_combo: bestComboRef.current,
  toppled: true,
});
```

Also call `endStackParty(totalScoreRef.current, { ..., toppled: false })` from the natural end path if one exists (current code only ends via collapse — leave as-is).

No UI, scoring, or gameplay logic changes.

---

## Final PostHog event list

All events fire through `src/lib/analytics.ts` helpers. No-ops until `initAnalytics()` (already wired in `App.tsx`).

### Pageviews / engagement (already live)
| Event | Trigger | Key props |
|---|---|---|
| `page_open` | Every route change (`RouteTracker`) | `path`, `referrer` |
| `section_impression` | First time a tracked section enters viewport | `name` |
| `button_click` | Tracked CTAs | `name` |
| `sponsor_click` | Partner logo/link clicks | `sponsor` |

### Gameplay taps (already live)
| Event | Trigger | Props |
|---|---|---|
| `parachute_tap` | Each pizza-box tap in `FallingPizzaBoxes` | `base_score`, `combo`, `multiplier`, `streak_bonus`, `streak_threshold`, `total_awarded`, `city_slug`, `lifetime_pizzas`, `phase` |
| `bus_tap` | Each hero-bus smash | `score`, `in_streak`, `city_slug`, `lifetime_pizzas`, `device_tier` |

### Bonus rounds (start already live; end gains perf counters with this plan)
Common on every `bonus_start` / `bonus_end`: `bonus_type` (`pizza_blast` \| `sky_drop` \| `stack_party`), `trigger_score`, `chain_multiplier`, `lifetime_pizzas`, `city_slug`.

| Event | Trigger | Additional props |
|---|---|---|
| `bonus_start` | Context flips into `*_intro` phase | — |
| `bonus_end` (pizza_blast) | `endBlastRound` | `duration_ms`, `pizzas_awarded`, `outcome`, **`hits`** |
| `bonus_end` (sky_drop) | `endSkyDrop` | `duration_ms`, `pizzas_awarded`, `outcome`, **`rewards`, `chests`, `damage`, `bitcoin`, `max_combo`** |
| `bonus_end` (stack_party) | `endStackParty` | `duration_ms`, `pizzas_awarded`, `outcome`, **`stacks_placed`, `max_height`, `best_combo`, `toppled`** |

`outcome` is currently `"completed"` for all natural ends. (No skip/timeout paths exist today — placeholder for future.)

### Finale (already live)
| Event | Trigger | Props |
|---|---|---|
| `finale_unlocked` | First time `FINALE_UNLOCK_SCORE` crosses | `lifetime_pizzas`, `total_pizzas`, `city_slug` |
| `finale_video_started` | `startFinaleVideo` | same |
| `finale_video_finished` | `finishFinaleVideo` | same |

---

## What you can build in PostHog with this

- **Trends**: `parachute_tap` / `bus_tap` per day, per device, per country.
- **Funnel per bonus**: `page_open` → `bonus_start{type=X}` → `bonus_end{type=X}`. Abandon rate = start − end.
- **Performance**: median `duration_ms`, `pizzas_awarded`, plus type-specific quality metrics (Sky Drop `max_combo`, Stack `max_height` / `toppled` rate, Blast `hits` per round).
- **Finale conversion**: % of `finale_unlocked` users who reach `finale_video_finished`.

## Goal

After the 3rd bonus (Stack the Party at 30,000), give the player clear, escalating feedback that the finale is approaching — culminating in the existing finale unlock at 50,000.

## UX direction

A persistent, ambient "heating up" signal that lives on the existing pizza counter UI (no new modal — modals would interrupt the climb). Three escalating tiers, all driven by `totalPizzas` between 30,000 and 50,000:

```text
30,000 ──────── 38,000 ──────── 44,000 ──────── 49,000 ── 50,000
  Stack ends    Tier 1          Tier 2          Tier 3    FINALE
                "Heating up"    "Almost there"  "Finale
                                                 incoming"
```

- **Tier 1 — Heating up (≥38k):** counter chip gains a warm amber glow + subtle pulse. Small "🔥 Heating up" label appears beside the score.
- **Tier 2 — Almost there (≥44k):** glow shifts to orange-red, pulse speeds up. A thin progress bar appears under the counter showing distance to 50k. Occasional ember particles drift up from the chip.
- **Tier 3 — Finale incoming (≥49k):** chip flashes red/gold, label reads "FINALE INCOMING", progress bar pulses. One-time toast at exactly 49k: "🎬 Finale incoming — keep going!"

All tiers clear the moment `finalePhase !== "idle"` (finale takes over).

## Files to change

1. **`src/lib/gameConstants.ts`** — add:
   ```ts
   export const FINALE_WARMUP_TIER1 = 38_000;
   export const FINALE_WARMUP_TIER2 = 44_000;
   export const FINALE_WARMUP_TIER3 = 49_000;
   ```

2. **`src/contexts/PizzaCounterContext.tsx`** — expose a derived `finaleWarmupTier: 0 | 1 | 2 | 3` from `totalPizzas` (0 once `finalePhase !== "idle"` or once finale fired). Cheap `useMemo`, no new state.

3. **`src/components/PizzaCounterToast.tsx`** (counter chip) — read `finaleWarmupTier`, apply tier-based classes:
   - glow color + pulse speed via Tailwind classes / inline style on existing chip
   - render label ("Heating up" / "Almost there" / "FINALE INCOMING")
   - render thin progress bar (tier ≥2) showing `(totalPizzas - 30000) / 20000`
   - render lightweight ember particles (tier ≥2) — 3–4 absolutely-positioned divs with existing fade/float animations, no new deps

4. **New `src/lib/analytics.ts` helper** — `trackFinaleWarmup(tier: 1|2|3, score: number)` fired once per tier per run (track via ref in context).

5. **One-time toast at tier 3** — reuse existing toast/sonner pattern already in the project (no new component).

## Tracking (PostHog)

New event: `finale_warmup` with `{ tier, score, city_slug }` — fired once per tier.

## Out of scope

- No changes to bonus games, scoring, finale video, or thresholds.
- No new full-screen overlay (would compete with gameplay).
- No audio additions (can layer in later if desired).

## Open question

Thresholds 38k / 44k / 49k are evenly-ish spaced between 30k → 50k. If you'd rather the heating-up start immediately after Stack ends (at 30k itself), I'll shift Tier 1 to 32k and re-space.

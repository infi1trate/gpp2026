## Goal

Make every bonus easier to reach by boosting per-action scores and streak bonuses. Thresholds (1k / 10k / 30k / 50k finale) stay the same for cleanliness.

## Changes — `src/lib/gameConstants.ts` only

Per-action scoring (roughly 2x):
- `PIZZA_BOX_SCORE`: 10 → **20**
- `PIZZA_SLICE_SCORE`: 5 → **10**
- `BUS_SMASH_SCORE`: 50 → **100**

Streak bonuses (roughly 2x):
- 5 hits: 25 → **50**
- 10 hits: 75 → **150**
- 20 hits: 200 → **400**
- 50 hits: 750 → **1500**

Thresholds unchanged: Bonus 1 at 1,000 · Bonus 2 at 10,000 · Final Bonus at 30,000 · Finale at 50,000.

## Expected pacing impact

- First Pizza Blast (1k): ~50 boxes instead of ~100.
- Sky Drop (10k): reachable in roughly half the time.
- Stack the Party (30k) and Finale (50k): same proportionally easier curve.

## Out of scope

No threshold changes, no UI/copy changes, no context/component logic edits — pure constants tune.

# Fix: high scores not saving to leaderboard

## Root cause

The `submit-score` edge function validates the incoming score with:

```ts
if (!score || score < 1 || score > 100000) → 400 Invalid score
```

Streaks regularly exceed 100,000 (the global counter in the screenshot shows 169,793, and the current #1 DB entry sits at 94,443 — right under the ceiling, suggesting bigger runs have been silently rejected for a while). On the client, `submitScore(...)` failures are only `console.error`'d, so the user sees no feedback and their score never reaches the DB.

## Changes

1. **`supabase/functions/submit-score/index.ts`** — Raise the upper bound. Keep a sanity ceiling to block obviously bogus submissions but well above realistic top runs.
   - New check: `score < 1 || score > 10_000_000` (10M — comfortably above any plausible streak, still rejects garbage / overflow).
   - Keep the `Number(body.score)` coercion and the `!score` guard.

2. **`src/lib/leaderboardApi.ts`** *(optional, small)* — On submit failure, surface a soft toast so future silent failures are visible during the event. (Skip if you'd rather keep this purely a backend fix — let me know.)

## Out of scope

- No DB schema changes; existing `players` / `runs` rows are unaffected.
- No client score-cap change in `PizzaCounterContext`.
- The lost high-score run cannot be retroactively inserted (we don't have the player's IP hash from that session).

## Technical notes

- Edge function will auto-deploy after the edit.
- `best_score` is an integer column — 10M is well within int4 range.
- Rank query and pruning logic are unaffected.

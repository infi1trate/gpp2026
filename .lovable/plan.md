
Goal: perform a surgical gameplay fix only — no hero redesign, no bonus rebalance, no visual detour.

Current findings
- The milestone engine is split across three different totals in `PizzaCounterContext`: `state.count` (live streak UI), `userTotalRef` / `lifetimePizzas` (persisted total), and `projectedLifetime` (temporary milestone math). That is the core disconnect.
- The progress bar still exists in `PizzaCounterToast`, but it only renders when `state.phase === "active"`, so it disappears during idle/transition states instead of acting like reliable system UI.
- Bonus trigger flow is spread across `increment`, `triggerBonusBlast`, `endBlastRound`, and `endSkyDrop`, with queue state handled by refs instead of one explicit queued bonus object.
- `HeroSection` already has no headline click behavior, so that part is a regression check, not a redesign task.
- `skydropUsed` is currently persisted long-term, but the rule is “once per session,” so that state should not behave like a permanent unlock flag.

Implementation plan
1. Create one authoritative total
- Add `totalPizzas` to the context as the only gameplay total used for:
  - tally display
  - milestone checks
  - progress fill
  - next milestone label
  - warning toast
  - bonus transition start
- Update `totalPizzas` immediately on every scoring event:
  - box click
  - bus click
  - Bonus Blast payout
  - Sky Drop payout
- Keep the current streak/combo count as separate presentation state, but remove it from milestone math.
- Remove double-add paths so totals are only mutated once.

2. Centralize milestone logic
- Replace scattered helpers with one milestone selector that returns:
  - previous milestone
  - next valid milestone
  - next bonus type
  - progress percent
  - label text
  - “almost ready” flag
- Use crossed-threshold logic only:
  - `prevTotal < threshold && newTotal >= threshold`
- Track consumed milestones explicitly:
  - blast milestones in a `Set`
  - Sky Drop in a session-scoped flag
- Normalize persisted blast milestone state from `totalPizzas` on load so older/local data cannot desync the engine.

3. Build an explicit queue + transition pipeline
- Add one `queuedBonus` object, e.g. `{ type: "bonusBlast" | "skyDrop", threshold: number } | null`
- After every score mutation, run one `checkForBonusTrigger(prevTotal, newTotal)` function
- If a valid threshold is crossed and no bonus is already active/queued:
  - finish the current click
  - lock further normal scoring
  - freeze streak/combo timeout
  - queue the correct bonus
  - show the 450ms bottom toast
  - immediately start the bonus transition after the toast
- Give Sky Drop priority at 8,000 when eligible
- After `endBlastRound` and `endSkyDrop`, re-run the same checker so chained bonuses fire correctly.

4. Restore the progress / heat bar in the tally module
- Update `PizzaCounterToast` to consume the new milestone object instead of only `milestoneProgress`
- Keep the compact progress row visible during normal hero gameplay, not only while actively clicking
- Add the label:
  - “Next bonus at 1,000”
  - “Sky Drop at 8,000”
  - “Bonus almost ready”
- Keep the existing premium heat behavior:
  - yellow → orange → red
  - pulse in the final 10–15%
  - quick flash/fill when threshold is crossed
- Keep it integrated into the toast card, not detached at the viewport edge.

5. Add temporary debug visibility
- Add one centralized dev-only logger in `PizzaCounterContext` using `import.meta.env.DEV`
- On every score update, log:
  - `totalPizzas`
  - `nextMilestone`
  - `progressPercent`
  - `bonusActive`
  - `queuedBonus`
  - `skydropConsumed`
  - `crossedMilestone`
- Log queue/start/consume events explicitly:
  - `QUEUE BONUS BLAST @ 1000`
  - `QUEUE SKY DROP @ 8000`
  - `START BONUS BLAST`
  - `START SKY DROP`
  - milestone consumed messages

6. Validation after implementation
- Verify Bonus Blast auto-triggers at 1,000
- Verify Bonus Blast auto-triggers at 4,000
- Verify Sky Drop auto-triggers at 8,000 once per session
- Verify the progress bar is always visible during normal gameplay
- Verify the bar always points to the correct next milestone
- Verify the warning toast appears before the bonus starts
- Verify streak/combo continuity is preserved through queue + transition
- Verify no extra tap is required
- Verify the headline still does nothing

Technical notes
- Main files to update: `src/contexts/PizzaCounterContext.tsx` and `src/components/PizzaCounterToast.tsx`
- `PizzaBlastBonus.tsx` and `SkyDrop.tsx` should stay mechanically the same; only their entry/exit wiring changes
- This pass should tighten state flow, not change the feel of the game

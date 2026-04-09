

## Stack the Party — Infinite Play + Height Bonus + Exit Polish

### Issues Identified

1. **Game ends randomly** — The 30-second safety watchdog in `PizzaCounterContext.tsx` (line 358-373) force-resets any non-`hero_default` game state after 30 seconds. The stack game easily lasts longer than 30s, causing an abrupt end.
2. **Slow result display** — After collapse, the `endStackParty` callback sets `stack_score` state, but the result card has a 500ms delay before showing + staged reveals at 350ms intervals. Meanwhile, the `stack_outro` transition fires at 4.5s and `hero_default` at 6.2s — creating an awkward gap.
3. **Janky globe return** — The stack-to-hero exit animation uses a 1500ms cubic ease, but the globe wrapper opacity/blur transitions happen on different timelines, causing desync.
4. **No height-based reset** — Game currently plays until collapse with no viewport-height check.

### Plan

#### 1. Fix the safety watchdog (PizzaCounterContext.tsx)
Increase the safety timeout from 30s to 120s for stack states specifically. The watchdog at line 358 will check if the state starts with `"stack_"` and use a longer timeout (120s), keeping the 30s default for other bonus games.

#### 2. Make the game truly infinite — remove any implicit end conditions
The game already ends only on collapse (tilt threshold or missed box). No timer exists in StackTheParty itself. The only issue is the watchdog above. No other changes needed for infinite play.

#### 3. Add 85% viewport height bonus + stack shift (StackTheParty.tsx)
- After each box placement in `handleDrop`, check if the top of the stack (highest box `y + viewShift`) is above `0.15 * vh` (i.e., stack has grown past 85% of the viewport).
- When triggered:
  - Award a flat pizza bonus (500 + 100 per shift level) added to `totalScore`
  - Grant a 3-drop 2x scoring multiplier (reuse the existing `doublePizzaDrops` mechanism)
  - Show a floating "HEIGHT BONUS" indicator
  - Track a `shiftLevel` counter (increments each time)
  - Animate the entire stack downward by shifting all box `y` values by a fixed offset (e.g., `12 * BOX_STACK_OFFSET`) over ~400ms using a smooth ease
  - During the shift, pause box spawning briefly (300ms delay before next moving box)
  - Each shift increases base speed slightly (additive to the exponential curve)

#### 4. Speed up result display after collapse (PizzaCounterContext.tsx + StackTheParty.tsx)
- In `endStackParty`: reduce `stack_outro` delay from 4500ms to 3000ms, and `hero_default` from 6200ms to 4500ms.
- In `StackTheParty`: reduce initial result show delay from 500ms to 300ms, and modifier reveal interval from 350ms to 250ms.

#### 5. Smooth globe return transition (HeroSection.tsx + StackTheParty.tsx)
- In `StackTheParty`: during the "collapsing" phase, fade out the gameplay layer over 800ms (already partially done but with mismatched timings).
- In `HeroSection.tsx`: for the stack exit animation, increase duration from 1500ms to 2000ms and sync the globe blur/opacity removal with the animation progress (use the same `stackAnimProgress` value to drive both `filter` and `opacity` instead of separate CSS transitions).

#### 6. Add shift level to reward card modifiers
- Track `shiftCount` state in StackTheParty
- Add a "🏗️ Height Shifts" modifier badge to the BonusRewardCard showing how many times the player triggered a height bonus

### Files to edit
- `src/contexts/PizzaCounterContext.tsx` — safety watchdog timeout, endStackParty timings
- `src/components/StackTheParty.tsx` — height check + shift logic, result timing, shift reward
- `src/components/HeroSection.tsx` — sync globe return blur/opacity with animation progress


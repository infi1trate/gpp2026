

## Plan: Bonus Chaining with Multipliers + Falling Box Click Multipliers

### Problem 1: Bonus levels get skipped after high-scoring rounds
Currently, `endSkyDrop` and `endStackParty` auto-claim all passed blast milestones (lines 698-702, 762-767), preventing them from triggering. The user wants these queued up with a bonus multiplier reward instead.

### Problem 2: No multiplier for consecutive falling box clicks
`FallingPizzaBoxes` gives a flat 8-10 pizzas per click regardless of click speed. Rapid consecutive clicks should reward multipliers.

---

### Changes

#### 1. Bonus chaining after bonus rounds (`PizzaCounterContext.tsx`)

- **Remove auto-claim logic** in `endSkyDrop` and `endStackParty` that bulk-claims all passed blast milestones
- **Instead, after the summary/breathing period**, call `checkBonusTrigger` with `force=true` (like `endBlastRound` already does on line 632) to detect and trigger the next eligible bonus
- **Add a `bonusChainMultiplier` state** (starts at 1.0, increases by 0.5x for each chained bonus in sequence — e.g., 1.5x on second, 2x on third)
- Pass this multiplier into the bonus games so earned pizzas are scaled
- Reset chain multiplier when returning to `hero_default` without another bonus queued
- Expose `bonusChainMultiplier` in context so bonus game components and reward cards can display it

#### 2. Falling box click multiplier (`FallingPizzaBoxes.tsx`)

- Track a `clickCombo` counter and `lastClickTime` ref
- If clicks happen within 1.5s of each other, increment combo; otherwise reset to 1
- Apply multiplier tiers:
  - 1-2 clicks: 1x (base 8 pizzas)
  - 3-4 clicks: 1.5x (12 pizzas)
  - 5-6 clicks: 2x (16 pizzas)
  - 7+ clicks: 3x (24 pizzas)
- Show a brief floating multiplier indicator (e.g., "x2!" text near click) using a small animated element
- Decay combo after 2s of no clicks

#### 3. UI feedback for chain multiplier (`BonusRewardCard`)

- When `bonusChainMultiplier > 1`, add a "Chain Bonus" modifier badge to the reward card showing the multiplier
- The primary value displayed should already reflect the multiplied amount

### Files to modify
1. `src/contexts/PizzaCounterContext.tsx` — chain multiplier state, remove auto-claim, add chaining to all end-bonus flows
2. `src/components/FallingPizzaBoxes.tsx` — click combo tracking and multiplier logic
3. `src/components/StackTheParty.tsx` — apply chain multiplier to earned pizzas
4. `src/components/SkyDrop.tsx` — apply chain multiplier to earned pizzas
5. `src/components/PizzaBlastBonus.tsx` — apply chain multiplier to earned pizzas


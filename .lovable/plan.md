

## Stack the Party — New Bonus Game

A stacking mini-game triggered at 20,000 pizzas. The globe drops to expose its top arc as a platform, and pizza boxes stack upward from its surface.

### Architecture

**New files:**
- `src/components/StackTheParty.tsx` — full game component (~600 lines)

**Modified files:**
- `src/contexts/PizzaCounterContext.tsx` — add game states, trigger logic, end handler
- `src/components/HeroSection.tsx` — add visual phase machine for stack mode globe transition
- `src/pages/Index.tsx` — mount `<StackTheParty />`

### Game State Integration

Add to `GameState` type:
```
"stack_intro" | "stack_active" | "stack_score" | "stack_outro"
```

Add `STACK_THRESHOLD = 20_000` alongside existing milestones. Add `triggerStackParty()` in `PizzaCounterContext` following the same pattern as `triggerSkyDrop` and `triggerBonusBlast` (1.2s breathing delay, toast announcement, milestone claim). Add `endStackParty(pizzas: number)` handler mirroring `endSkyDrop`.

Expose `stackProgress` and `setStackProgress` from context for the globe transition.

### Globe Transition

Mirror the frozen-endpoint phase machine from Sky Drop:
- `stackVisualPhase`: `idle` → `entering` → `active` → `exiting`
- On `stack_intro`: freeze hero rect, compute target position (globe center-x, viewport bottom so ~85% is below viewport). Target Y = `vh * 1.35` (globe center below viewport, only top arc visible).
- 1000ms cubic-ease-out animation to target.
- On `stack_score`: reverse animation back to hero position.
- Globe style: `isBlastMode` stays false during stack (no fast spin). Globe continues slow idle rotation.

### Game Component (`StackTheParty.tsx`)

**Rendering:** Uses a fixed-position overlay (z-index 65) that appears when `blastState === "stack_active"`.

**Initial stack build (pre-gameplay):**
- Generate 3-5 boxes animating upward from the globe's top arc
- Each box fades/slides in over 300ms with 150ms stagger
- Total build time ~1.2s before gameplay starts

**Gameplay loop (canvas-free, DOM-based like SkyDrop):**
- A pizza box oscillates horizontally across the screen at the current stack height
- Speed: starts at 3px/frame, increases by 0.15px per successful drop
- On tap/click: box drops to the stack position
- Alignment check:
  - Calculate overlap between moving box and top of stack
  - If overlap > 90% of box width → "Perfect" (+200 bonus)
  - If overlap > 50% → "Good" (+100 bonus)
  - If overlap > 0% → lands, but trimmed to overlap width
  - If overlap = 0 → box falls off screen, game ends
- Landing animation: 50ms scale-y compress to 0.92, then spring back
- Each successful drop: base +100 pizzas

**Box visuals:**
- Soft rounded rectangles matching site palette (warm tan/brown)
- Slight 3D depth (2px bottom shadow in darker tone)
- Width starts at ~180px, shrinks to trimmed width after imperfect drops
- Height: 28-32px per box

**Combo system:**
- Track consecutive "good or perfect" placements
- 3 combo → 1.5x multiplier
- 5 combo → 2x
- 10 combo → 3x
- Every 10 perfects → "Double Pizza" mode for next 3 drops
- Display combo counter and multiplier as subtle floating text

**Floating score numbers:**
- On each drop, show "+100" (or "+200 PERFECT!") floating upward from the placed box
- Fade out over 800ms
- Use same style as SkyDrop floating scores (Inter, crisp, no glow)

**HUD:**
- Minimal: total pizzas earned (top-left), combo counter (top-right)
- Same frosted-glass pill style as existing bonus HUDs

### Result Modal

On game end:
- Use `BonusRewardCard` with:
  - Title: "Stack the Party 📦"
  - Primary value: total pizzas earned
  - Modifiers: best combo badge, accuracy rating (perfect/good/total ratio)
- Call `endStackParty(totalPizzas)` which commits to session, triggers outro globe animation, shows the reward card for 4s, then transitions back to `hero_default`

### Trigger Logic

In `getNextEligibleBonus()`: add stack party at 20,000 threshold. Since this conflicts with the existing blast milestone at 20,000, replace that blast milestone with the stack game. Update `BLAST_MILESTONES` to `[1_000, 40_000, 70_000, 110_000]` and add `STACK_THRESHOLD = 20_000` as a separate constant.

The milestone system will check: if total crosses 20,000 and stack not yet used → trigger stack. Otherwise fall through to blast milestones.

### Files Summary

| File | Change |
|------|--------|
| `PizzaCounterContext.tsx` | Add stack states, threshold, trigger/end handlers, expose stack progress |
| `HeroSection.tsx` | Add `stackVisualPhase` machine + frozen endpoints for globe-down transition |
| `StackTheParty.tsx` | New ~600-line game component |
| `Index.tsx` | Mount `<StackTheParty />` |


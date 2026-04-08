

## Smooth Blast Mode Globe Transitions

### Problem
The globe jumps instantly between its hero layout position and the blast center position because:
- On entry, the CSS class changes and `position: fixed; left:50%; top:50%` is applied in the same frame
- On return, `hero_default` removes fixed positioning and the globe snaps back to layout flow

### Solution
Use the same `cachedHeroRectRef` approach already working for Sky Drop. Instead of toggling between layout flow and fixed center, always use fixed positioning during blast with a smooth animated interpolation.

### Changes

**`src/components/HeroSection.tsx`**

1. Add a `blastProgress` state (0 = hero position, 1 = center position) that animates smoothly using `requestAnimationFrame`.

2. On `bonus_blast_intro`: start animating `blastProgress` from 0 → 1 over ~800ms with an ease-out curve.

3. On `bonus_blast_outro`: animate `blastProgress` from 1 → 0 over ~800ms, then let `hero_default` take over once the animation completes.

4. Replace the current blast `isBonusStage` style block with interpolated positioning:
   - Use `cachedHeroRectRef` for the source position (same cache already maintained)
   - Target: viewport center at the computed `blastGlobeSize`
   - Interpolate `cx`, `cy`, and `size` using `blastProgress`, same as the Sky Drop pattern

5. During the outro animation, keep the globe in fixed mode until `blastProgress` reaches 0, then release to layout flow — preventing the snap.

**`src/contexts/PizzaCounterContext.tsx`**

6. Increase the `bonus_blast_outro` → `hero_default` delay from the current instant/fast timeout to ~900ms, giving the globe animation time to complete before the layout flow takes over.

### Result
- Entry: one smooth movement from hero position to viewport center
- Return: one smooth movement from viewport center back to hero position
- No className-driven layout jumps, no intermediate snaps


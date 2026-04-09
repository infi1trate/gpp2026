

## Globe Transition Polish — Full Audit & Fix Plan

### Problems Identified

After auditing all three bonus game transitions in `HeroSection.tsx` and `PizzaCounterContext.tsx`, here are the root causes of jank:

1. **React re-render lag on rAF-driven positioning**: The globe position during transitions is computed from `stackAnimProgressRef.current` / `skydropAnimProgressRef.current` / `blastProgress` inside the JSX style block. But these ref values update in rAF callbacks while React re-renders are triggered by `setStackAnimProgress()` / `setSkydropAnimProgress()` / `setBlastProgress()`. The style reads the *ref* (current frame) but React batches the *setState* (next frame), causing the globe to visually jump between the ref value and the stale state value on alternating frames.

2. **className swap causes layout flash**: When transitioning starts, the globe wrapper switches from a responsive CSS class (`relative aspect-square w-full max-w-[...]`) to `overflow-visible` with inline `position: fixed` styles. This class swap happens in the same render as the first animation frame, causing a single frame where the element has neither the old layout nor the new fixed position — producing a visible flash/jump.

3. **Overshoot ease on Stack entering**: The custom `overshootEase` function can push `t > 1.0`, which means the globe travels *past* its destination before settling back. This is the "moving beyond its destination before returning" behavior.

4. **Blast outro uses `blastProgress` state instead of ref**: The blast animation reads `blastProgress` (state) in the style computation rather than `blastProgressRef.current`, introducing a frame delay compared to skydrop/stack which read their refs.

5. **Exit animations race with state transitions**: The `PizzaCounterContext` sets `hero_default` on fixed timeouts (e.g., 1000ms for blast, 6500ms for skydrop, 6000ms for stack) that don't precisely align with the animation durations in `HeroSection.tsx` (900ms entering, 1500ms exiting for stack, 2000ms exiting for skydrop). If the state resets before the animation completes, the globe snaps to its hero position.

6. **Frozen endpoint capture during scroll**: The hero rect cache measures on scroll, but `cachedHeroRectRef` can be stale if the user scrolled right before a bonus triggers — the "from" position is wrong, causing a visible jump at animation start.

### Plan

#### Step 1 — Eliminate state-driven animation; use refs only for positioning

In `HeroSection.tsx`, stop calling `setBlastProgress()` / `setSkydropAnimProgress()` / `setStackAnimProgress()` during animation frames. Instead, use a single `requestAnimationFrame` loop that reads all three ref values and applies `position: fixed` styles directly to the DOM element via `globeWrapperRef.current.style`, bypassing React rendering entirely. The React state updates (`setBlastVisualPhase`, `setSkydropVisualPhase`, `setStackVisualPhase`) only fire at phase boundaries (start/end of animation), not every frame.

#### Step 2 — Capture hero position at moment of trigger, with forced layout

When a bonus triggers, immediately call `globeWrapperRef.current.getBoundingClientRect()` synchronously *before* any state changes, and freeze that as the starting endpoint. Remove the scroll-based cache entirely for transition purposes — a single synchronous measurement is more reliable.

#### Step 3 — Pre-apply `position: fixed` before first animation frame

Before starting the rAF loop, set the globe wrapper to `position: fixed` at its *current* screen position (from the rect measurement). This eliminates the className-swap flash — the globe is already fixed in place when the animation begins.

#### Step 4 — Replace overshoot ease with critically-damped spring

Replace the Stack entering `overshootEase` with a smooth critically-damped curve that approaches 1.0 asymptotically without exceeding it: `t => 1 - (1 + 3*t) * Math.exp(-3*t)` mapped to `[0,1]`. This gives the "anticipation" feel without overshooting the destination.

#### Step 5 — Unify all three games' exit timing with animation-complete callbacks

Instead of fixed timeouts in `PizzaCounterContext`, have the animation loop in `HeroSection` call a completion callback when the exit animation reaches t=0. This callback sets `hero_default`. This guarantees the state transition happens exactly when the globe arrives home, never before or after.

#### Step 6 — Consistent easing and duration across all three games

Standardize:
- **Entering**: 900ms, cubic ease-out `1 - (1-t)^3`
- **Exiting**: 1000ms, cubic ease-out `1 - (1-t)^3`
- All three games use the same interpolation, same duration, same easing

### Files Modified

- `src/components/HeroSection.tsx` — Refactor animation system (Steps 1–4, 6)
- `src/contexts/PizzaCounterContext.tsx` — Remove fixed exit timeouts, expose completion callbacks (Step 5)

### Technical Details

The core change is moving from a "React state drives style" model to a "rAF drives DOM directly, React only tracks phase" model. This is the same pattern used by production animation libraries (Framer Motion, React Spring) for jank-free 60fps animations.


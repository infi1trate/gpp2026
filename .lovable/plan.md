

## Fix: Globe Overshooting During Blast Outro

### Root Cause
The blast exit animation interpolates the globe from center (progress=1) back to the hero position (progress=0). The hero coordinates (`hx`, `hy`, `hs`) in `frozenEndpointsRef` were captured at **intro start** — potentially at a different scroll position or viewport state. By the time the exit animation runs, these coordinates are stale. The globe animates to the wrong position, then snaps to its actual CSS-flow position when `position: fixed` is removed, causing a visible overshoot and jump.

### Fix (1 file: `src/components/HeroSection.tsx`)

**Re-measure hero position at exit start.** When transitioning the blast visual phase to "exiting":

1. Scroll the page to top instantly (`window.scrollTo({ top: 0, behavior: 'instant' })`) to ensure the hero section is in the viewport
2. Wait one frame for layout to settle
3. Measure the globe wrapper's parent container to compute where the globe **should** be in normal CSS flow
4. Update `frozenEndpointsRef.current.hx/hy/hs` with the fresh hero coordinates
5. **Then** start the exit animation

This ensures the exit animation targets the actual current layout position, resulting in a single deterministic movement from center to hero with no overshoot or snap.

**Specifically in the phase transition effect (line ~133):**
```
} else if (blastState === "bonus_blast_outro" && ...) {
  // 1. Scroll to top instantly
  window.scrollTo({ top: 0, behavior: 'instant' });
  // 2. Recalculate hero rect from parent container
  const el = globeWrapperRef.current?.parentElement?.parentElement;
  if (el && frozenEndpointsRef.current) {
    const rect = el.getBoundingClientRect();
    // Globe is centered within the right column, aspect-square
    const size = Math.min(rect.width, rect.height);
    frozenEndpointsRef.current.hx = rect.left + rect.width / 2;
    frozenEndpointsRef.current.hy = rect.top + rect.height / 2;
    frozenEndpointsRef.current.hs = size;
  }
  blastVisualPhaseRef.current = "exiting";
  setBlastVisualPhase("exiting");
}
```

**Same pattern should be applied to skydrop and stack outro exits** if they exhibit the same issue — re-measure hero position before starting the exit animation in each case.

### Files to edit
- `src/components/HeroSection.tsx` — Re-measure hero endpoints at exit start for blast (and defensively for skydrop/stack)


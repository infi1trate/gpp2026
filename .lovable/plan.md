

## Fix: Blast Intro Globe Drift

### Problem
When the blast intro starts, the globe's hero position is captured from `cachedHeroRectRef` — but the user may have scrolled down (they've been clicking pizzas to reach the threshold), so the cached viewport-relative coordinates are stale or the hero section is off-screen. The globe snaps to the wrong starting position, then the entering animation moves it to center, causing a visible multi-step movement instead of one smooth glide.

### Fix (`src/components/HeroSection.tsx`)

Mirror the same pattern already used for exits: **scroll to top and re-measure from the DOM** before starting the entering animation.

In the blast intro branch (line 116-132):

1. Call `window.scrollTo({ top: 0, behavior: 'instant' })` to bring the hero section into view
2. Wrap the endpoint capture + phase start in `requestAnimationFrame` so layout settles after the scroll
3. Measure the globe wrapper's actual `getBoundingClientRect()` instead of relying on the cached value

```
if (blastState === "bonus_blast_intro" && phase === "idle") {
  window.scrollTo({ top: 0, behavior: 'instant' });
  requestAnimationFrame(() => {
    const el = globeWrapperRef.current;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const targetSize = precomputeBlastSize();
    setBlastGlobeSize(targetSize);
    
    // Measure fresh from DOM after scroll
    const rect = el?.getBoundingClientRect();
    frozenEndpointsRef.current = {
      hx: rect ? rect.left + rect.width / 2 : vw * 0.65,
      hy: rect ? rect.top + rect.height / 2 : vh * 0.5,
      hs: rect ? Math.max(rect.width, rect.height) : Math.min(vw, vh) * 0.45,
      tx: vw / 2,
      ty: vh / 2,
      ts: targetSize,
    };
    blastVisualPhaseRef.current = "entering";
    setBlastVisualPhase("entering");
  });
}
```

This ensures the starting coordinates exactly match where the globe visually sits, producing one smooth movement from hero position to viewport center.

### Files to edit
- `src/components/HeroSection.tsx` — blast intro endpoint capture (lines 116-132)




## Fix: Stack the Party Globe Transition — Eliminate Multi-Step Jumping

### Problem
The stack intro uses stale `cachedHeroRectRef` coordinates (line 282) instead of freshly measuring from the DOM after scrolling to top — the exact same bug that was already fixed for blast and skydrop intros. This causes the globe to jump to wrong positions before reaching its game position.

The stack outro (line 297-310) also re-measures `getBoundingClientRect()` while the globe is `position: fixed` at its game position, getting the game coordinates as the "hero" target — same bug fixed for blast/skydrop outros.

### Fix (`src/components/HeroSection.tsx`)

**A. Stack intro (lines 281-296)** — mirror the blast/skydrop fix: scroll to top, rAF, measure fresh:
```
if (blastState === "stack_intro" && phase === "idle") {
  window.scrollTo({ top: 0, behavior: 'instant' });
  requestAnimationFrame(() => {
    const el = globeWrapperRef.current;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const vmin = Math.min(vw, vh);
    const rect = el?.getBoundingClientRect();
    frozenStackEndpointsRef.current = {
      hx: rect ? rect.left + rect.width / 2 : vw * 0.65,
      hy: rect ? rect.top + rect.height / 2 : vh * 0.5,
      hs: rect ? Math.max(rect.width, rect.height) : vmin * 0.45,
      fx: vw / 2,
      fy: vh * 1.4,
      fs: vmin * 1.2,
    };
    stackVisualPhaseRef.current = "entering";
    setStackVisualPhase("entering");
  });
}
```

**B. Stack outro (lines 297-310)** — reuse frozen hero endpoints, don't re-measure (globe is position:fixed):
```
} else if (blastState === "stack_outro" && (phase === "active" || phase === "entering")) {
  window.scrollTo({ top: 0, behavior: 'instant' });
  stackVisualPhaseRef.current = "exiting";
  setStackVisualPhase("exiting");
}
```

**C. Stack exit completion (line 358-362)** — add the same double-rAF settled handoff used for skydrop to prevent snap from fixed→flow:
```
} else {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      stackVisualPhaseRef.current = "idle";
      setStackVisualPhase("idle");
      frozenStackEndpointsRef.current = null;
    });
  });
}
```

### Files to edit
- `src/components/HeroSection.tsx` — stack intro endpoint capture, outro reuse, exit settle


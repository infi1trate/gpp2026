

## Fix: Sky Drop Intro Globe Transition

### Problems identified

1. **Stale starting coordinates**: The skydrop intro (line 198-213) reads from `cachedHeroRectRef` which may be stale if the user scrolled. The blast intro was already fixed to use `scrollTo` + `getBoundingClientRect()` — skydrop needs the same treatment.

2. **Container clipping**: The globe wrapper's parent `motion.div` (line 594) has no special overflow handling during skydrop entering. The globe switches to `position: fixed` but its parent still has default overflow, which can clip the right side during transition.

3. **Opacity during transition**: The globe should remain fully opaque during the movement and only fade to ~25% opacity (75% transparent) after it reaches its final position at bottom-center — not during the transition.

4. **Target position**: User wants the globe ~50% off the bottom of the viewport. Currently `fy: vh * 0.88` places the center at 88% viewport height. Should be `fy: vh * 1.25` so roughly half the globe is below the viewport edge.

### Fix (`src/components/HeroSection.tsx`)

**A. Skydrop intro endpoint capture (lines 198-213)** — mirror the blast fix:
```
if (blastState === "skydrop_intro" && phase === "idle") {
  window.scrollTo({ top: 0, behavior: 'instant' });
  requestAnimationFrame(() => {
    const el = globeWrapperRef.current;
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const vmin = Math.min(vw, vh);
    const rect = el?.getBoundingClientRect();
    frozenSkydropEndpointsRef.current = {
      hx: rect ? rect.left + rect.width / 2 : vw * 0.65,
      hy: rect ? rect.top + rect.height / 2 : vh * 0.5,
      hs: rect ? Math.max(rect.width, rect.height) : vmin * 0.45,
      fx: vw / 2,
      fy: vh * 1.25,
      fs: vmin * 0.7,
    };
    skydropVisualPhaseRef.current = "entering";
    setSkydropVisualPhase("entering");
  });
}
```

**B. Skydrop outro (lines 214-227)** — reuse frozen hero endpoints (same pattern as blast outro fix), don't re-measure while globe is fixed-positioned:
```
} else if (blastState === "skydrop_outro" && (phase === "active" || phase === "entering")) {
  window.scrollTo({ top: 0, behavior: 'instant' });
  skydropVisualPhaseRef.current = "exiting";
  setSkydropVisualPhase("exiting");
}
```

**C. Globe opacity during skydrop (line ~666-668 area)** — add skydrop-specific opacity that only applies when phase is `"active"`, not during entering/exiting:
```
filter: (stackVisualPhase === "active" || skydropVisualPhase === "active") ? "blur(3px) brightness(0.92)" : "none",
opacity: stackVisualPhase === "active" ? 0.55 : skydropVisualPhase === "active" ? 0.25 : 1,
```

**D. Ensure parent overflow is visible during skydrop entering** — the `overflow-visible` class condition on the globe wrapper (line 599) already handles `isSkydropAnimating`, but the *parent* `motion.div` at line 594 needs overflow visible too. Add conditional overflow style to the parent container matching what's done for blast/stack transitions.

### Files to edit
- `src/components/HeroSection.tsx` — skydrop intro/outro endpoint capture, opacity logic, parent overflow


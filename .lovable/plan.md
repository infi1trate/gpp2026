

## Smooth Sky Drop Globe Transitions

### Problem

The Sky Drop globe transition suffers from the same class of issues that were fixed for Blast mode. The globe recalculates its position from live viewport values every frame, causing jitter from scroll, resize, and state changes.

Specific sources of jank:

1. **Live endpoint recalculation** — `HeroSection.tsx` lines 391-414 compute `footerX`, `footerY`, `footerSize`, `hx`, `hy`, `hs` from `window.innerWidth/innerHeight` and `cachedHeroRectRef` on every render. Any scroll or resize mid-flight shifts the path.
2. **`window.scrollTo({ top: 0, behavior: "smooth" })` in `SkyDrop.tsx` line 379** — smooth scroll shifts the viewport while the fixed-position globe is traveling, same bug that was fixed in blast mode.
3. **No frozen endpoints** — blast mode now freezes coordinates at intro start; Sky Drop does not.
4. **State change during travel** — `skydrop_intro` → `skydrop_active` at 1200ms while globe travel is 1000ms. The state change triggers React re-renders that can cause a frame of wrong positioning.

### Plan

#### 1. Add frozen endpoints for Sky Drop (HeroSection.tsx)

Mirror the blast approach: when `skydrop_intro` begins, capture a `frozenSkydropEndpointsRef` with hero rect and footer target. Use those frozen values in the inline style calculation instead of live `window.innerWidth` / `cachedHeroRectRef`. Clear them when the globe returns to idle.

#### 2. Replace smooth scroll with instant (SkyDrop.tsx)

Change `window.scrollTo({ top: 0, behavior: "smooth" })` to `behavior: "instant"` so the viewport doesn't drift during the fixed-position transition.

#### 3. Add visual phase gating for Sky Drop (HeroSection.tsx)

Introduce a `skydropVisualPhase` state (`idle` | `entering` | `active` | `exiting`) that is set from `blastState` changes but decoupled from game logic. The inline style reads from the phase to decide whether to use frozen endpoints. This prevents a state-change re-render from causing a frame of wrong positioning.

#### 4. Drive skydropProgress from HeroSection instead of SkyDrop

Currently SkyDrop owns the `setSkydropProgress` calls for both intro and return animations. This creates a cross-component dependency where SkyDrop writes progress and HeroSection reads it with live viewport math. Move the intro/return animation loops into HeroSection (next to the blast animation loop) so they use frozen endpoints directly. SkyDrop only signals "intro started" and "score started" via blastState.

### Files changed

- `src/components/HeroSection.tsx` — frozen endpoints, visual phase machine, own the intro/return animation loops
- `src/components/SkyDrop.tsx` — remove globe animation loops (intro and score return), replace smooth scroll with instant
- `src/contexts/PizzaCounterContext.tsx` — no changes expected (timing already correct)

### Acceptance criteria

- Intro: single uninterrupted cubic-ease move from hero to footer position
- Return: single uninterrupted cubic-ease move from footer back to hero
- No wobble, flicker, or path shift from scroll/resize/state changes
- Gameplay still starts at the right time (after globe settles)


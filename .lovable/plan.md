
Goal

Make the blast transition a single deterministic motion: one clean move from the hero slot to screen center, then one clean move back. No mid-flight state changes, no extra scale/tilt shifts, no scroll-induced drift.

Audit

- `HeroSection.tsx`: the blast interpolation effect reruns when state changes from `bonus_blast_intro` to `bonus_blast_active`, so the 0→1 move gets re-eased mid-flight.
- `PizzaCounterContext.tsx`: `bonus_blast_active` starts after 500ms, but the globe move lasts 900ms, so gameplay takes over before the transition finishes.
- `PizzaBlastBonus.tsx`: the entry-phase effect depends on `isActive`; when that flips early, its intro timers get cleaned up and re-sequenced mid-transition.
- `HeroSection.tsx`: the globe content also animates `inset` from `0` to `-8%`, adding a second movement/scale change on top of the main travel path.
- `StylizedGlobe.tsx`: blast spin/tilt/Y snap begins during intro because blast mode is enabled before the globe is centered.
- `PizzaBlastBonus.tsx`: `window.scrollTo({ top: 0, behavior: "smooth" })` can move the viewport while the fixed-position transition is running.

Plan

1. Lock the blast transition to its own visual phase
   - Add a dedicated visual phase for the globe: `idle`, `entering`, `centered`, `exiting`.
   - Only animate on entry to `bonus_blast_intro` and `bonus_blast_outro`.
   - While `bonus_blast_active` is running, hold the globe at `centered` with no restart.

2. Freeze one motion path per blast run
   - Capture the hero globe rect once at intro start.
   - Capture the target center/size once at intro start.
   - Reuse those same endpoints for both intro and outro so the path cannot wobble from re-measurement.

3. Remove competing motion during travel
   - Disable the `inset` expansion while entering/exiting blast.
   - Keep globe spin/tilt off until the visual phase is fully `centered`.
   - Start blast rotation only after arrival; stop or neutralize it before the return begins.

4. Re-time state orchestration
   - In `PizzaCounterContext.tsx`, keep `bonus_blast_intro` alive for the full intro duration.
   - Only switch to `bonus_blast_active` after the globe has settled.
   - Keep `bonus_blast_outro` alive until the return animation finishes, then release to `hero_default`.
   - Use shared duration constants so HeroSection and gameplay timing cannot drift apart.

5. Prevent viewport interference
   - Remove smooth scroll during blast intro, or replace it with an instant pre-positioning step before the transition starts.
   - Stop live path updates from resize/scroll while a blast transition is in progress.

6. Harden the rendering path if needed
   - If the globe still inherits layout side effects, move the animated globe shell into a dedicated fixed overlay layer during blast ownership, then hand it back to the hero slot after outro completes.

Technical details

- Primary files: `src/components/HeroSection.tsx`, `src/contexts/PizzaCounterContext.tsx`, `src/components/PizzaBlastBonus.tsx`, `src/components/globe/StylizedGlobe.tsx`.
- Motion target: one cubic-eased interpolation per direction, with no secondary transforms layered on top.
- Acceptance criteria:
  - Intro is one uninterrupted move into exact center.
  - Gameplay begins only after the globe is settled.
  - Outro is one uninterrupted move back to the original hero position.
  - No flicker, no double-easing, no spin-before-center, no scroll jump, no snap on return.

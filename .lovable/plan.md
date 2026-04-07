
Goal

Make Sky Drop feel like one continuous globe scene:
hero globe position -> footer gameplay position -> back to hero position,
with no masking glitches, no extra second outro motion, and ~25% longer active play.

Plan

1. Fix the globe transition source and layer
- Cache the hero globe rect continuously while the site is in normal hero mode, instead of trying to measure it after Sky Drop has already started.
- Move the Sky Drop globe into one clean fixed overlay layer during bonus mode so flex/container bounds and negative insets cannot clip or mask it.
- Use the screenshots as the staging target: smooth move from the hero slot to the footer slot, no disappear/reappear frame, no left drift.

2. Separate globe travel from gameplay progress
- Split the current single globe signal into two concerns:
  - travel: hero -> footer -> hero
  - approach/scale: gameplay progression while the globe stays anchored
- During `skydrop_active`, lock the globe to the footer position for the full round; only allow in-place scale changes if needed.
- Remove the current active-round rise behavior and remove any extra globe motion from `skydrop_outro`.

3. Rebuild the end transition so the return happens before score focus
- At gameplay end, clear/fade pickups and start one smooth globe return from footer back to the hero position.
- Sync Benny to that same moment: move toward the globe center, scale smoothly to 0, and only fade once tiny.
- Show a brief text-only “Molto Bene!” beat, then reveal the score card after the merge completes.
- Keep the globe already back in its default hero position while the score is visible, so the visual outro is effectively finished before cleanup.

4. Simplify state timing
- Make `skydrop_score` own the full end beat: globe return, Benny merge, score reveal, hold.
- Make `skydrop_outro` cleanup-only, or remove its globe animation entirely if the state stays.
- Restore bus, pizza boxes, and hero UI only after the score card fades away.

5. Extend the game by about 25%
- Increase active round time from 11s to roughly 13.75–14s.
- Retune phase breakpoints so HIGH / MID / FINAL still match the intended visual beats.
- Review spawn cadence and scoring rhythm so the longer round feels fuller, not slower or empty.

Technical details

Root causes found
- The hero globe rect is currently captured too late, after Sky Drop has already switched the globe to fixed positioning.
- The current `skydropProgress` is overloaded by intro movement, gameplay progression, score merge, and outro return, so multiple systems fight over the same transform.

Files to update
- `src/components/HeroSection.tsx`
  - cache hero rect ahead of time
  - use one fixed globe transform path
  - remove conflicting rise/return math
  - eliminate masking from nested wrappers during bonus mode
- `src/components/SkyDrop.tsx`
  - stop driving globe travel from round progress
  - retime end sequence so return happens before score reveal
  - extend round duration and rebalance phase timing
- `src/contexts/PizzaCounterContext.tsx`
  - adjust Sky Drop score/outro timing so the score fully reveals and holds after the return, with no second outro replay

Acceptance checks
- No first-frame snap or globe disappearance.
- One smooth move from hero position to footer gameplay position.
- Globe stays at the footer for almost all gameplay.
- No masking/clipping artifacts during entry or return.
- Globe returns once, smoothly, before score focus.
- Benny merges cleanly into globe center and disappears smoothly.
- Score reveals only after that merge finishes.
- Active gameplay is about 25% longer while keeping good pace.

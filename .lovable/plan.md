
Fix: Stack the Party outro should return the globe from gameplay position to the normal hero position in one continuous motion.

What’s actually wrong
1. `src/contexts/PizzaCounterContext.tsx` fires `stack_outro` at 3000ms, but switches to `hero_default` at 4500ms. The HeroSection stack exit lasts 2000ms, so `hero_default` arrives 500ms before the globe has finished returning.
2. `src/components/StackTheParty.tsx` fades the full-screen stack layer out in about 1.0–1.2s, which is faster than the globe return. That exposes blank/intermediate frames and makes the motion feel like multiple destinations.
3. `src/components/HeroSection.tsx` does not have the same `(..._outro || hero_default)` exit safeguard already used for Sky Drop, so the stack return path is less resilient if state timing lands on `hero_default` while the globe is still visually in bonus mode.

Implementation
1. Update `src/components/HeroSection.tsx`
   - Change the stack outro trigger to mirror Sky Drop:
     - start/continue the smooth exit when `blastState` is `stack_outro` or `hero_default`, while phase is `active` or `entering`
   - Keep the existing double-`requestAnimationFrame` release at the end so the globe stays fixed until layout has fully settled.
   - Leave the hard reset branch only as an emergency fallback.

2. Update `src/contexts/PizzaCounterContext.tsx`
   - Re-time the stack lifecycle so `hero_default` is not emitted until the full return animation is done.
   - Replace the current mismatch:
     - `stack_outro` starts at 3000ms
     - `hero_default` at 4500ms
   - With synchronized timing:
     - summary ends
     - `stack_outro` begins
     - wait full stack return duration + small buffer
     - then switch to `hero_default`

3. Update `src/components/StackTheParty.tsx`
   - Match the outro fade/transform timing of the full-screen stack layer to the same duration/easing as the globe return.
   - This prevents the overlay from disappearing early and revealing the “blank sky / intermediate position” frames seen in the screenshots.

Recommended timing model
```text
stack_score visible
-> summary finishes
-> stack_outro begins
-> globe returns over one 2.0s motion
-> hero_default releases after motion completes
-> double-rAF settle
-> normal hero layout resumes
```

Files to edit
- `src/components/HeroSection.tsx`
- `src/contexts/PizzaCounterContext.tsx`
- `src/components/StackTheParty.tsx`

Technical detail
Use one shared stack outro duration constant for both:
- the HeroSection return animation
- the StackTheParty overlay fade
- the PizzaCounterContext timeout that releases `hero_default`

That removes the current timing drift, which is the main reason the Earth appears to move through multiple positions instead of one deterministic return.

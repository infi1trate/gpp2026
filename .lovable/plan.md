

## Restore: Headline tap → globe shouts + bus hover wiggle

### What's missing

1. **Headline tap → globe speech bubble**: The "GLOBAL PIZZA PARTY" h1 used to be tappable (without triggering bonuses). Each tap spawned a random animated speech bubble on the globe surface. This entire feature was removed during the bonus system refactor — no click handler, no shout state, no bubble rendering layer.

2. **Bus hover wiggle**: This is actually **still present** — the `whileHover` prop on HeroBus (line 201) applies a wiggle animation. If it's not working visually, it may be because `pointerEvents: "none"` on the img tag (line 188) prevents hover detection. The hover needs to target the parent wrapper that has `pointerEvents: "auto"`.

### Plan

#### 1. Restore headline tap → globe shout (HeroSection.tsx)

- Add an `onClick` handler to the `<h1>` element (line 111) that:
  - Only fires during `hero_default` state (no bonus active)
  - Does NOT trigger any bonus or scoring
  - Calls a new `onGlobeShout` callback
- Add a `cursor-pointer` class to the h1 and a subtle `whileTap={{ scale: 0.98 }}` for tactile feedback
- Track shout bubbles in local state: `{ id, text, x, y }[]`

#### 2. Create globe shout bubble layer (HeroSection.tsx)

- Render an overlay `div` positioned over the globe area
- On headline tap, pick a random phrase from a pool (e.g. "Global Pizza Party!", "Pizza for everyone!", "Feed the world! 🌍", "One slice at a time 🍕", etc.)
- Spawn a bubble at a random position within the globe bounds
- Each bubble: fade in with scale, drift upward, fade out over ~2 seconds, then auto-remove
- Style: soft cream background, rounded, small text, similar to the existing SpeechBubble component

#### 3. Fix bus hover wiggle (HeroBus.tsx)

- Move the `whileHover` wiggle from the `<motion.img>` (which has `pointerEvents: none`) to the parent `<div>` wrapper that actually receives pointer events
- Keep `whileTap={{ scale: 0.95 }}` on the wrapper as well

### Files to edit
- `src/components/HeroSection.tsx` — add headline click handler + globe shout bubble layer
- `src/components/HeroBus.tsx` — move hover/tap animations to the interactive wrapper


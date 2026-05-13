## Problem

The first pizza box click has a noticeable audio delay because `preloadAudio()` is currently gated on the user's first `pointerdown` — which is often the same click that plays the sound. So the fetch + decode happens *during* the first click instead of before it.

Browsers don't actually require a user gesture to **fetch/decode** audio (only to *play* it), so we can warm the cache as soon as the page loads.

## Fix

In `src/pages/Index.tsx`, replace the `pointerdown`-gated preload with an immediate preload on mount, scheduled via `requestIdleCallback` (with a `setTimeout` fallback) so it doesn't compete with critical render work.

```ts
useEffect(() => {
  const run = () => preloadAudio();
  if ("requestIdleCallback" in window) {
    (window as any).requestIdleCallback(run, { timeout: 1500 });
  } else {
    setTimeout(run, 800);
  }
}, []);
```

`audioPreloader.ts` already calls `el.load()` and caches per-path, and `playSound` clones the cached element — so once preload runs, the first real click is instant.

## Optional small improvement

Add the two sounds currently missing from `PRELOAD_PATHS` so other first-interactions are also instant:
- `/sounds/tarantella.mp3` (Pizza Blast / Sky Drop intro)
- `/sounds/pizza-box-open.mp3` (Sky Drop)

## Out of scope

No changes to playback logic, sound toggle behavior, or the audio files themselves.
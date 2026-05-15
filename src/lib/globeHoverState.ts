// Global "clear all globe hovers" broadcast. Markers subscribe and reset
// their local hovered state + body cursor on receipt. Lives outside React so
// any caller (drag start, card open, outside-click, pointer-leave from the
// globe container) can flush stale hover state without prop-drilling.
//
// Mobile Safari note: hover states on touch devices can latch when the OS
// fires a synthetic mouseenter without a matching mouseleave (e.g. after a
// drag that ends off-canvas). Centralizing the clear logic guarantees no
// marker is left in a stuck state.

const listeners = new Set<() => void>();

export function clearAllGlobeHovers(): void {
  listeners.forEach((fn) => fn());
}

export function subscribeGlobeHoverClear(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

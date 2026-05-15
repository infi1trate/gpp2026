// Global drag flag for the 3D globe. Markers read this via a ref-style getter
// inside their useFrame loop to short-circuit per-frame visibility math while
// the user is actively rotating — avoiding ~150-460 setState calls per drag
// gesture. Lives outside React on purpose: subscribing each marker would
// re-introduce the cost we're trying to remove.
//
// Mobile Safari note: pointermove on a WebGL canvas + concurrent React state
// flushes is the dominant source of dropped frames on iOS. Reading a ref here
// keeps the hot path allocation-free.

let dragging = false;
const listeners = new Set<(v: boolean) => void>();

export function setGlobeDragging(v: boolean): void {
  if (dragging === v) return;
  dragging = v;
  listeners.forEach((l) => l(v));
}

export function isGlobeDragging(): boolean {
  return dragging;
}

export function subscribeGlobeDrag(fn: (v: boolean) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

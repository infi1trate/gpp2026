// Auto-rotate pause flag for the 3D globe.
//
// Replaces the old `isHovered` React state in GlobeCanvas: whenever the
// pointer is over the globe (or we briefly want to hold the camera still
// after a programmatic focus), we set this flag. StylizedGlobe reads it
// inside useFrame to gate its rotation tween — no React re-render, no
// prop fanout to the marker tree.
//
// Mobile Safari note: collapsing this into a module-level boolean avoids
// re-rendering ~150-460 markers every time the cursor enters/leaves the
// globe surface, which previously caused micro-jank on hover-pause.

let paused = false;

export function setGlobeAutoRotatePaused(v: boolean): void {
  paused = v;
}

export function isGlobeAutoRotatePaused(): boolean {
  return paused;
}

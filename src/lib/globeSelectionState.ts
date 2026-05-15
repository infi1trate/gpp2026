// Global "currently selected city slug" store for the 3D globe.
//
// Lives outside React so a selection change (open/close a city card) only
// re-renders the previously- and newly-selected markers via per-slug
// useSyncExternalStore subscriptions, instead of fanning a `selectedSlug`
// prop through StylizedGlobe to every one of the ~150-460 markers.
//
// HeroSection writes here on open/close; CityMarker subscribes per slug.
import { useSyncExternalStore } from "react";

let currentSlug: string | null = null;
const listeners = new Set<() => void>();

export function getSelectedGlobeSlug(): string | null {
  return currentSlug;
}

export function setSelectedGlobeSlug(slug: string | null): void {
  if (currentSlug === slug) return;
  currentSlug = slug;
  // Notify all subscribers; each marker's snapshot is a boolean, so React
  // bails on every marker whose own slug didn't transition selected/unselected.
  listeners.forEach((l) => l());
}

export function subscribeGlobeSelected(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** Per-slug subscription — returns true iff this slug is currently selected. */
export function useGlobeSelected(slug: string): boolean {
  return useSyncExternalStore(
    subscribeGlobeSelected,
    () => currentSlug === slug,
    () => false,
  );
}

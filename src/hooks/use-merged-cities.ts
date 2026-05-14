import { useEffect, useState, useMemo } from "react";
import {
  cityManifest,
  type CityEntry,
} from "@/data/cityManifest";
import {
  getApiOnlyCitiesSync,
  normalizeKey,
  preloadRsvpEvents,
  subscribeRsvpEvents,
} from "@/lib/rsvpEvents";

// Pre-compute the set of normalized manifest slugs once. Manifest is static,
// so doing this at module scope avoids recomputing on every render/event.
const manifestNormalizedSlugs = new Set(
  cityManifest.map((c) => normalizeKey(c.slug)),
);

/**
 * Returns the curated `cityManifest` plus any API-sourced cities (from
 * rsv.pizza) that don't yet have a manifest entry, deduped by normalized slug.
 *
 * Manifest entries always win on collisions, so curated copy/flags/photos are
 * preserved. The list re-renders automatically when the rsvpEvents cache
 * hydrates or refreshes.
 */
export function useMergedCities(): CityEntry[] {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    // Make sure the cache is populating; cheap if already in flight.
    preloadRsvpEvents();
    const unsubscribe = subscribeRsvpEvents(() => setTick((t) => t + 1));
    return unsubscribe;
  }, []);

  return useMemo(() => {
    const apiOnly = getApiOnlyCitiesSync(manifestNormalizedSlugs);
    if (!apiOnly || apiOnly.length === 0) return cityManifest;

    // Adapt ApiSourcedCity -> CityEntry shape (empty photos[]).
    const synthesized: CityEntry[] = apiOnly.map((c) => ({
      slug: c.slug,
      name: c.name,
      country: c.country,
      flag: c.flag,
      region: c.region,
      lat: c.lat,
      lng: c.lng,
      photos: [],
    }));

    return [...cityManifest, ...synthesized];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);
}

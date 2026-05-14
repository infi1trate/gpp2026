import { useEffect, useState, useMemo } from "react";
import {
  cityManifest,
  type CityEntry,
} from "@/data/cityManifest";
import {
  getAllApiCitiesSync,
  normalizeKey,
  preloadRsvpEvents,
  subscribeRsvpEvents,
} from "@/lib/rsvpEvents";

// Build manifest lookup maps once. The manifest is a curation/photo layer —
// the live rsv.pizza API is the source of truth for which parties exist and
// where they are. So we key the manifest for fast enrichment lookups.
interface ManifestIndex {
  bySlug: Map<string, CityEntry>;
  byNameCountry: Map<string, CityEntry>;
  byCountry: Map<string, CityEntry[]>;
}

function buildManifestIndex(entries: CityEntry[]): ManifestIndex {
  const bySlug = new Map<string, CityEntry>();
  const byNameCountry = new Map<string, CityEntry>();
  const byCountry = new Map<string, CityEntry[]>();
  for (const e of entries) {
    bySlug.set(normalizeKey(e.slug), e);
    byNameCountry.set(`${normalizeKey(e.name)}|${normalizeKey(e.country)}`, e);
    const c = normalizeKey(e.country);
    const list = byCountry.get(c) ?? [];
    list.push(e);
    byCountry.set(c, list);
  }
  return { bySlug, byNameCountry, byCountry };
}

const PROX_KM = 8;
function nearestManifestMatch(
  lat: number,
  lng: number,
  country: string,
  index: ManifestIndex,
): CityEntry | undefined {
  const list = index.byCountry.get(country);
  if (!list) return undefined;
  for (const e of list) {
    const dx = (lat - e.lat) * 111;
    const dy = (lng - e.lng) * 111 * Math.cos((lat * Math.PI) / 180);
    if (Math.hypot(dx, dy) < PROX_KM) return e;
  }
  return undefined;
}

const manifestIndex = buildManifestIndex(cityManifest);

/**
 * Returns the merged city list with the **rsv.pizza API as source of truth**.
 *
 * - Every approved API event becomes a CityEntry (so guests can always find
 *   their local party even if it's missing from the curated manifest).
 * - Manifest entries are used to enrich matching API events with photos/year/
 *   underboss copy (matched by slug, name+country, or ~8km proximity).
 * - Manifest-only entries (no live API event) still appear at the end as
 *   legacy/coming-soon cards so historical cities don't disappear.
 *
 * Re-renders automatically when the rsvpEvents cache hydrates or refreshes.
 */
export function useMergedCities(): CityEntry[] {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    preloadRsvpEvents();
    const unsubscribe = subscribeRsvpEvents(() => setTick((t) => t + 1));
    return unsubscribe;
  }, []);

  return useMemo(() => {
    const apiCities = getAllApiCitiesSync();
    // Cache not ready yet — show the manifest so UI isn't empty.
    if (!apiCities) return cityManifest;

    const usedManifestSlugs = new Set<string>();
    const merged: CityEntry[] = [];

    for (const api of apiCities) {
      // Try to find a matching manifest entry to inherit photos/copy.
      const normSlug = normalizeKey(api.slug);
      const normNameCountry = `${normalizeKey(api.name)}|${normalizeKey(api.country)}`;
      const match =
        manifestIndex.bySlug.get(normSlug) ??
        manifestIndex.byNameCountry.get(normNameCountry) ??
        nearestManifestMatch(api.lat, api.lng, normalizeKey(api.country), manifestIndex);

      if (match) usedManifestSlugs.add(match.slug);

      merged.push({
        // API wins on identity + location so RSVP lookups + globe pin are accurate.
        slug: api.slug,
        name: api.name,
        country: api.country,
        flag: match?.flag || api.flag,
        region: api.region,
        lat: api.lat,
        lng: api.lng,
        // Manifest contributes photos/legacy metadata only.
        photos: match?.photos ?? [],
        year: match?.year,
        underboss: match?.underboss,
      });
    }

    // Append manifest-only entries (legacy/coming-soon, no live event yet).
    for (const m of cityManifest) {
      if (!usedManifestSlugs.has(m.slug)) merged.push(m);
    }

    return merged;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);
}

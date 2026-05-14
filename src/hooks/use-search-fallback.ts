import { useEffect, useState } from "react";
import type { CityEntry } from "@/data/cityManifest";
import { geocodeQuery, distanceKm, type GeocodeResult } from "@/lib/geocode";

export type FallbackStatus = "idle" | "loading" | "ready" | "failed";

export interface FallbackCity extends CityEntry {
  distanceKm: number;
}

export interface SearchFallback {
  status: FallbackStatus;
  geocoded: GeocodeResult | null;
  results: FallbackCity[];
}

/**
 * When `enabled` (typically: query has 2+ chars and produced no direct
 * matches), geocodes the query and returns the closest event cities by
 * great-circle distance.
 */
export function useSearchFallback(
  query: string,
  cities: CityEntry[],
  enabled: boolean,
  limit = 5,
): SearchFallback {
  const [state, setState] = useState<SearchFallback>({
    status: "idle",
    geocoded: null,
    results: [],
  });

  useEffect(() => {
    if (!enabled || !query || query.trim().length < 2) {
      setState({ status: "idle", geocoded: null, results: [] });
      return;
    }

    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));

    const handle = setTimeout(async () => {
      const geocoded = await geocodeQuery(query);
      if (cancelled) return;
      if (!geocoded) {
        setState({ status: "failed", geocoded: null, results: [] });
        return;
      }
      const ranked = cities
        .filter((c) => typeof c.lat === "number" && typeof c.lng === "number")
        .map((c) => ({
          ...c,
          distanceKm: distanceKm(geocoded.lat, geocoded.lng, c.lat!, c.lng!),
        }))
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, limit);
      setState({ status: "ready", geocoded, results: ranked });
    }, 300); // debounce

    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query, enabled, cities, limit]);

  return state;
}

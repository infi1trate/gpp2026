// Lightweight geocoding via Open-Meteo (no API key, generous CORS).
// Used as a fallback when an event search query doesn't match any of our
// existing event cities — we resolve the query to lat/lng so we can rank
// the closest known event locations by distance.

export interface GeocodeResult {
  name: string;
  country?: string;
  admin1?: string; // state/region
  lat: number;
  lng: number;
}

const cache = new Map<string, GeocodeResult | null>();
const inflight = new Map<string, Promise<GeocodeResult | null>>();

import { geocodingQuery, expandQuery, PLACE_COUNTRY_HINT, normalize } from "./searchAliases";

interface RawHit {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  feature_code?: string;
  population?: number;
}

// Prefer admin regions (states/provinces) and big populated places over
// random villages that happen to share a name.
const FEATURE_RANK: Record<string, number> = {
  ADM1: 100, ADM2: 80, ADM3: 60,
  PPLC: 95, PPLA: 90, PPLA2: 85, PPLA3: 75, PPL: 50,
  PCLI: 110, PCL: 100,
};

async function geocodeOnce(term: string, countryHint?: string): Promise<GeocodeResult | null> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=10&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const hits: RawHit[] = Array.isArray(json?.results) ? json.results : [];
    if (!hits.length) return null;

    const hint = countryHint ? normalize(countryHint) : "";
    const scored = hits
      .filter((h) => typeof h.latitude === "number" && typeof h.longitude === "number")
      .map((h) => {
        const featureScore = FEATURE_RANK[h.feature_code ?? ""] ?? 30;
        const pop = Math.log10(Math.max(1, h.population ?? 1)) * 5;
        const countryMatch = hint && h.country && normalize(h.country) === hint ? 200 : 0;
        return { h, score: featureScore + pop + countryMatch };
      })
      .sort((a, b) => b.score - a.score);

    const best = scored[0]?.h;
    if (!best) return null;
    return {
      name: best.name,
      country: best.country,
      admin1: best.admin1,
      lat: best.latitude,
      lng: best.longitude,
    };
  } catch {
    return null;
  }
}

export async function geocodeQuery(raw: string): Promise<GeocodeResult | null> {
  const q = raw.trim().toLowerCase();
  if (!q || q.length < 2) return null;
  if (cache.has(q)) return cache.get(q)!;
  const existing = inflight.get(q);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const { segments, tokens } = expandQuery(raw);

      // Derive a country hint: explicit segment that appears in tokens as a
      // country name, OR PLACE_COUNTRY_HINT lookup on any segment.
      let countryHint: string | undefined;
      for (const seg of segments) {
        if (PLACE_COUNTRY_HINT[seg]) { countryHint = PLACE_COUNTRY_HINT[seg]; break; }
      }
      if (!countryHint) {
        // Comma segments after the first often name a country: "Paris, France"
        for (let i = 1; i < segments.length; i++) {
          countryHint = segments[i];
          break;
        }
      }

      // Build an ordered list of candidate query strings.
      const candidates: string[] = [];
      const seen = new Set<string>();
      const push = (s: string) => {
        const v = s.trim();
        if (v && v.length >= 2 && !seen.has(v)) { seen.add(v); candidates.push(v); }
      };
      push(geocodingQuery(raw));
      push(raw.trim());
      segments.forEach(push);
      // Alias tokens last (broadest fallback).
      tokens.forEach(push);

      for (const term of candidates) {
        const hit = await geocodeOnce(term, countryHint);
        if (hit) {
          cache.set(q, hit);
          return hit;
        }
      }
      cache.set(q, null);
      return null;
    } finally {
      inflight.delete(q);
    }
  })();

  inflight.set(q, promise);
  return promise;
}

// Haversine distance in kilometres.
export function distanceKm(
  lat1: number, lng1: number, lat2: number, lng2: number,
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function formatDistance(km: number): string {
  if (km < 1) return "<1 km";
  if (km < 100) return `${Math.round(km)} km`;
  if (km < 1000) return `${Math.round(km / 10) * 10} km`;
  return `${Math.round(km / 100) * 100} km`;
}

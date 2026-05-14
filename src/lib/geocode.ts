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

import { geocodingQuery, expandQuery } from "./searchAliases";

async function geocodeOnce(term: string): Promise<GeocodeResult | null> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(term)}&count=1&language=en&format=json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const hit = json?.results?.[0];
    if (!hit || typeof hit.latitude !== "number" || typeof hit.longitude !== "number") return null;
    return {
      name: hit.name,
      country: hit.country,
      admin1: hit.admin1,
      lat: hit.latitude,
      lng: hit.longitude,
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
      // Build an ordered list of candidate query strings:
      // 1. The alias-resolved primary segment ("NJ" → "New Jersey")
      // 2. The raw trimmed query ("New Jersey, United States")
      // 3. Each comma segment individually
      // 4. Each alias-expanded token
      const candidates = new Set<string>();
      candidates.add(geocodingQuery(raw));
      candidates.add(raw.trim());
      const { segments, tokens } = expandQuery(raw);
      segments.forEach((s) => candidates.add(s));
      tokens.forEach((t) => candidates.add(t));

      for (const term of candidates) {
        if (!term || term.length < 2) continue;
        const hit = await geocodeOnce(term);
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

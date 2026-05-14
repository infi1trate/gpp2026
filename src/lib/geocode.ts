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

export async function geocodeQuery(raw: string): Promise<GeocodeResult | null> {
  const q = raw.trim().toLowerCase();
  if (!q || q.length < 2) return null;
  if (cache.has(q)) return cache.get(q)!;
  const existing = inflight.get(q);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(raw.trim())}&count=1&language=en&format=json`;
      const res = await fetch(url);
      if (!res.ok) {
        cache.set(q, null);
        return null;
      }
      const json = await res.json();
      const hit = json?.results?.[0];
      if (!hit || typeof hit.latitude !== "number" || typeof hit.longitude !== "number") {
        cache.set(q, null);
        return null;
      }
      const result: GeocodeResult = {
        name: hit.name,
        country: hit.country,
        admin1: hit.admin1,
        lat: hit.latitude,
        lng: hit.longitude,
      };
      cache.set(q, result);
      return result;
    } catch {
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

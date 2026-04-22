// Live RSVP event metadata fetched from the PizzaDAO RSVP backend.
// Single in-flight fetch, in-memory cache for the session, plus a per-slug lookup.
//
// The image pipeline (GitHub repo) is intentionally NOT touched here — this module
// only enriches cards with event metadata (date, venue, attendees, RSVP url).

const ENDPOINT =
  "https://backend-pizza-dao.vercel.app/api/gpp/events?limit=1000";

export interface RsvpEvent {
  id: string;
  name: string;
  city: string;
  customUrl: string;
  url: string;
  date: string | null;
  endTime: string | null;
  timezone: string | null;
  country: string | null;
  region: string | null;
  address: string | null;
  venueName: string | null;
  latitude: number | null;
  longitude: number | null;
  eventImageUrl: string | null;
  hostName: string | null;
  guestCount: number;
  rsvpOpen: boolean;
}

interface RsvpResponse {
  events: RsvpEvent[];
  total: number;
}

// Normalize a slug-ish string for fuzzy matching:
// "new-york" -> "newyork", "newyork" -> "newyork", "Addis Ababa" -> "addisababa"
function normalize(s: string | null | undefined): string {
  if (!s) return "";
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

let cache: Map<string, RsvpEvent> | null = null;
let inflight: Promise<Map<string, RsvpEvent>> | null = null;

async function fetchEvents(): Promise<Map<string, RsvpEvent>> {
  if (cache) return cache;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const res = await fetch(ENDPOINT, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`RSVP API ${res.status}`);
      const data: RsvpResponse = await res.json();
      const map = new Map<string, RsvpEvent>();
      for (const evt of data.events ?? []) {
        // Index under both customUrl and city name normalized so either matches.
        const keys = new Set([normalize(evt.customUrl), normalize(evt.city)]);
        for (const k of keys) {
          if (k && !map.has(k)) map.set(k, evt);
        }
      }
      cache = map;
      return map;
    } catch (err) {
      console.warn("[rsvpEvents] fetch failed", err);
      // Cache empty map briefly so we don't hammer on errors; reset after 30s.
      const empty = new Map<string, RsvpEvent>();
      cache = empty;
      setTimeout(() => {
        if (cache === empty) cache = null;
      }, 30_000);
      return empty;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export async function getRsvpEvent(citySlug: string): Promise<RsvpEvent | null> {
  const map = await fetchEvents();
  return map.get(normalize(citySlug)) ?? null;
}

export function preloadRsvpEvents(): void {
  void fetchEvents();
}

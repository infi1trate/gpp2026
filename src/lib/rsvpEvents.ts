// Live RSVP event metadata fetched from the PizzaDAO RSVP backend.
// Single in-flight fetch, in-memory cache for the session, plus a per-slug lookup.
//
// The image pipeline (GitHub repo) is intentionally NOT touched here — this module
// only enriches cards with event metadata (date, venue, attendees, RSVP url).

// Proxied through our edge function so it works from any origin (the upstream
// only allow-lists the production domains, which breaks preview/dev).
const ENDPOINT_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rsvp-events`;
// Backend 500s on large limits; 200 is the largest size that reliably returns 200.
const PAGE_LIMIT = 200;
// Hard safety cap: 10 pages * 200 = 2000 events. Current dataset is ~370.
const MAX_PAGES = 10;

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
  countryCode: string | null;
  region: string | null;
  address: string | null;
  venueName: string | null;
  latitude: number | null;
  longitude: number | null;
  eventImageUrl: string | null;
  hostName: string | null;
  guestCount: number;
  rsvpOpen: boolean;
  approved: boolean;
  /** Curated tags from upstream — used to map events to partners (e.g. "brave", "wpc", "swc"). */
  eventTags: string[];
}

interface RsvpResponse {
  events: RsvpEvent[];
  total: number;
}

// Normalize a slug-ish string for fuzzy matching:
//   "new-york"     -> "newyork"
//   "São Paulo"    -> "saopaulo"
//   "Addis Ababa"  -> "addisababa"
//   "  St. John's" -> "stjohns"
// Strips diacritics, lowercases, drops punctuation/whitespace.
function normalize(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip combining diacritics
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

// Index keyed by normalized slug/city -> list of matching events (handles collisions
// like multiple "San Jose"s across countries).
let cache: Map<string, RsvpEvent[]> | null = null;
let cacheExpiresAt = 0;
let inflight: Promise<Map<string, RsvpEvent[]>> | null = null;

// Backend already caches for ~5 min; mirror that on the client to stay fresh
// without piling up requests during a long session.
const CACHE_TTL_MS = 5 * 60 * 1000;

// Subscribers are notified whenever the cache is (re)populated. Used by
// useMergedCities() so the UI can re-render the moment the API returns.
type Listener = () => void;
const listeners = new Set<Listener>();
function notifyListeners() {
  for (const l of listeners) {
    try { l(); } catch (e) { console.warn("[rsvpEvents] listener error", e); }
  }
}
export function subscribeRsvpEvents(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

async function fetchEvents(force = false): Promise<Map<string, RsvpEvent[]>> {
  if (!force && cache && Date.now() < cacheExpiresAt) return cache;
  if (inflight) return inflight;

  inflight = (async () => {
    const map = new Map<string, RsvpEvent[]>();
    const push = (key: string, evt: RsvpEvent) => {
      if (!key) return;
      const list = map.get(key);
      if (list) {
        if (!list.includes(evt)) list.push(evt);
      } else {
        map.set(key, [evt]);
      }
    };

    let collected = 0;
    let total = Infinity;
    let pageFailed = false;

    try {
      for (let page = 0; page < MAX_PAGES && collected < total; page++) {
        const offset = page * PAGE_LIMIT;
        const url = `${ENDPOINT_BASE}?limit=${PAGE_LIMIT}&offset=${offset}`;
        try {
          const res = await fetch(url, { headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error(`RSVP API ${res.status}`);
          const data: RsvpResponse = await res.json();
          const events = data.events ?? [];
          if (typeof data.total === "number") total = data.total;
          for (const evt of events) {
            push(normalize(evt.customUrl), evt);
            push(normalize(evt.city), evt);
          }
          collected += events.length;
          // Last page reached
          if (events.length < PAGE_LIMIT) break;
        } catch (err) {
          console.warn(`[rsvpEvents] page ${page} failed`, err);
          pageFailed = true;
          break;
        }
      }

      cache = map;
      // If we got nothing AND a page failed, retry sooner; otherwise full TTL
      // (partial data is still better than none and uses the normal TTL).
      cacheExpiresAt =
        Date.now() + (map.size === 0 && pageFailed ? 30_000 : CACHE_TTL_MS);
      notifyListeners();
      return map;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export interface CityLookupHints {
  /** Manifest country (e.g. "United Kingdom", "Nigeria") for disambiguation. */
  country?: string | null;
  /** Manifest region (e.g. "Africa", "Europe") — coarse hemisphere fallback. */
  region?: string | null;
}

/**
 * Match priority:
 *   1. Exact normalized slug / customUrl
 *   2. Normalized city name
 *   3. Among collisions, prefer event whose country matches hint.country
 *   4. Otherwise prefer event whose region loosely aligns with hint.region
 *   5. Fall back to the first candidate
 */
export async function getRsvpEvent(
  citySlug: string,
  hints: CityLookupHints = {},
): Promise<RsvpEvent | null> {
  const map = await fetchEvents();
  const key = normalize(citySlug);
  const candidates = map.get(key);
  if (!candidates || candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];

  const wantCountry = normalize(hints.country);
  if (wantCountry) {
    const byCountry = candidates.find((e) => normalize(e.country) === wantCountry);
    if (byCountry) return byCountry;
  }

  const wantRegion = normalize(hints.region);
  if (wantRegion) {
    // Manifest uses coarse buckets ("Europe", "Africa"); API uses fine-grained
    // ("western-europe", "east-africa"). Substring match handles both directions.
    const byRegion = candidates.find((e) => {
      const r = normalize(e.region);
      return r && (r.includes(wantRegion) || wantRegion.includes(r));
    });
    if (byRegion) return byRegion;
  }

  return candidates[0];
}

export function preloadRsvpEvents(opts: { force?: boolean } = {}): void {
  void fetchEvents(opts.force === true);
}

/**
 * Sync variant of getRsvpEvent — returns immediately from cache, or null if
 * the cache hasn't been populated yet. Lets cards render their event metadata
 * on the very first paint instead of waiting a microtask for the async path.
 */
export function getRsvpEventSync(
  citySlug: string,
  hints: CityLookupHints = {},
): RsvpEvent | null {
  if (!cache) return null;
  const key = normalize(citySlug);
  const candidates = cache.get(key);
  if (!candidates || candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  const wantCountry = normalize(hints.country);
  if (wantCountry) {
    const byCountry = candidates.find((e) => normalize(e.country) === wantCountry);
    if (byCountry) return byCountry;
  }
  const wantRegion = normalize(hints.region);
  if (wantRegion) {
    const byRegion = candidates.find((e) => {
      const r = normalize(e.region);
      return r && (r.includes(wantRegion) || wantRegion.includes(r));
    });
    if (byRegion) return byRegion;
  }
  return candidates[0];
}

/** Age of cached data in ms, or Infinity if no cache yet. */
export function getRsvpCacheAgeMs(): number {
  if (!cache) return Infinity;
  return Math.max(0, Date.now() - (cacheExpiresAt - CACHE_TTL_MS));
}

/**
 * Returns a Set of normalized keys (slug + city name) for cities that have an
 * RSVP-open event. Used by globe markers for a subtle "live" visual hint.
 * Resolves to an empty Set if the API hasn't loaded yet or fails.
 */
export async function getRsvpReadyKeys(): Promise<Set<string>> {
  const map = await fetchEvents();
  const set = new Set<string>();
  for (const [key, events] of map.entries()) {
    if (events.some((e) => e.rsvpOpen && e.approved)) set.add(key);
  }
  return set;
}

/** Sync read — non-null only after the cache has been populated. */
export function getRsvpReadyKeysSync(): Set<string> | null {
  if (!cache) return null;
  const set = new Set<string>();
  for (const [key, events] of cache.entries()) {
    if (events.some((e) => e.rsvpOpen && e.approved)) set.add(key);
  }
  return set;
}

export function normalizeKey(s: string | null | undefined): string {
  return normalize(s);
}

/** Flat list of every event currently cached (deduped). Empty until the cache hydrates. */
export function getAllCachedRsvpEvents(): RsvpEvent[] {
  if (!cache) return [];
  const seen = new Set<string>();
  const out: RsvpEvent[] = [];
  for (const list of cache.values()) {
    for (const evt of list) {
      if (seen.has(evt.id)) continue;
      seen.add(evt.id);
      out.push(evt);
    }
  }
  return out;
}

// ─── Region mapping (API → manifest's coarse buckets) ───
const API_REGION_TO_MANIFEST: Array<[RegExp, "Americas" | "Europe" | "Asia" | "Africa" | "Oceania" | "Middle East"]> = [
  [/middle.?east|gulf|levant/, "Middle East"],
  [/africa/, "Africa"],
  [/europe/, "Europe"],
  [/oceania|australia|pacific|polynesia/, "Oceania"],
  [/america|caribbean|latin/, "Americas"],
  [/asia|asean|south.?asia|east.?asia/, "Asia"],
];

function regionFromApi(apiRegion: string | null, lat: number | null, lng: number | null): "Americas" | "Europe" | "Asia" | "Africa" | "Oceania" | "Middle East" {
  const r = (apiRegion || "").toLowerCase();
  for (const [pattern, bucket] of API_REGION_TO_MANIFEST) {
    if (pattern.test(r)) return bucket;
  }
  // Geographic fallback using both lat and lng so e.g. Vancouver (lat 49,
  // lng -123) isn't mislabeled as Europe.
  if (lat == null || lng == null) return "Asia";
  // Americas: western hemisphere, roughly -168 to -34 lng.
  if (lng <= -34 && lng >= -170) return "Americas";
  // Oceania: south of equator, eastern hemisphere past ~110 lng (incl. NZ wrap).
  if (lat < 0 && (lng >= 110 || lng <= -130)) return "Oceania";
  // Middle East: rough bbox.
  if (lat >= 12 && lat <= 42 && lng >= 30 && lng <= 63) return "Middle East";
  // Africa: below ~37N within African longitudes.
  if (lat <= 37 && lng >= -20 && lng <= 52) return "Africa";
  // Europe: north of ~36N, between -25 and 60 lng.
  if (lat >= 36 && lng >= -25 && lng <= 60) return "Europe";
  // Default to Asia for the rest of the eastern hemisphere.
  return "Asia";
}

// Country → flag emoji (covers most API events; falls back to 🍕 if unknown).
const COUNTRY_FLAGS: Record<string, string> = {
  "united states": "🇺🇸", "usa": "🇺🇸", "us": "🇺🇸",
  "united kingdom": "🇬🇧", "uk": "🇬🇧", "england": "🇬🇧",
  "canada": "🇨🇦", "mexico": "🇲🇽", "brazil": "🇧🇷", "argentina": "🇦🇷",
  "chile": "🇨🇱", "colombia": "🇨🇴", "peru": "🇵🇪", "venezuela": "🇻🇪",
  "uruguay": "🇺🇾", "ecuador": "🇪🇨", "bolivia": "🇧🇴", "paraguay": "🇵🇾",
  "guatemala": "🇬🇹", "honduras": "🇭🇳", "el salvador": "🇸🇻", "nicaragua": "🇳🇮",
  "costa rica": "🇨🇷", "panama": "🇵🇦", "cuba": "🇨🇺", "jamaica": "🇯🇲",
  "haiti": "🇭🇹", "dominican republic": "🇩🇴", "trinidad and tobago": "🇹🇹",
  "bahamas": "🇧🇸", "belize": "🇧🇿",
  "france": "🇫🇷", "germany": "🇩🇪", "italy": "🇮🇹", "spain": "🇪🇸",
  "portugal": "🇵🇹", "netherlands": "🇳🇱", "belgium": "🇧🇪", "switzerland": "🇨🇭",
  "austria": "🇦🇹", "sweden": "🇸🇪", "norway": "🇳🇴", "denmark": "🇩🇰",
  "finland": "🇫🇮", "ireland": "🇮🇪", "poland": "🇵🇱", "czech republic": "🇨🇿",
  "czechia": "🇨🇿", "slovakia": "🇸🇰", "hungary": "🇭🇺", "romania": "🇷🇴",
  "bulgaria": "🇧🇬", "greece": "🇬🇷", "croatia": "🇭🇷", "serbia": "🇷🇸",
  "ukraine": "🇺🇦", "russia": "🇷🇺", "lithuania": "🇱🇹", "latvia": "🇱🇻",
  "estonia": "🇪🇪", "iceland": "🇮🇸", "luxembourg": "🇱🇺", "malta": "🇲🇹",
  "slovenia": "🇸🇮", "albania": "🇦🇱", "north macedonia": "🇲🇰", "moldova": "🇲🇩",
  "japan": "🇯🇵", "china": "🇨🇳", "south korea": "🇰🇷", "korea": "🇰🇷",
  "india": "🇮🇳", "pakistan": "🇵🇰", "bangladesh": "🇧🇩", "sri lanka": "🇱🇰",
  "nepal": "🇳🇵", "bhutan": "🇧🇹", "myanmar": "🇲🇲", "thailand": "🇹🇭",
  "vietnam": "🇻🇳", "cambodia": "🇰🇭", "laos": "🇱🇦", "malaysia": "🇲🇾",
  "singapore": "🇸🇬", "indonesia": "🇮🇩", "philippines": "🇵🇭", "taiwan": "🇹🇼",
  "hong kong": "🇭🇰", "mongolia": "🇲🇳", "kazakhstan": "🇰🇿", "uzbekistan": "🇺🇿",
  "afghanistan": "🇦🇫", "iran": "🇮🇷", "iraq": "🇮🇶", "saudi arabia": "🇸🇦",
  "uae": "🇦🇪", "united arab emirates": "🇦🇪", "qatar": "🇶🇦", "kuwait": "🇰🇼",
  "bahrain": "🇧🇭", "oman": "🇴🇲", "yemen": "🇾🇪", "jordan": "🇯🇴",
  "lebanon": "🇱🇧", "syria": "🇸🇾", "israel": "🇮🇱", "palestine": "🇵🇸",
  "turkey": "🇹🇷", "cyprus": "🇨🇾", "azerbaijan": "🇦🇿", "armenia": "🇦🇲",
  "georgia": "🇬🇪",
  "egypt": "🇪🇬", "morocco": "🇲🇦", "tunisia": "🇹🇳", "algeria": "🇩🇿",
  "libya": "🇱🇾", "sudan": "🇸🇩", "ethiopia": "🇪🇹", "kenya": "🇰🇪",
  "tanzania": "🇹🇿", "uganda": "🇺🇬", "rwanda": "🇷🇼", "burundi": "🇧🇮",
  "south africa": "🇿🇦", "nigeria": "🇳🇬", "ghana": "🇬🇭", "ivory coast": "🇨🇮",
  "côte d'ivoire": "🇨🇮", "senegal": "🇸🇳", "mali": "🇲🇱", "niger": "🇳🇪",
  "cameroon": "🇨🇲", "angola": "🇦🇴", "zambia": "🇿🇲", "zimbabwe": "🇿🇼",
  "botswana": "🇧🇼", "namibia": "🇳🇦", "mozambique": "🇲🇿", "madagascar": "🇲🇬",
  "togo": "🇹🇬", "benin": "🇧🇯", "burkina faso": "🇧🇫", "liberia": "🇱🇷",
  "sierra leone": "🇸🇱", "gambia": "🇬🇲", "guinea": "🇬🇳", "congo": "🇨🇬",
  "drc": "🇨🇩", "democratic republic of the congo": "🇨🇩",
  "australia": "🇦🇺", "new zealand": "🇳🇿", "fiji": "🇫🇯",
  "french polynesia": "🇵🇫", "papua new guinea": "🇵🇬",
};

export function flagFor(country: string | null): string {
  if (!country) return "🍕";
  return COUNTRY_FLAGS[country.trim().toLowerCase()] ?? "🍕";
}

/** Convert an ISO 3166-1 alpha-2 code (e.g. "GB") to its emoji flag. */
export function flagFromIso(iso: string | null | undefined): string {
  if (!iso || iso.length !== 2) return "🍕";
  const up = iso.toUpperCase();
  const a = up.charCodeAt(0);
  const b = up.charCodeAt(1);
  if (a < 65 || a > 90 || b < 65 || b > 90) return "🍕";
  return String.fromCodePoint(0x1f1e6 + a - 65, 0x1f1e6 + b - 65);
}


export interface ApiSourcedCity {
  slug: string;
  name: string;
  country: string;
  flag: string;
  region: "Americas" | "Europe" | "Asia" | "Africa" | "Oceania" | "Middle East";
  lat: number;
  lng: number;
  /** Marker flag so consumers can distinguish from the curated manifest. */
  apiSourced: true;
}

/** Lightweight manifest fingerprint passed in for dedupe. */
export interface ManifestFingerprint {
  /** Normalized slug set (existing behaviour). */
  slugs: Set<string>;
  /** Set of `${normName}|${normCountry}` for name+country dedupe. */
  nameCountry: Set<string>;
  /** Per-country list of [lat, lng] for proximity dedupe. */
  byCountry: Map<string, Array<[number, number]>>;
}

/** Build a fingerprint from the static manifest. */
export function buildManifestFingerprint(
  entries: Array<{ slug: string; name: string; country: string; lat: number; lng: number }>,
): ManifestFingerprint {
  const slugs = new Set<string>();
  const nameCountry = new Set<string>();
  const byCountry = new Map<string, Array<[number, number]>>();
  for (const e of entries) {
    slugs.add(normalize(e.slug));
    const country = normalize(e.country);
    nameCountry.add(`${normalize(e.name)}|${country}`);
    if (country) {
      const list = byCountry.get(country) ?? [];
      list.push([e.lat, e.lng]);
      byCountry.set(country, list);
    }
  }
  return { slugs, nameCountry, byCountry };
}

// Approx km per degree (good enough at this scale for a "same place" check).
const PROX_KM_THRESHOLD = 8;

function isWithinProximity(
  lat: number,
  lng: number,
  country: string,
  fp: ManifestFingerprint,
): boolean {
  const list = fp.byCountry.get(country);
  if (!list) return false;
  for (const [mlat, mlng] of list) {
    const dx = (lat - mlat) * 111;
    const dy = (lng - mlng) * 111 * Math.cos((lat * Math.PI) / 180);
    if (Math.hypot(dx, dy) < PROX_KM_THRESHOLD) return true;
  }
  return false;
}

/**
 * Synthesize CityEntry-shaped objects from approved API events that don't
 * exist in the static manifest. Returns `null` if the cache hasn't loaded yet.
 *
 * Skip rules:
 *   - Event must be approved (rsvpOpen alone isn't enough).
 *   - Must have valid lat/lng (otherwise nowhere to put it on the globe).
 *   - Slug must not collide with any manifest entry (manifest wins).
 *   - Normalized name+country must not match an existing manifest entry.
 *   - Coordinates must not sit within ~8km of an existing manifest entry in
 *     the same country (catches e.g. "Hue" vs "Hue City", "Pachuca de Soto"
 *     vs "Pachuca").
 *   - API events are also deduped against each other by name+country and
 *     proximity so we don't surface two near-identical entries.
 *
 * Accepts either a plain Set of slugs (legacy) or a full ManifestFingerprint
 * for the stricter dedupe.
 */
export function getApiOnlyCitiesSync(
  manifest: Set<string> | ManifestFingerprint,
): ApiSourcedCity[] | null {
  if (!cache) return null;
  const fp: ManifestFingerprint =
    manifest instanceof Set
      ? { slugs: manifest, nameCountry: new Set(), byCountry: new Map() }
      : manifest;

  const seenSlugs = new Set<string>();
  const seenNameCountry = new Set<string>(fp.nameCountry);
  const apiCoordsByCountry = new Map<string, Array<[number, number]>>();
  const out: ApiSourcedCity[] = [];

  for (const events of cache.values()) {
    for (const evt of events) {
      if (!evt.approved) continue;
      if (evt.latitude == null || evt.longitude == null) continue;
      if (Number.isNaN(evt.latitude) || Number.isNaN(evt.longitude)) continue;
      const slug = (evt.customUrl || "").trim().toLowerCase();
      if (!slug) continue;
      const normSlug = normalize(slug);
      if (fp.slugs.has(normSlug)) continue; // manifest wins
      if (seenSlugs.has(normSlug)) continue;

      const country = normalize(evt.country);
      const nameKey = `${normalize(evt.city)}|${country}`;
      // Dedupe against manifest + previously accepted API entries.
      if (nameKey !== "|" && seenNameCountry.has(nameKey)) continue;
      // Proximity vs manifest.
      if (isWithinProximity(evt.latitude, evt.longitude, country, fp)) continue;
      // Proximity vs already-accepted API entries (same country).
      const apiList = apiCoordsByCountry.get(country);
      if (apiList) {
        let tooClose = false;
        for (const [lat2, lng2] of apiList) {
          const dx = (evt.latitude - lat2) * 111;
          const dy = (evt.longitude - lng2) * 111 * Math.cos((evt.latitude * Math.PI) / 180);
          if (Math.hypot(dx, dy) < PROX_KM_THRESHOLD) { tooClose = true; break; }
        }
        if (tooClose) continue;
      }

      seenSlugs.add(normSlug);
      if (nameKey !== "|") seenNameCountry.add(nameKey);
      const apiList2 = apiCoordsByCountry.get(country) ?? [];
      apiList2.push([evt.latitude, evt.longitude]);
      apiCoordsByCountry.set(country, apiList2);

      out.push({
        slug,
        name: evt.city || slug,
        country: evt.country || "",
        flag: flagFor(evt.country),
        region: regionFromApi(evt.region, evt.latitude, evt.longitude),
        lat: evt.latitude,
        lng: evt.longitude,
        apiSourced: true,
      });
    }
  }
  return out;
}

/**
 * Returns ALL approved API-sourced cities (deduped against each other only).
 * Use this when the API should be the source of truth and the manifest is just
 * a photo/copy enrichment layer. Returns `null` if the cache hasn't loaded.
 */
export function getAllApiCitiesSync(): ApiSourcedCity[] | null {
  if (!cache) return null;
  const seenSlugs = new Set<string>();
  const seenNameCountry = new Set<string>();
  const apiCoordsByCountry = new Map<string, Array<[number, number]>>();
  const out: ApiSourcedCity[] = [];

  for (const events of cache.values()) {
    for (const evt of events) {
      if (!evt.approved) continue;
      if (evt.latitude == null || evt.longitude == null) continue;
      if (Number.isNaN(evt.latitude) || Number.isNaN(evt.longitude)) continue;
      const slug = (evt.customUrl || "").trim().toLowerCase();
      if (!slug) continue;
      const normSlug = normalize(slug);
      if (seenSlugs.has(normSlug)) continue;

      const country = normalize(evt.country);
      const nameKey = `${normalize(evt.city)}|${country}`;
      if (nameKey !== "|" && seenNameCountry.has(nameKey)) continue;

      const apiList = apiCoordsByCountry.get(country);
      if (apiList) {
        let tooClose = false;
        for (const [lat2, lng2] of apiList) {
          const dx = (evt.latitude - lat2) * 111;
          const dy = (evt.longitude - lng2) * 111 * Math.cos((evt.latitude * Math.PI) / 180);
          if (Math.hypot(dx, dy) < PROX_KM_THRESHOLD) { tooClose = true; break; }
        }
        if (tooClose) continue;
      }

      seenSlugs.add(normSlug);
      if (nameKey !== "|") seenNameCountry.add(nameKey);
      const apiList2 = apiCoordsByCountry.get(country) ?? [];
      apiList2.push([evt.latitude, evt.longitude]);
      apiCoordsByCountry.set(country, apiList2);

      out.push({
        slug,
        name: evt.city || slug,
        country: evt.country || "",
        flag: flagFor(evt.country),
        region: regionFromApi(evt.region, evt.latitude, evt.longitude),
        lat: evt.latitude,
        lng: evt.longitude,
        apiSourced: true,
      });
    }
  }
  return out;
}

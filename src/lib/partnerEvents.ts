// Derives partner → events mappings from the rsv.pizza partners endpoint.
// Live source of truth for sponsor → event relationships. Proxied through our
// edge function so CORS works from any origin.

import { useEffect, useState } from "react";
import { cityManifest, type CityEntry } from "@/data/cityManifest";
import { getRsvpEventSync, flagFor } from "@/lib/rsvpEvents";

const ENDPOINT = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/rsvp-partners`;
const CACHE_TTL_MS = 5 * 60 * 1000;


function normalize(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// Build a normalized city-slug / city-name index once for fast lookups.
let cityIndex: Map<string, CityEntry> | null = null;
function getCityIndex(): Map<string, CityEntry> {
  if (cityIndex) return cityIndex;
  const map = new Map<string, CityEntry>();
  for (const c of cityManifest) {
    map.set(normalize(c.slug), c);
    if (!map.has(normalize(c.name))) map.set(normalize(c.name), c);
  }
  cityIndex = map;
  return map;
}

// ── API shapes ────────────────────────────────────────────────────────────
interface ApiPartnerEvent {
  slug: string;
  city: string;
  sponsorId: string;
}
interface ApiPartner {
  name: string;
  logoUrl: string | null;
  website: string | null;
  eventCount: number;
  events: ApiPartnerEvent[];
}
interface ApiResponse { partners: ApiPartner[] }

// ── Public types (compatible with existing consumers) ────────────────────
export interface PartnerEventEntryEvent {
  id: string;
  url: string;
  city: string;
  customUrl: string;
}
export interface PartnerEventEntry {
  event: PartnerEventEntryEvent;
  city: CityEntry | null;
  displayName: string;
  flag: string;
  /** ISO 3166-1 alpha-2 country code (uppercase), when available. */
  countryCode: string | null;
}

// Map normalized rsv.pizza partner name → our internal partner slug.
// Multiple regional variants can fold into one slug (e.g. SWC EU/UK/CA/AU).
const PARTNER_NAME_TO_SLUG: Record<string, string> = {
  ens: "ens",
  worldpizzachampions: "world-pizza-champions",
  brave: "brave",
  standwithcrypto: "stand-with-crypto",

  digitalspendersclub: "digital-spenders-club",
  ethconf: "ethconf",
  rootstock: "rootstock",
  ownthedoge: "own-the-doge",
  tangem: "tangem",
  ubitel: "ubitel",
  conflux: "conflux",
  bitvavo: "bitvavo",
  team1: "team1",
  team1latam: "team1",
};

// ── Cache + fetch ────────────────────────────────────────────────────────
export interface PartnerMeta {
  slug: string;
  name: string;
  logoUrl: string | null;
  website: string | null;
  eventCount: number;
}
let buckets: Map<string, PartnerEventEntry[]> | null = null;
let partnerMetas: PartnerMeta[] | null = null;
let cacheExpiresAt = 0;
let inflight: Promise<Map<string, PartnerEventEntry[]>> | null = null;

type Listener = () => void;
const listeners = new Set<Listener>();
function notify() { for (const l of listeners) { try { l(); } catch (e) { console.warn("[partnerEvents]", e); } } }
export function subscribePartnerEvents(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; }

function buildBuckets(payload: ApiResponse): Map<string, PartnerEventEntry[]> {
  const idx = getCityIndex();
  const out = new Map<string, PartnerEventEntry[]>();
  const seenPerSlug = new Map<string, Set<string>>();

  for (const partner of payload.partners ?? []) {
    const norm = normalize(partner.name);
    // Use mapped slug for curated partners; fall back to normalized name so
    // every upstream partner gets a bucket consumers can look up.
    const slug = PARTNER_NAME_TO_SLUG[norm] ?? norm;
    if (!slug) continue;
    let bucket = out.get(slug);
    if (!bucket) { bucket = []; out.set(slug, bucket); }
    let seen = seenPerSlug.get(slug);
    if (!seen) { seen = new Set(); seenPerSlug.set(slug, seen); }

    for (const evt of partner.events ?? []) {
      const dedupeKey = `${evt.slug}|${evt.city}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const cityKey = normalize(evt.slug) || normalize(evt.city);
      const city = idx.get(cityKey) ?? null;
      // Prefer the live rsv.pizza event's countryCode (new ISO field) for flag
      // rendering. Falls back to curated manifest flag, then country-name mapping.
      const live = getRsvpEventSync(evt.slug) ?? getRsvpEventSync(evt.city);
      const countryCode = live?.countryCode ? live.countryCode.toUpperCase() : null;
      let flag = city?.flag ?? "";
      if (!flag && live) flag = flagFor(live.country);
      bucket.push({
        event: {
          id: evt.sponsorId,
          url: `https://rsv.pizza/${evt.slug}`,
          city: evt.city,
          customUrl: evt.slug,
        },
        city,
        displayName: city?.name ?? evt.city ?? "Unknown",
        flag,
        countryCode,
      });


    }
  }

  for (const list of out.values()) {
    list.sort((a, b) => {
      if ((a.city ? 1 : 0) !== (b.city ? 1 : 0)) return (b.city ? 1 : 0) - (a.city ? 1 : 0);
      return a.displayName.localeCompare(b.displayName);
    });
  }
  return out;
}

async function fetchPartners(force = false): Promise<Map<string, PartnerEventEntry[]>> {
  if (!force && buckets && Date.now() < cacheExpiresAt) return buckets;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch(ENDPOINT, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`partners API ${res.status}`);
      const data = (await res.json()) as ApiResponse;
      buckets = buildBuckets(data);
      partnerMetas = (data.partners ?? []).map((p) => {
        const norm = normalize(p.name);
        return {
          slug: PARTNER_NAME_TO_SLUG[norm] ?? norm,
          name: p.name,
          logoUrl: p.logoUrl,
          website: p.website,
          eventCount: p.eventCount ?? (p.events?.length ?? 0),
        };
      });
      cacheExpiresAt = Date.now() + CACHE_TTL_MS;
      notify();
      return buckets;
    } catch (err) {
      console.warn("[partnerEvents] fetch failed", err);
      if (!buckets) buckets = new Map();
      cacheExpiresAt = Date.now() + 30_000;
      notify();
      return buckets;
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function preloadPartnerEvents(opts: { force?: boolean } = {}) {
  void fetchPartners(opts.force === true);
}

export function getPartnerEventCounts(): Record<string, number> {
  const out: Record<string, number> = {};
  if (!buckets) return out;
  for (const [slug, list] of buckets) out[slug] = list.length;
  return out;
}

export function getPartnerEventsSync(partnerSlug: string): PartnerEventEntry[] {
  return buckets?.get(partnerSlug) ?? [];
}

export function getTotalPartnerCountSync(): number {
  return buckets?.size ?? 0;
}

export function getAllPartnersSync(): PartnerMeta[] {
  return partnerMetas ?? [];
}

export interface UsePartnerEventsResult {
  events: PartnerEventEntry[];
  loading: boolean;
  aliases: string[];
}

export function usePartnerEvents(partnerSlug: string | undefined): UsePartnerEventsResult {
  const [, force] = useState(0);
  useEffect(() => {
    preloadPartnerEvents();
    const unsub = subscribePartnerEvents(() => force((n) => n + 1));
    return unsub;
  }, []);

  if (!partnerSlug) return { events: [], loading: true, aliases: [] };
  const events = getPartnerEventsSync(partnerSlug);
  const aliases = Object.entries(PARTNER_NAME_TO_SLUG)
    .filter(([, s]) => s === partnerSlug)
    .map(([n]) => n);
  return { events, loading: !buckets, aliases };
}

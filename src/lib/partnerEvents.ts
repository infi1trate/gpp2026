// Derives partner → events mappings from the rsv.pizza event cache.
// Subscribes to the same in-memory cache `rsvpEvents.ts` populates, so no
// extra fetches happen.

import { useEffect, useState } from "react";
import {
  preloadRsvpEvents,
  subscribeRsvpEvents,
  type RsvpEvent,
} from "@/lib/rsvpEvents";
import { TAG_TO_PARTNER_SLUG, tagsForPartner } from "@/data/partnerEventTags";
import { cityManifest, type CityEntry } from "@/data/cityManifest";

function normalize(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// Build a normalized city-slug / city-name index once for fast event → city lookups.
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

export interface PartnerEventEntry {
  event: RsvpEvent;
  city: CityEntry | null;
  /** Best-effort display name (manifest city name if found, else event.city). */
  displayName: string;
  /** Flag emoji if matched to a manifest entry. */
  flag: string;
}

// Walk every cached event once and bucket by partner slug.
function buildPartnerBuckets(events: RsvpEvent[]): Map<string, PartnerEventEntry[]> {
  const idx = getCityIndex();
  const buckets = new Map<string, PartnerEventEntry[]>();
  const seenPerPartner = new Map<string, Set<string>>();

  for (const evt of events) {
    if (!evt.approved) continue;
    const tags = evt.eventTags || [];
    if (tags.length === 0) continue;
    const partnerSlugs = new Set<string>();
    for (const t of tags) {
      const slug = TAG_TO_PARTNER_SLUG[String(t).toLowerCase().trim()];
      if (slug) partnerSlugs.add(slug);
    }
    if (partnerSlugs.size === 0) continue;

    const cityKey = normalize(evt.customUrl) || normalize(evt.city);
    const city = idx.get(cityKey) ?? null;
    const entry: PartnerEventEntry = {
      event: evt,
      city,
      displayName: city?.name ?? evt.city ?? "Unknown",
      flag: city?.flag ?? "",
    };

    for (const slug of partnerSlugs) {
      let seen = seenPerPartner.get(slug);
      if (!seen) {
        seen = new Set();
        seenPerPartner.set(slug, seen);
      }
      if (seen.has(evt.id)) continue;
      seen.add(evt.id);
      const list = buckets.get(slug);
      if (list) list.push(entry);
      else buckets.set(slug, [entry]);
    }
  }

  // Sort each bucket: cities with photos/flag first, then alphabetically.
  for (const [slug, list] of buckets) {
    list.sort((a, b) => {
      if ((a.city ? 1 : 0) !== (b.city ? 1 : 0)) return (b.city ? 1 : 0) - (a.city ? 1 : 0);
      return a.displayName.localeCompare(b.displayName);
    });
    buckets.set(slug, list);
  }

  return buckets;
}

// Pull the raw flat events list from the rsvpEvents internal Map. We don't
// export the map directly from `rsvpEvents.ts`, so we reconstruct by reading
// what the subscribe callback would have access to — the easiest path is to
// add a tiny helper there. For now, derive via the public `getRsvpReadyKeysSync`-style
// pattern: read via a small private wrapper.
//
// To avoid coupling, we duplicate a tiny accessor here by re-importing the
// internal cache through a new exported helper.

import { getAllCachedRsvpEvents } from "@/lib/rsvpEvents";

let memoBuckets: { source: RsvpEvent[]; buckets: Map<string, PartnerEventEntry[]> } | null = null;
function getBuckets(): Map<string, PartnerEventEntry[]> {
  const events = getAllCachedRsvpEvents();
  if (memoBuckets && memoBuckets.source === events) return memoBuckets.buckets;
  const buckets = buildPartnerBuckets(events);
  memoBuckets = { source: events, buckets };
  return buckets;
}

/** Sync counts keyed by partner slug — empty until the cache hydrates. */
export function getPartnerEventCounts(): Record<string, number> {
  const buckets = getBuckets();
  const out: Record<string, number> = {};
  for (const [slug, list] of buckets) out[slug] = list.length;
  return out;
}

/** Sync read of a single partner's events — empty until cache hydrates. */
export function getPartnerEventsSync(partnerSlug: string): PartnerEventEntry[] {
  return getBuckets().get(partnerSlug) ?? [];
}

export interface UsePartnerEventsResult {
  events: PartnerEventEntry[];
  loading: boolean;
  /** Tags this partner is matched against — useful for diagnostics. */
  aliases: string[];
}

/** React hook: subscribes to the rsvp cache and returns events for a partner. */
export function usePartnerEvents(partnerSlug: string | undefined): UsePartnerEventsResult {
  const [, force] = useState(0);

  useEffect(() => {
    preloadRsvpEvents();
    const unsub = subscribeRsvpEvents(() => force((n) => n + 1));
    return unsub;
  }, []);

  if (!partnerSlug) return { events: [], loading: true, aliases: [] };
  const events = getPartnerEventsSync(partnerSlug);
  const aliases = tagsForPartner(partnerSlug);
  // Loading: cache hasn't produced any events yet at all.
  const cacheReady = getAllCachedRsvpEvents().length > 0;
  return { events, loading: !cacheReady, aliases };
}

## Goal

When an event is approved on rsv.pizza, it shows up on globalpizza.party automatically within ~5 min, with no code edit or publish required. This covers both:
- Cities already in the manifest that were stuck on "Coming Soon"
- Brand-new cities that don't exist in `cityManifest.ts` yet

## How it will work

The site already polls `backend-pizza-dao.vercel.app/api/gpp/events` every 5 min via `src/lib/rsvpEvents.ts`. We extend that pipeline so it fully drives the UI.

### 1. Delete the manual deny-list

- Remove `src/data/comingSoonCities.ts` and every import of `isRsvpComingSoon` / `COMING_SOON_RSVP_SLUGS` (currently used in `CityCard.tsx` and a couple of other spots).
- Replace the logic with a single rule sourced from the API: a city is "live" iff `getRsvpEvent(slug)` returns an event with `rsvpOpen === true && approved === true`. Otherwise it shows "Coming Soon" with a disabled button.
- Result: the moment rsv.pizza flips an event to approved+open, the button on the matching manifest city goes live on the next 5-min cache cycle (or instant hard-refresh).

### 2. Auto-show brand-new cities from the API

Add an "API-sourced cities" layer that merges into the existing manifest at runtime:

- New helper `getApiOnlyCities()` in `src/lib/rsvpEvents.ts`:
  - Walks the cached `RsvpEvent[]`, keeps `approved === true` events with valid `latitude`/`longitude`.
  - For each event whose normalized slug doesn't match any `cityManifest` entry, synthesizes a `CityEntry`-shaped object using API fields: `slug` (from `customUrl`), `name` (from `city`), `country`, `lat`/`lng`, region (mapped from API's fine-grained region → manifest's coarse buckets), and a sensible default `flag` (lookup table by country, fallback to 🍕).
- New hook `useMergedCities()` returns `[...cityManifest, ...apiOnlyCities]`, deduped by normalized slug. Manifest entries always win on conflicts (preserves curated flags, copy, photo paths).
- Swap `CityFinder`, `CityGrid`, `CityLanes`, the globe (`globeData.ts` / `GlobeCanvas`), and the city count ("460 cities") to read from this merged list instead of the static manifest.
- `CityCard` for an API-only city: works as-is (it already calls `getRsvpEvent` for live data); for image gallery/photos it falls back to no-photos state since the GitHub photo repo isn't auto-discoverable for unknown slugs.

### 3. Cache + freshness tuning

- Keep the 5-min client cache as today (good balance between API load and freshness).
- Add a small "Refresh" trigger: when the user opens any `CityCard`, call `preloadRsvpEvents({ force: true })` if cache is older than 60s. This means clicking a city after a long idle gets fresh data without waiting for the global TTL.

### 4. Preserve manifest as the curation layer

- `cityManifest.ts` stays — it's still the source for curated flags, regions, custom names, and photo gallery slugs.
- The mental model becomes: **manifest = curation overrides; rsv.pizza = source of truth for "what events exist and are live"**.
- Update `mem://tech/data-architecture` to reflect this.

## Technical details

Files touched:
- `src/lib/rsvpEvents.ts` — add `getApiOnlyCities()`, optional `force` param to `preloadRsvpEvents`, country→flag map.
- `src/hooks/use-merged-cities.ts` — new hook returning merged + deduped city list.
- `src/components/CityFinder.tsx`, `CityGrid.tsx`, `CityLanes.tsx`, `CityMarquee.tsx` — read from `useMergedCities()`.
- `src/components/globe/globeData.ts`, `GlobeCanvas.tsx`, `CityMarker.tsx` — read merged list for pins.
- `src/components/CityCard.tsx` — drop `isRsvpComingSoon` call; gate the CTA purely on `rsvpOpen && approved` from the live event.
- Delete `src/data/comingSoonCities.ts`.
- Update `mem://tech/data-architecture`.

Edge cases handled:
- API down / partial failure: existing fallback in `rsvpEvents.ts` already returns whatever cached data exists; merged list degrades gracefully to manifest-only.
- Slug collisions (two "San Jose"s): existing `getRsvpEvent` country/region tiebreaker already covers this.
- Approved event without lat/lng: skipped from API-only list (won't show on globe), but if its slug matches a manifest entry the button still goes live.
- Event flips back to unapproved: button reverts to "Coming Soon" on next cache cycle.

## What this does NOT change

- The image pipeline (PizzaDAO GitHub repo) stays manual — new cities won't have photos until someone uploads them.
- Hand-curated copy in the manifest (custom flags, region groupings) still wins.
- No deploy needed when rsv.pizza changes — the site picks up changes within 5 min on its own.

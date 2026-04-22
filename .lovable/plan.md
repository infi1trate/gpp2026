

## Fix: Globe cards stuck on "Get Notified" for live RSVP cities

### Root cause

Two compounding bugs:

1. **The bulk endpoint is broken at high limits.** `GET /api/gpp/events?limit=1000` returns HTTP **500 Internal Server Error** (verified — the same endpoint with `limit=5` returns 200). The browser surfaces this as `Failed to fetch`, so our event cache stays empty and **every** card falls back to "Get Notified", including Philadelphia.

2. **No deterministic fallback URL.** Even if the API briefly fails, ~360 cities have predictable landing pages at `https://rsv.pizza/{customUrl}`. We currently treat "no API data" as "no event exists", which is wrong.

Confirmed from the live API: Philadelphia is present as `customUrl: "philadelphia"`, `rsvpOpen: true`, `url: https://rsv.pizza/philadelphia`. Total dataset: 367 events.

### Plan

**1. Fix the fetch in `src/lib/rsvpEvents.ts`**

- Switch from a single `?limit=1000` request to **paginated fetches** of `?limit=200` (the largest size that reliably returns 200). Loop with `offset` until `events.length < limit` or we've collected `total` items, with a hard safety cap (e.g. 10 pages = 2000 events).
- Run page requests sequentially behind the existing in-flight promise so we still de-duplicate concurrent callers.
- On any page failure, keep whatever pages succeeded (partial data is far better than none) and shorten the empty-cache TTL so we retry sooner.

**2. Add a deterministic fallback URL in `src/components/CityCard.tsx`**

- Compute `fallbackEventUrl = https://rsv.pizza/{normalizeKey(city.slug)}` for every city.
- CTA resolution becomes:
  - API event found + `rsvpOpen` → label **"RSVP"**, link `event.url`
  - API event found + `rsvpOpen=false` → label **"View Event"**, link `event.url`
  - **No API event but city is in the manifest** → label **"RSVP"**, link `fallbackEventUrl` *(new — this is what fixes Philadelphia today)*
  - Only fall back to **"Get Notified"** if we explicitly know the city has no landing page (we don't track this yet, so for now every manifest city gets an RSVP CTA).
- Image pipeline untouched. Metadata rows (date/time/venue/guests) only render when API data is present, exactly as today — the deterministic-URL path just provides the link.

**3. Globe marker live-ring (`src/components/globe/CityMarker.tsx`)**

No change needed. The pulse ring still requires confirmed `rsvpOpen=true` from the API, so it stays accurate and subtle. Cities using the deterministic fallback simply don't pulse — that's correct.

### Files touched

- `src/lib/rsvpEvents.ts` — paginated fetch, partial-data tolerance
- `src/components/CityCard.tsx` — deterministic fallback URL + CTA priority

### Out of scope

- No redesign, no new rows, no new visual language.
- No change to image pipeline, marker visuals, or hooks.
- Not adding a per-city "has landing page" allowlist yet — every manifest city gets an RSVP link by default. If it turns out some cities legitimately have no page, we can add a `noLanding: true` flag to the manifest later.

### Verification after implementation

- Open Philadelphia card → CTA reads "RSVP" → links to `https://rsv.pizza/philadelphia`.
- Open a city present in the API (e.g. Hoboken) → CTA "RSVP" + date/venue/guest rows visible.
- Throttle network / block the API → cards still show "RSVP" with deterministic URL, no broken layout.


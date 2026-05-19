# Show "Events this partner supports"

## Data source

Each event from the rsv.pizza API includes an `eventTags: string[]` field (e.g. `["Global Pizza Party", "wpc", "ens", "brave"]`). We map those tags to our partner slugs and build a live partner → events list, derived on the client from the already-cached event payload.

Real tag distribution today (out of the 537 events):

```text
wpc 200  ·  ens 200  ·  swc/swc* 18  ·  brave 9  ·  bybit 3
ownthedoge 1  ·  dsc 1  ·  ubitel 1  ·  tangem 1
```

Tags like `Global Pizza Party`, `optin-ab-test`, `pfp`, `review`, `watch`, `offchain` are not partners and are ignored.

## Tag → partner slug map

Defined once in `src/data/partnerEventTags.ts`:

```text
brave              -> brave
swc, swceu, swcuk,
swccanada, swcau   -> stand-with-crypto
ens                -> ens
wpc                -> world-pizza-champions
ownthedoge         -> own-the-doge
onchainmedia       -> onchain-media (when it appears)
team1              -> team1
dsc                -> digital-spenders-club
rootstock          -> rootstock
tangem             -> tangem
ethconf            -> ethconf
ubitel             -> ubitel
bitvavo            -> bitvavo
conflux            -> conflux
```

We also extend `PartnerPageData` with an optional `eventTagAliases?: string[]` so partners that lack a page can still be matched by the pinned-modal list, and so future tag additions don't require code changes elsewhere.

## New module: `src/lib/partnerEvents.ts`

A small wrapper around the existing `rsvpEvents` cache:

- `usePartnerEvents(partnerSlug)` — subscribes to the rsvp cache and returns `{ events, loading }` filtered by that partner's tag aliases, deduped and sorted by date.
- `getPartnerEventCounts()` — sync helper returning `Record<partnerSlug, number>` for badges.
- Resolves each event to its matching `CityEntry` (via the same normalize() used in `rsvpEvents.ts`) so we can show a flag + canonical city name.

This requires one tiny additive change in `src/lib/rsvpEvents.ts`: add `eventTags: string[]` to the `RsvpEvent` interface and copy it through in the existing iteration. No fetching changes.

## UI changes

### 1. Partner detail page — `src/pages/PartnerPage.tsx`

New section between `whyItMatters` and `culturalAlignment`, titled **"Events {partner.name} is powering"**:

- If 0 events: hide section entirely (safer than empty state — most partners only appear on a handful).
- Header subline: `{count} cities · Global Pizza Party 2026`.
- Compact chip grid — wraps responsively, max ~24 visible with an inline "+N more" expand:

  ```text
  [🇲🇦 Sala Al Jadida]  [🇮🇳 Ambajogai]  [🇺🇸 New York]  …
  ```

- Each chip links to `/#cities` with the matching city's slug (uses existing city finder bus pattern: `openCityFinder(slug)` if available, else `/?city={slug}`).
- Chip style: reuses `pixel-chip` look already in the codebase, with partner `brandColor` as a 1px ring on hover for cohesion.

### 2. Quick-peek modal from the partners grid — `src/components/PartnersSection.tsx`

Instead of immediately navigating on click for partners with `eventTagAliases`, the grid card opens a small `EventsByPartnerModal`:

- Header: partner logo + name + `Visit site ↗` (their `url`/`externalUrl`).
- Body: same chip list as on the detail page (capped, scrollable).
- Footer CTA: `Read their story →` (links to `/partners/{slug}`) — only shown when the partner has a real detail page (not just an `externalUrl`).
- For partners with **0 matching events**, skip the modal and keep current behavior (direct link).
- Applies to both the featured grid and the "other partners" grid; also wire the same modal into the pinned partners inside `AllPartnersModal` (Rootstock, Tangem, ETHConf, Ubitel, Bitvavo, Conflux).

### 3. Small badge on partner cards

When a partner has ≥1 supported events, show a tiny count chip on the card (top-left, balancing the existing "Featured" chip on top-right):

```text
9 events
```

Pulled from `getPartnerEventCounts()`, hidden when 0.

## Files touched

```text
src/data/partnerEventTags.ts          (new)
src/lib/partnerEvents.ts              (new)
src/lib/rsvpEvents.ts                 (add eventTags to interface + mapper)
src/components/EventsByPartnerModal.tsx (new)
src/components/PartnersSection.tsx    (wire modal + count badge)
src/components/AllPartnersModal.tsx   (wire modal for pinned partners)
src/pages/PartnerPage.tsx             (new "Events powering" section)
```

## Out of scope

- No backend / DB changes — purely derived from the existing edge function payload.
- No edits to the upstream `eventTags` (those are curated by PizzaDAO).
- No per-event detail view; chips just deep-link to the existing city finder.

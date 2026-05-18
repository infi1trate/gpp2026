## Goal

Below the partner grid in `PartnersSection`, add a soft text link like **"…and 450+ more amazing partners →"**. Clicking it opens a beautiful full-height scrolling modal showing every partner from https://www.rsv.pizza/partners as non-featured logo tiles.

## Approach

The rsv.pizza partners page lists **457 partners**, each with a name, a website URL, and a logo hosted on a public Supabase storage bucket (`znpiwdvvsqaxuskpfleo.supabase.co/.../sponsor-logos/*.png`).

Since those logos are already on a fast public CDN, we'll **reference them by URL** rather than downloading/bundling 457 images into the repo. This keeps the bundle small and the data trivially refreshable.

### Steps

1. **Generate `src/data/allPartners.ts`** by parsing the fetched rsv.pizza markdown into a typed array:
   ```ts
   export interface RsvPartner { name: string; url: string; logo: string; }
   export const allRsvPartners: RsvPartner[] = [ /* 457 entries */ ];
   ```
   A one-off Node script (run during this build, not at runtime) extracts every `[![Name](logo)](url)` line. The resulting file is committed as static data.

2. **New component `src/components/AllPartnersModal.tsx`**
   - Built on existing shadcn `Dialog` with a tall, scrollable body (`max-h-[85vh]`, `overflow-y-auto`).
   - Header: "All 457 Partners" + short subhead ("Every org powering Global Pizza Party 2026") + a small search input that filters by name client-side.
   - Body: responsive logo grid (2 cols mobile → 3 sm → 4 md → 5 lg). Each tile uses the **same non-featured "pixel-card" styling** as `otherPartners` in `PartnersSection` (white glass card, 2px border, rounded, hover lift, grayscale→color on hover), with the partner name under the logo and the whole tile linking out to their website (`target="_blank"`, tracked via `trackSponsorClick`).
   - Logos use `loading="lazy"` + `decoding="async"` so only what's on screen loads — important with 457 images.
   - Subtle fade-in stagger on the first viewport's worth of tiles only (avoid animating 400+ nodes).

3. **Wire it into `PartnersSection.tsx`**
   - Add `allModalOpen` state.
   - Directly under the partner logo grid (above the CTA card on mobile, inline on desktop), render a centered text link:
     > *and **450+ more amazing partners** →*
     Styled with `font-hub`, muted color, underline-on-hover. Click → opens `AllPartnersModal`. Tracked as `trackButtonClick("all_partners_open")`.

4. **No changes** to `partnerPages.ts`, the featured grid, the inquiry form, or any other partner logic. Featured/local partners keep their dedicated `/partners/:slug` pages; the new modal is purely a directory view of the broader list.

## Technical notes

- File path: `src/data/allPartners.ts` (~50KB of JSON-ish TS — fine).
- Logos load from `znpiwdvvsqaxuskpfleo.supabase.co` — already used by rsv.pizza in production, no CORS issue for `<img>`.
- Reuse existing tokens: `pixel-card`, `font-hub`, `hsl(var(--border))`, etc. No new design tokens.
- Modal scroll is contained inside `DialogContent` so it respects the project's mobile containment rules (no body scroll bleed).
- If we ever want this list to auto-refresh, the same parser could move to an edge function that pulls from rsv.pizza weekly — out of scope for now.

## Open question

Currently the link will say **"450+ more amazing partners"** (per your wording). Since the real count is 457, I can either:
- keep the round "450+" phrasing (friendlier), or
- show the exact live count "**457 amazing partners**".

I'll go with **"450+ more amazing partners"** unless you say otherwise when approving.

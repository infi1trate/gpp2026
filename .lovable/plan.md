## Goal
Surface the PizzaDAO connection in a lightweight, editorial way — a small "presented by" badge under the hero CTAs, a calm two-column section near the bottom, and three sticker-style discovery cards. Everything uses the existing design tokens (PixelButton, `pixel-card`, Fredoka/Hub display, sky/cream palette) so it feels native, not promotional.

## 1. Hero — "Presented by" badge
**File:** `src/components/HeroSection.tsx` (just below the existing CTA `motion.div` at line 615–630)

Compact pill, centered on mobile, left-aligned on desktop to match the CTAs:
- Small PizzaDAO logo (already imported as `pizzadaoLogo`) — ~20px
- Text: "Presented by **PizzaDAO**"
- Inline arrow link: "Explore the community →"
- Anchor: `https://pizzadao.org`, opens new tab, fires `trackButtonClick("hero_pizzadao_badge")`
- Styling: `pixel-card` look — cream/white bg (`hsla(0,0%,100%,0.85)`), thin border, subtle shadow, rounded-full, hover lifts `-translate-y-[1px]` with deeper shadow

## 2. "About PizzaDAO" section
**New file:** `src/components/AboutPizzaDaoSection.tsx`
**Mount:** `src/pages/Index.tsx`, inserted between `<PartnersSection />` and `<FullWidthEmphasis ...>`.

Two-column on `lg`+, single-column on mobile. Sky/cream background already provided by page; section just adds vertical rhythm (`py-20 sm:py-28 md:py-32`) and a max-width container matching `PartnersSection` (`max-w-5xl`).

**Left column — copy block**
- Eyebrow: `THE COMMUNITY BEHIND THE PARTY` (font-hub, tracking-wider, primary/60)
- Headline: `font-hub-display text-3xl sm:text-4xl md:text-[2.5rem]` — "PizzaDAO helps bring free pizza parties to the world."
- Body: `prose-editorial text-muted-foreground` — the provided paragraph
- Stats row: three small `StatBlock`-style items inline (500+ Cities · 100+ Countries · 6 Years Running) — uses the same compact stat treatment as `PartnersSection` impact stats
- Buttons (stacked sm, inline md):
  - `<PixelButton variant="primary">` → `https://pizzadao.org` — "Visit PizzaDAO.org"
  - `<PixelButton variant="outline">` → Discord URL — "Join the Discord"

**Right column — photo collage**
- Picks 3 photos from `getGalleryPreview()` (`src/lib/galleryData.ts`) deterministically
- Layered floating stack: one large photo + two smaller offset cards using `pixel-card` rounded-[18px] with slight rotation (`-rotate-2`, `rotate-3`) and `aspect-[4/5]` / `aspect-square`
- Each photo `loading="lazy"`, `object-cover`, with a small caption chip (city · flag)
- No framer-motion stagger beyond a single `whileInView` fade-up on the column to keep it calm

## 3. Mini link cards
Three horizontal cards directly below the section content, inside the same `<section>` wrapper.

- Desktop: `grid grid-cols-3 gap-4`
- Mobile: horizontal swipe — `flex overflow-x-auto snap-x snap-mandatory -mx-5 px-5 gap-3` with `snap-start` on each card

Each card is a `pixel-card` rounded-[14px], cream/white bg, with:
- Small emoji glyph (🍕 / 🌎 / 🛸) in a soft circle
- Title (font-hub-display sm)
- One-line description (font-hub text-xs/sm muted)
- Trailing `ArrowRight` icon on hover

| Card | Title | Copy | Link |
|---|---|---|---|
| 🍕 | Community | Meet pizza lovers around the world. | `https://pizzadao.org` |
| 🌎 | Projects | Explore PizzaDAO experiments and events. | `https://pizzadao.org` (projects page) |
| 🛸 | Pizza Mafia | Get your Pizza Mafia name. | `https://pizzadao.org` (mafia page) |

All external links: `target="_blank" rel="noopener noreferrer"` and fire `trackButtonClick` with a unique id (`pizzadao_card_community`, etc.) for analytics.

## Technical notes
- No new dependencies, no DB, no edge functions, no audio — purely presentational.
- Reuses: `PixelButton`, `pixel-card` class, `pizzadaoLogo` asset, `getGalleryPreview()`, existing `trackButtonClick` analytics.
- No new animations beyond the standard `motion.div` fade-up already used across the site; no parallax, no canvas.
- Discord URL and the Projects/Mafia deep links default to `https://pizzadao.org` if no canonical URL is provided — easy to swap later in one file.
- Mobile-first: copy stacks above collage; mini-cards become a snap-scroller; all targets ≥44px tall.
- SEO: adds a single `<h2>` inside the new section; no canonical/meta changes.

## Files touched
- `src/components/HeroSection.tsx` — add badge under existing CTA row
- `src/components/AboutPizzaDaoSection.tsx` — new
- `src/pages/Index.tsx` — import + mount between Partners and FullWidthEmphasis
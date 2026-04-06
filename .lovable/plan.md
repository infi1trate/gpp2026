

## Plan: Dedicated Partner Pages

### Overview
Create a dynamic partner page system with a shared layout component and individual content for each of the 9 partners. Each page will be accessible at `/partners/:slug` and linked from the Partners section on the homepage.

### Architecture

**1. Partner data file** (`src/data/partnerPages.ts`)
A single data file containing structured content for all 9 partners. Each entry includes:
- slug, name, url, logo import
- heroSubhead (short poetic line)
- whyThisPartner (1-2 paragraphs)
- partnerStory (narrative about the partner)
- whyItMatters (what the partnership unlocked for PizzaDAO)
- culturalAlignment (shared values)

Content will be written based on general public knowledge about each partner. No hallucinated claims.

**2. Partner page component** (`src/pages/PartnerPage.tsx`)
A single dynamic page that reads the slug from the URL and renders the matching partner data. Sections:
- Hero: "PizzaDAO x [Partner]" title + subhead + logo
- Why This Partner
- Partner Story
- Why It Matters to PizzaDAO
- Cultural Alignment
- CTA row: Visit [Partner] / Host a Party / Learn More
- Back link to homepage #partners

Style: Clean paragraphs, warm tones, soft rounded cards, consistent with existing site typography (font-hub, font-hub-display). Uses framer-motion for scroll animations matching StorySection/PartnersSection patterns.

**3. Route** (`src/App.tsx`)
Add: `<Route path="/partners/:slug" element={<PartnerPage />} />`

**4. Link from PartnersSection** (`src/components/PartnersSection.tsx`)
Change each partner card's `href` from the external URL to `/partners/[slug]` using React Router `Link`. The external URL will appear on the dedicated page instead.

### Partners to include
1. Base (base) 
2. Brave (brave)
3. Aavegotchi (aavegotchi)
4. Stand With Crypto (stand-with-crypto)
5. Ethereum (ethereum)
6. Chainlink (chainlink)
7. Polygon (polygon)
8. Optimism (optimism)
9. Coinbase (coinbase)

### Content approach
- Written from PizzaDAO's perspective
- Thoughtful, human, culturally aware tone
- No hype, no buzzwords, no em dashes
- Clean flowing paragraphs
- Based on publicly known facts about each partner

### Files changed
| File | Action |
|------|--------|
| `src/data/partnerPages.ts` | Create - all partner page content |
| `src/pages/PartnerPage.tsx` | Create - shared layout component |
| `src/App.tsx` | Edit - add `/partners/:slug` route |
| `src/components/PartnersSection.tsx` | Edit - link cards to internal pages |


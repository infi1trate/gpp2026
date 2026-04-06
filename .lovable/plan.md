

## Plan: Enlarge Partner Logos & Add Coinbase Logo

### Changes (single file: `src/components/PartnersSection.tsx`)

1. **Make logos bigger within their cards**
   - Change the `img` class from `h-16 sm:h-20 md:h-24 max-w-[90%]` to `h-20 sm:h-24 md:h-28 max-w-full` so logos fill more of each card.

2. **Add Coinbase logo**
   - The existing "Base" entry links to base.org (the L2 chain). We'll add a separate "Coinbase" partner entry.
   - Since there's no `coinbase-logo.png` in assets, we'll use the Coinbase brand logo from a public CDN or download one. Most practical: use an inline SVG or a publicly hosted logo URL as placeholder until a proper asset is added.
   - Add entry: `{ name: "Coinbase", logo: coinbaseLogo, url: "https://www.coinbase.com/" }`

### Technical Details

- **Logo sizing**: Update line 133's Tailwind classes to increase height at each breakpoint and remove the `max-w-[90%]` cap.
- **Coinbase logo**: We'll need to either source a PNG asset or use a reliable public URL. I'll download and save a Coinbase logo to `src/assets/partners/coinbase-logo.png`, then import it like the others.


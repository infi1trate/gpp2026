

## Replace 4 partner logos

Overwrite the existing logo PNGs in `src/assets/partners/` with the new uploads. Filenames stay identical, so all imports in `PartnerLogoStrip.tsx` and `partnerPages.ts` continue to work — no code changes needed.

### File replacements

| Upload | Destination |
|---|---|
| `user-uploads://swc.png` | `src/assets/partners/standwithcrypto-logo.png` |
| `user-uploads://otd.png` | `src/assets/partners/ownthedoge-logo.png` |
| `user-uploads://wpc.png` | `src/assets/partners/worldpizzachampions-logo.png` |
| `user-uploads://ethconf.png` | `src/assets/partners/ethconf-logo.png` |

### Untouched
- `brave-logo.png` — kept as-is per your note
- `PartnerLogoStrip.tsx`, `partnerPages.ts`, `PartnersSection.tsx` — no changes (paths are stable)
- All current logo styling (grayscale fade, hover transition, marquee sizing) continues to apply to the new files

### Verification
- Homepage marquee shows the 4 new logos alongside Brave
- Partner detail pages (`/partners/own-the-doge`, etc.) render the new hero logos
- No broken image references




## Audit: City Manifest vs GitHub Repo

### Summary of Issues Found

**73 cities with photos in the repo are completely missing from the manifest.** These need to be added with correct metadata (name, country, flag, region, lat/lng, photos).

**"Caribbean Region" (line 114)** — exists in both repo and manifest but is not a real city. User flagged this. Should be removed or mapped to a specific location.

**Barcelona** — currently maps correctly to `barcelona/2025/01.png, 02.png`. The user says it hasn't been corrected — need to verify what correction was expected (possibly the photos themselves changed in the repo).

### Cities to ADD (73 total, all have photos in repo)

**Africa (9):** mwanza (Tanzania), nairobi (Kenya), niamey (Niger), nsukka (Nigeria), osogbo (Nigeria), ouagadougou (Burkina Faso), owerri (Nigeria), port-harcourt (Nigeria), wa (Ghana), warri (Nigeria), windhoek (Namibia)

**Americas (25):** montreal (Canada), nashville (USA), new-orleans (USA), new-york-city (USA), oakland (USA), orlando (USA), ottawa (Canada), pachuca (Mexico), palm-beach (USA), philadelphia (USA), phoenix (USA), portland-me (USA), portland-oregon (USA), quito (Ecuador), richmond (USA), rio-claro (Brazil), rio-de-janeiro (Brazil), rocinha (Brazil), rosario (Argentina), salt-lake-city (USA), san-antonio (USA), san-diego (USA), san-francisco (USA), santa-barbara (USA), saskatoon (Canada), seattle (USA), tegucigalpa (Honduras), vancouver (Canada), washington-dc (USA), waterloo (Canada)

**Asia (12):** numazu (Japan), phnom-penh (Cambodia), pune (India), seoul (South Korea), shanghai (China), shenzhen (China), singapore (Singapore), siwan (India), taipei (Taiwan), tokyo (Japan), ulaanbaatar (Mongolia), vadodara (India)

**Europe (16):** munich (Germany), naples (Italy), neath (UK), olomouc (Czech Republic), oslo (Norway), palermo (Italy), paris (France), petrozavodsk (Russia), rome (Italy), saint-petersburg (Russia), sofia (Bulgaria), split (Croatia), tallinn (Estonia), tirana (Albania), warsaw (Poland), zagreb (Croatia), valencia-spain (Spain), yerevan (Armenia)

**Middle East (1):** tel-aviv (Israel)

**Oceania (0):** none missing

### Entries to FIX or REMOVE

1. **Remove `caribbean-region`** (line 114) — not a real city, no valid mapping
2. **Update existing cities that have `photos: []` but now have photos in the repo**: nairobi, tokyo, seoul, paris, rome, new-york-city (slug mismatch — repo uses `new-york-city`), etc.
3. **Fix `nairobi`** — exists in manifest at line 77... wait, checking — `nairobi` is NOT in the manifest at all but `lagos` is. Nairobi is missing entirely.
4. **Fix region type** — no "Caribbean" region exists in the type union. All Caribbean locations should be "Americas".

### Existing manifest entries with `photos: []` that now have repo photos
Cities already in manifest but with empty photos that should be populated from repo: nairobi (not in manifest), tokyo (not in manifest), seoul (not in manifest), paris (not in manifest), rome (not in manifest), new-york-city (not in manifest but "new-york" might be — checking... no, no new-york entry exists).

### Implementation Plan

1. **Remove** the `caribbean-region` entry entirely
2. **Add 73 new city entries** with correct metadata (slug, name, country, flag, region, lat, lng, photos) sourced from the repo
3. **Update `galleryData.ts`** — add captions/highlights for newly added major cities (Paris, Tokyo, Rome, NYC, Seoul, etc.)
4. **Verify** all photo file references match actual repo filenames exactly

### Technical details
- All changes in `src/data/cityManifest.ts` and `src/lib/galleryData.ts`
- Region type union stays: `"Americas" | "Europe" | "Asia" | "Africa" | "Oceania" | "Middle East"`
- Photo URLs follow pattern: `PHOTO_BASE/{folder}/2025/{filename}`
- Coordinates sourced from standard geocoding


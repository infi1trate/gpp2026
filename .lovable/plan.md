

## City Manifest Audit — Full Findings & Fix Plan

### Problems Found

**1. Slug ≠ Photo Folder Mismatches (6 entries)**

These entries have a slug that doesn't match the folder argument in `photos()`. While the photos load correctly (the folder name is explicit), the mapping is not 1:1 and creates confusion:

| Line | Slug | Photo Folder | City Name |
|------|------|-------------|-----------|
| 60 | `enugu-city` | `enugu` | Enugu City |
| 82 | `markudi` | `benue-state` | Markudi |
| 144 | `gualeguaychu-entre-rios` | `entre-rios` | Gualeguaychú Entre Ríos |
| 243 | `hue-city` | `hue` | Hue City |
| 304 | `goteborg` | `gothenburg` | Göteborg |
| 309 | `las-palmas-de-gran-canaria` | `gran-canaria` | Las Palmas de Gran Canaria |

**Fix:** Update each slug to match its photo folder exactly (`enugu`, `benue-state`, `entre-rios`, `hue`, `gothenburg`, `gran-canaria`). This ensures 1:1 mapping.

**2. Legacy "Caribbean Region" Entry (line 114)**

`slug: "caribbean-region"`, `name: "Caribbean Region"`, `country: "Caribbean"` — this is not a real city. It uses a generic regional label as a city entry.

**Fix:** Either remove this entry entirely or rename it to a specific Caribbean city if the photos can be attributed to one (e.g., the actual event location).

**3. Misplaced Comment Sections (cosmetic but confusing)**

- Line 90: `aizawl` (India, region: "Asia") is listed under the `// ── Americas ──` comment
- Line 141: `gangtok` (India, region: "Asia") is also under the `// ── Americas ──` comment  
- Line 343: `jakarta` (Indonesia, region: "Asia") is listed under the `// ── Oceania ──` comment

**Fix:** Move these entries to the `// ── Asia ──` section so the file organization matches the region field.

**4. Debatable Region Classifications**

- `karachi` (Pakistan) — classified as "Middle East" (line 336). Pakistan is geographically in South Asia, not Middle East.
- `cairo` (Egypt) — classified as "Africa" (line 50), while `alexandria` (also Egypt) is "Middle East" (line 326). Same country, different regions.

**Fix:** Standardize — either both Egyptian cities in "Africa" or both in "Middle East". Move Karachi to "Asia" to match Islamabad and Lahore which are already in Asia.

**5. Barcelona Investigation**

Barcelona's manifest entry (line 286) correctly maps `slug: "barcelona"` to `photos("barcelona", ["01.png", "02.png"])`, and the GitHub repo confirms `barcelona/2025/01.png` and `02.png` exist. The mapping is correct. If there's a display issue, it may be that the actual photo content in those files doesn't depict Barcelona — that would require visual verification of the source images.

### Files Modified

- `src/data/cityManifest.ts` — All fixes above
- `src/lib/galleryData.ts` — Update any caption/highlight keys that reference changed slugs (e.g., if any use the old slug names)

### Summary of Changes

1. Align 6 slugs to match their photo folder names
2. Remove or rename the "Caribbean Region" legacy entry
3. Move 3 misplaced entries to correct comment sections
4. Fix Egypt region inconsistency (both cities same region)
5. Move Karachi from "Middle East" to "Asia"


## Goal
Stop crawlers and legacy clients from receiving the default Lovable favicon when they request `/favicon.ico` directly.

## Root cause
- `index.html` only references `/favicon.svg`.
- `public/` has no `favicon.ico`.
- The Lovable hosting layer serves a default `favicon.ico` for any missing request, so direct `/favicon.ico` hits return the Lovable mark instead of PizzaDAO. Google caches whichever it last crawled, which is why the SERP icon flips between the two.

## Fix
1. Generate a multi-resolution `favicon.ico` (16, 32, 48 px) from the existing PizzaDAO `public/favicon.svg`, and a 180×180 `apple-touch-icon.png` for iOS.
2. Add to `public/`:
   - `public/favicon.ico`
   - `public/favicon-32.png`
   - `public/favicon-16.png`
   - `public/apple-touch-icon.png`
3. Update `index.html` `<head>` to declare them explicitly so every client picks the PizzaDAO mark, and `.ico` is preferred for legacy/crawler requests:
   ```html
   <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
   <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
   <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
   <link rel="alternate icon" href="/favicon.ico" />
   <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
   ```
4. Verify after deploy:
   - `curl -I https://globalpizza.party/favicon.ico` returns the new file (different `etag` than today's `9f504444…`).
   - Re-request the favicon in Google Search Console so the SERP cache refreshes.

## Notes
- No app/UI code changes; purely static assets + `index.html` `<head>`.
- Google's cached SERP favicons can take days to update even after the file is correct — that's expected and not a regression.

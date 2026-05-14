## Diagnosis

There is no missing library — `CircleFlag` is wired up everywhere. The flags are invisible because the CDN URL I pinned in the last pass returns **404** for every country:

- `https://cdn.jsdelivr.net/gh/HatScripts/circle-flags@0.0.2/flags/ng.svg` → 404 (the `0.0.2` tag does not exist on the GitHub repo)
- `https://cdn.jsdelivr.net/gh/HatScripts/circle-flags/flags/ng.svg` → 200 ✓
- `https://cdn.jsdelivr.net/npm/circle-flags@latest/flags/ng.svg` → 200 ✓

When the `<img>` 404s, `CircleFlag` swaps to its neutral muted-disk fallback — which is what you're seeing (or, on dark backgrounds, basically nothing).

## Fix

Switch the CDN base in `src/components/ui/CircleFlag.tsx` to a URL that actually resolves and is still cache-friendly. Recommended:

```
https://cdn.jsdelivr.net/npm/circle-flags@<pinned-version>/flags
```

Using the **npm package** is better than the GH repo because:
- npm packages are immutable per version → jsDelivr can cache them forever
- We get a real semver pin (e.g. `circle-flags@0.5.1`) instead of relying on a git tag that may not exist
- Same SVG assets, same circular crop

No other changes needed. Lazy loading, fallback disk, accessibility labels, and intrinsic sizing all stay as they are.

## Optional follow-up (only if you want zero CDN dependency)

Install the package locally so flags ship with the bundle and work offline:

```
bun add circle-flags
```

Then resolve `import.meta.glob('circle-flags/flags/*.svg', { as: 'url', eager: true })` and look up by ISO code. Heavier (~3MB of SVGs), but no third-party CDN and no network round-trip per flag. Happy to do this instead if you'd prefer it — let me know.

## Files touched

- `src/components/ui/CircleFlag.tsx` — change the `CDN_BASE` constant only.

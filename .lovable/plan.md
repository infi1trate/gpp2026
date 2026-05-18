## Replace favicon with new pizza-planet mark

Use the uploaded red pizza-planet icon as the site favicon across all sizes.

### Steps

1. Copy `user-uploads://favicon.png` into `public/` at multiple sizes:
   - `public/favicon.png` (source, 512×512)
   - `public/favicon-32.png` (resized to 32×32)
   - `public/favicon-16.png` (resized to 16×16)
   - `public/apple-touch-icon.png` (resized to 180×180)
2. Delete the existing `public/favicon.svg` and `public/favicon.ico` so browsers don't fall back to the old Lovable mark.
3. Update `index.html` favicon `<link>` tags to reference only the new PNGs (remove SVG and ICO references).
4. Update the JSON-LD `logo` field in `index.html` from `/favicon.svg` to `/favicon.png`.

### Notes

- Google's cached favicon can take days/weeks to refresh even after this ships — that delay is on Google's side.
- Resizing will be done with ImageMagick via `nix run nixpkgs#imagemagick`.

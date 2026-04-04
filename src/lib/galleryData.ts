import { cityManifest } from "@/data/cityManifest";

export interface GalleryPhoto {
  src: string;
  city: string;
  country: string;
  flag: string;
  region: string;
  slug: string;
}

/** Flatten all city photos into a single shuffled global feed */
function buildGalleryFeed(): GalleryPhoto[] {
  const all: GalleryPhoto[] = [];
  for (const city of cityManifest) {
    for (const photo of city.photos) {
      all.push({
        src: photo.src,
        city: city.name,
        country: city.country,
        flag: city.flag,
        region: city.region,
        slug: city.slug,
      });
    }
  }
  // Deterministic shuffle based on src hash for consistent ordering
  return all.sort(() => 0.5 - seededRandom(all.length));
}

let seed = 42;
function seededRandom(_n: number) {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

// Shuffle once at module level
const _feed = buildGalleryFeed();

export function getGalleryFeed(): GalleryPhoto[] {
  return _feed;
}

export function getGalleryPreview(count = 16): GalleryPhoto[] {
  return _feed.slice(0, count);
}

export function getRegions(): string[] {
  return [...new Set(cityManifest.map((c) => c.region))].sort();
}

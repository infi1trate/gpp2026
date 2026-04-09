import { cityManifest } from "@/data/cityManifest";

export interface GalleryPhoto {
  src: string;
  city: string;
  country: string;
  flag: string;
  region: string;
  slug: string;
  caption?: string;
  /** Editorial highlight label — only 1-2 per region */
  highlight?: string;
}

/** Lightweight editorial captions — only some photos get them */
const CITY_CAPTIONS: Record<string, string[]> = {
  "lagos": ["First party in Lagos"],
  "nairobi": ["Under open skies"],
  "cairo": ["Breaking bread by the Nile"],
  "tokyo": ["Late night slices"],
  "mumbai": ["Dough and monsoon air"],
  "lisbon": ["Rooftop gathering"],
  "paris": ["Left Bank, right crust"],
  "berlin": ["Kreuzberg vibes"],
  "new-york": ["Brooklyn on a rooftop"],
  "buenos-aires": ["Tango and margherita"],
  "mexico-city": ["Under the jacarandas"],
  "london": ["Soho after dark"],
  "bangkok": ["Streetside pies"],
  "istanbul": ["Where two continents eat"],
  "cape-town": ["Table Mountain views"],
  "sao-paulo": ["Vila Madalena nights"],
  "accra": ["Golden coast gathering"],
  "seoul": ["Gangnam after hours"],
  "barcelona": ["Gothic quarter feast"],
  "dubai": ["Desert heat, hot ovens"],
  "abeokuta": ["Community under the rock"],
  "abidjan": ["Plateau party"],
  "bogota": ["Andean altitude bites"],
  "lima": ["Miraflores vibes"],
  "rome": ["Eternal city, eternal pizza"],
  "amsterdam": ["Canal-side slices"],
  "toronto": ["Queen West gathering"],
  "sydney": ["Harbour city party"],
  "melbourne": ["Laneways and dough"],
};

/** Highlight labels — keyed by slug, only first photo of that city gets it */
const CITY_HIGHLIGHTS: Record<string, string> = {
  "lagos": "Big turnout",
  "nairobi": "Featured",
  "tokyo": "Just dropped",
  "lisbon": "Featured",
  "new-york": "Big turnout",
  "buenos-aires": "Just dropped",
  "istanbul": "Featured",
  "cape-town": "Just dropped",
  "seoul": "Featured",
  "rome": "Featured",
  "sydney": "Big turnout",
  "dubai": "Just dropped",
  "accra": "Featured",
  "mexico-city": "Big turnout",
  "mumbai": "Featured",
  "berlin": "Just dropped",
};
/** Flatten all city photos into a single shuffled global feed */
function buildGalleryFeed(): GalleryPhoto[] {
  const all: GalleryPhoto[] = [];
  for (const city of cityManifest) {
    const captions = CITY_CAPTIONS[city.slug];
    for (let i = 0; i < city.photos.length; i++) {
      const photo = city.photos[i];
      all.push({
        src: photo.src,
        city: city.name,
        country: city.country,
        flag: city.flag,
        region: city.region,
        slug: city.slug,
        caption: captions?.[i % captions.length],
        highlight: i === 0 ? CITY_HIGHLIGHTS[city.slug] : undefined,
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

/** Ordered region chapters for the editorial gallery */
const REGION_ORDER = ["Africa", "Europe", "Americas", "Asia", "Middle East", "Oceania"];

const REGION_SUBTITLES: Record<string, string> = {
  "Africa": "From Lagos to Nairobi, communities gathered under open skies.",
  "Europe": "Town squares, rooftops, and centuries-old pizzerias across the continent.",
  "Americas": "Coast to coast — from Brooklyn to Buenos Aires.",
  "Asia": "From Tokyo to Mumbai, a shared language of dough and fire.",
  "Middle East": "Breaking bread where civilizations began.",
  "Oceania": "Island gatherings and southern hemisphere celebrations.",
};

export interface RegionChapter {
  region: string;
  subtitle: string;
  photos: GalleryPhoto[];
  /** The "featured" photo for this chapter — first photo, used as hero */
  featured: GalleryPhoto;
  cityCount: number;
}

export function getRegionChapters(): RegionChapter[] {
  const grouped = new Map<string, GalleryPhoto[]>();
  for (const photo of _feed) {
    const list = grouped.get(photo.region) || [];
    list.push(photo);
    grouped.set(photo.region, list);
  }

  return REGION_ORDER
    .filter((r) => grouped.has(r) && grouped.get(r)!.length > 0)
    .map((region) => {
      const photos = grouped.get(region)!;
      return {
        region,
        subtitle: REGION_SUBTITLES[region] || "",
        photos,
        featured: photos[0],
        cityCount: new Set(photos.map((p) => p.city)).size,
      };
    });
}

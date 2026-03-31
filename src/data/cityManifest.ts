// ─── City Manifest ───
// Central data layer powering globe markers, city modals, and photo galleries.
// Each city has a slug (kebab-case), display info, coordinates, and photo references.
// Photos follow the pattern: https://raw.githubusercontent.com/PizzaDAO/rsv-pizza/master/frontend/public/photos/{slug}/{filename}
// If a city has no photos, the UI degrades gracefully to a placeholder.

export interface CityPhoto {
  src: string;
  alt?: string;
  year?: number;
}

export interface CityEntry {
  slug: string;
  name: string;
  country: string;
  flag: string;
  region: "Americas" | "Europe" | "Asia" | "Africa" | "Oceania" | "Middle East";
  lat: number;
  lng: number;
  photos: CityPhoto[];
  year?: number; // first year this city participated
  underboss?: string;
}

// Helper to build photo URLs from a slug and filenames
function photos(slug: string, filenames: string[], year?: number): CityPhoto[] {
  return filenames.map((f) => ({
    src: `/photos/${slug}/${f}`,
    alt: `Pizza party in ${slug}`,
    year,
  }));
}

// ─── Full City Manifest ───
// Comprehensive list covering all known GPP cities.
// To add a city: append an entry with slug, coordinates, and optional photos.
export const cityManifest: CityEntry[] = [
  // ── Africa ──
  { slug: "abeokuta", name: "Abeokuta", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.16, lng: 3.35, photos: photos("abeokuta", []), year: 2024 },
  { slug: "accra", name: "Accra", country: "Ghana", flag: "🇬🇭", region: "Africa", lat: 5.56, lng: -0.19, photos: photos("accra", []), year: 2023 },
  { slug: "addis-ababa", name: "Addis Ababa", country: "Ethiopia", flag: "🇪🇹", region: "Africa", lat: 9.02, lng: 38.75, photos: photos("addis-ababa", []), year: 2024 },
  { slug: "cairo", name: "Cairo", country: "Egypt", flag: "🇪🇬", region: "Africa", lat: 30.04, lng: 31.24, photos: photos("cairo", []), year: 2023 },
  { slug: "cape-town", name: "Cape Town", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -33.92, lng: 18.42, photos: photos("cape-town", []), year: 2022 },
  { slug: "johannesburg", name: "Johannesburg", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -26.2, lng: 28.05, photos: photos("johannesburg", []), year: 2023 },
  { slug: "lagos", name: "Lagos", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.52, lng: 3.38, photos: photos("lagos", []), year: 2022 },
  { slug: "nairobi", name: "Nairobi", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -1.29, lng: 36.82, photos: photos("nairobi", []), year: 2022 },

  // ── Americas ──
  { slug: "atlanta", name: "Atlanta", country: "USA", flag: "🇺🇸", region: "Americas", lat: 33.75, lng: -84.39, photos: photos("atlanta", []), year: 2022 },
  { slug: "austin", name: "Austin", country: "USA", flag: "🇺🇸", region: "Americas", lat: 30.27, lng: -97.74, photos: photos("austin", []), year: 2022 },
  { slug: "baltimore", name: "Baltimore", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.29, lng: -76.61, photos: photos("baltimore", []), year: 2024 },
  { slug: "bogota", name: "Bogotá", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 4.71, lng: -74.07, photos: photos("bogota", []), year: 2023 },
  { slug: "boston", name: "Boston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.36, lng: -71.06, photos: photos("boston", []), year: 2022 },
  { slug: "buenos-aires", name: "Buenos Aires", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -34.6, lng: -58.38, photos: photos("buenos-aires", []), year: 2022 },
  { slug: "chicago", name: "Chicago", country: "USA", flag: "🇺🇸", region: "Americas", lat: 41.88, lng: -87.63, photos: photos("chicago", []), year: 2022 },
  { slug: "dallas", name: "Dallas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 32.78, lng: -96.8, photos: photos("dallas", []), year: 2023 },
  { slug: "denver", name: "Denver", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.74, lng: -104.99, photos: photos("denver", []), year: 2022 },
  { slug: "detroit", name: "Detroit", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.33, lng: -83.05, photos: photos("detroit", []), year: 2024 },
  { slug: "houston", name: "Houston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 29.76, lng: -95.37, photos: photos("houston", []), year: 2023 },
  { slug: "las-vegas", name: "Las Vegas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 36.17, lng: -115.14, photos: photos("las-vegas", []), year: 2023 },
  { slug: "lima", name: "Lima", country: "Peru", flag: "🇵🇪", region: "Americas", lat: -12.05, lng: -77.04, photos: photos("lima", []), year: 2023 },
  { slug: "los-angeles", name: "Los Angeles", country: "USA", flag: "🇺🇸", region: "Americas", lat: 34.05, lng: -118.24, photos: photos("los-angeles", []), year: 2022 },
  { slug: "mexico-city", name: "Mexico City", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 19.43, lng: -99.13, photos: photos("mexico-city", []), year: 2022 },
  { slug: "miami", name: "Miami", country: "USA", flag: "🇺🇸", region: "Americas", lat: 25.76, lng: -80.19, photos: photos("miami", []), year: 2022 },
  { slug: "montreal", name: "Montreal", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 45.5, lng: -73.57, photos: photos("montreal", []), year: 2023 },
  { slug: "nashville", name: "Nashville", country: "USA", flag: "🇺🇸", region: "Americas", lat: 36.16, lng: -86.78, photos: photos("nashville", []), year: 2024 },
  { slug: "new-york-city", name: "New York City", country: "USA", flag: "🇺🇸", region: "Americas", lat: 40.71, lng: -74.01, photos: photos("new-york-city", []), year: 2021 },
  { slug: "philadelphia", name: "Philadelphia", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.95, lng: -75.17, photos: photos("philadelphia", []), year: 2023 },
  { slug: "portland", name: "Portland", country: "USA", flag: "🇺🇸", region: "Americas", lat: 45.52, lng: -122.68, photos: photos("portland", []), year: 2023 },
  { slug: "rio-de-janeiro", name: "Rio de Janeiro", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.91, lng: -43.17, photos: photos("rio-de-janeiro", []), year: 2023 },
  { slug: "san-francisco", name: "San Francisco", country: "USA", flag: "🇺🇸", region: "Americas", lat: 37.77, lng: -122.42, photos: photos("san-francisco", []), year: 2022 },
  { slug: "santiago", name: "Santiago", country: "Chile", flag: "🇨🇱", region: "Americas", lat: -33.45, lng: -70.67, photos: photos("santiago", []), year: 2023 },
  { slug: "sao-paulo", name: "São Paulo", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -23.55, lng: -46.63, photos: photos("sao-paulo", []), year: 2022 },
  { slug: "seattle", name: "Seattle", country: "USA", flag: "🇺🇸", region: "Americas", lat: 47.61, lng: -122.33, photos: photos("seattle", []), year: 2023 },
  { slug: "toronto", name: "Toronto", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 43.65, lng: -79.38, photos: photos("toronto", []), year: 2022 },
  { slug: "vancouver", name: "Vancouver", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 49.28, lng: -123.12, photos: photos("vancouver", []), year: 2023 },

  // ── Asia ──
  { slug: "ahmedabad", name: "Ahmedabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.02, lng: 72.57, photos: photos("ahmedabad", []), year: 2024 },
  { slug: "bali", name: "Bali", country: "Indonesia", flag: "🇮🇩", region: "Asia", lat: -8.34, lng: 115.09, photos: photos("bali", []), year: 2023 },
  { slug: "bangalore", name: "Bangalore", country: "India", flag: "🇮🇳", region: "Asia", lat: 12.97, lng: 77.59, photos: photos("bangalore", []), year: 2023 },
  { slug: "bangkok", name: "Bangkok", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 13.76, lng: 100.5, photos: photos("bangkok", []), year: 2022 },
  { slug: "hong-kong", name: "Hong Kong", country: "China", flag: "🇭🇰", region: "Asia", lat: 22.32, lng: 114.17, photos: photos("hong-kong", []), year: 2023 },
  { slug: "jakarta", name: "Jakarta", country: "Indonesia", flag: "🇮🇩", region: "Asia", lat: -6.21, lng: 106.85, photos: photos("jakarta", []), year: 2024 },
  { slug: "karachi", name: "Karachi", country: "Pakistan", flag: "🇵🇰", region: "Asia", lat: 24.86, lng: 67.01, photos: photos("karachi", []), year: 2024 },
  { slug: "manila", name: "Manila", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 14.6, lng: 120.98, photos: photos("manila", []), year: 2024 },
  { slug: "mumbai", name: "Mumbai", country: "India", flag: "🇮🇳", region: "Asia", lat: 19.08, lng: 72.88, photos: photos("mumbai", []), year: 2022 },
  { slug: "seoul", name: "Seoul", country: "South Korea", flag: "🇰🇷", region: "Asia", lat: 37.57, lng: 126.98, photos: photos("seoul", []), year: 2023 },
  { slug: "singapore", name: "Singapore", country: "Singapore", flag: "🇸🇬", region: "Asia", lat: 1.35, lng: 103.82, photos: photos("singapore", []), year: 2022 },
  { slug: "taipei", name: "Taipei", country: "Taiwan", flag: "🇹🇼", region: "Asia", lat: 25.03, lng: 121.57, photos: photos("taipei", []), year: 2024 },
  { slug: "tokyo", name: "Tokyo", country: "Japan", flag: "🇯🇵", region: "Asia", lat: 35.68, lng: 139.69, photos: photos("tokyo", []), year: 2022 },

  // ── Middle East ──
  { slug: "dubai", name: "Dubai", country: "UAE", flag: "🇦🇪", region: "Middle East", lat: 25.2, lng: 55.27, photos: photos("dubai", []), year: 2023 },
  { slug: "tel-aviv", name: "Tel Aviv", country: "Israel", flag: "🇮🇱", region: "Middle East", lat: 32.09, lng: 34.78, photos: photos("tel-aviv", []), year: 2023 },

  // ── Europe ──
  { slug: "amsterdam", name: "Amsterdam", country: "Netherlands", flag: "🇳🇱", region: "Europe", lat: 52.37, lng: 4.9, photos: photos("amsterdam", []), year: 2022 },
  { slug: "athens", name: "Athens", country: "Greece", flag: "🇬🇷", region: "Europe", lat: 37.98, lng: 23.73, photos: photos("athens", []), year: 2023 },
  { slug: "barcelona", name: "Barcelona", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 41.39, lng: 2.17, photos: photos("barcelona", []), year: 2022 },
  { slug: "berlin", name: "Berlin", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 52.52, lng: 13.41, photos: photos("berlin", []), year: 2022 },
  { slug: "brussels", name: "Brussels", country: "Belgium", flag: "🇧🇪", region: "Europe", lat: 50.85, lng: 4.35, photos: photos("brussels", []), year: 2023 },
  { slug: "budapest", name: "Budapest", country: "Hungary", flag: "🇭🇺", region: "Europe", lat: 47.5, lng: 19.04, photos: photos("budapest", []), year: 2023 },
  { slug: "copenhagen", name: "Copenhagen", country: "Denmark", flag: "🇩🇰", region: "Europe", lat: 55.68, lng: 12.57, photos: photos("copenhagen", []), year: 2024 },
  { slug: "dublin", name: "Dublin", country: "Ireland", flag: "🇮🇪", region: "Europe", lat: 53.35, lng: -6.26, photos: photos("dublin", []), year: 2023 },
  { slug: "istanbul", name: "Istanbul", country: "Turkey", flag: "🇹🇷", region: "Europe", lat: 41.01, lng: 28.98, photos: photos("istanbul", []), year: 2023 },
  { slug: "lisbon", name: "Lisbon", country: "Portugal", flag: "🇵🇹", region: "Europe", lat: 38.72, lng: -9.14, photos: photos("lisbon", []), year: 2023 },
  { slug: "london", name: "London", country: "UK", flag: "🇬🇧", region: "Europe", lat: 51.51, lng: -0.13, photos: photos("london", []), year: 2022 },
  { slug: "madrid", name: "Madrid", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 40.42, lng: -3.7, photos: photos("madrid", []), year: 2023 },
  { slug: "milan", name: "Milan", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 45.46, lng: 9.19, photos: photos("milan", []), year: 2024 },
  { slug: "munich", name: "Munich", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 48.14, lng: 11.58, photos: photos("munich", []), year: 2024 },
  { slug: "oslo", name: "Oslo", country: "Norway", flag: "🇳🇴", region: "Europe", lat: 59.91, lng: 10.75, photos: photos("oslo", []), year: 2024 },
  { slug: "paris", name: "Paris", country: "France", flag: "🇫🇷", region: "Europe", lat: 48.86, lng: 2.35, photos: photos("paris", []), year: 2022 },
  { slug: "prague", name: "Prague", country: "Czech Republic", flag: "🇨🇿", region: "Europe", lat: 50.08, lng: 14.44, photos: photos("prague", []), year: 2023 },
  { slug: "stockholm", name: "Stockholm", country: "Sweden", flag: "🇸🇪", region: "Europe", lat: 59.33, lng: 18.07, photos: photos("stockholm", []), year: 2024 },
  { slug: "vienna", name: "Vienna", country: "Austria", flag: "🇦🇹", region: "Europe", lat: 48.21, lng: 16.37, photos: photos("vienna", []), year: 2023 },
  { slug: "warsaw", name: "Warsaw", country: "Poland", flag: "🇵🇱", region: "Europe", lat: 52.23, lng: 21.01, photos: photos("warsaw", []), year: 2024 },
  { slug: "zurich", name: "Zurich", country: "Switzerland", flag: "🇨🇭", region: "Europe", lat: 47.38, lng: 8.54, photos: photos("zurich", []), year: 2024 },

  // ── Oceania ──
  { slug: "melbourne", name: "Melbourne", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -37.81, lng: 144.96, photos: photos("melbourne", []), year: 2023 },
  { slug: "sydney", name: "Sydney", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -33.87, lng: 151.21, photos: photos("sydney", []), year: 2023 },
];

// ─── Lookup Helpers ───

const manifestBySlug = new Map(cityManifest.map((c) => [c.slug, c]));
const manifestByName = new Map(cityManifest.map((c) => [c.name.toLowerCase(), c]));

/** Find city by slug (e.g. "buenos-aires") */
export function getCityBySlug(slug: string): CityEntry | undefined {
  return manifestBySlug.get(slug);
}

/** Find city by display name (case-insensitive) */
export function getCityByName(name: string): CityEntry | undefined {
  return manifestByName.get(name.toLowerCase());
}

/** Get all cities in a region */
export function getCitiesByRegion(region: CityEntry["region"]): CityEntry[] {
  return cityManifest.filter((c) => c.region === region);
}

/** Get all unique regions */
export function getRegions(): CityEntry["region"][] {
  return [...new Set(cityManifest.map((c) => c.region))];
}

/** Check if a city has photos available */
export function hasPhotos(city: CityEntry): boolean {
  return city.photos.length > 0;
}

/** Total city count */
export const totalCityCount = cityManifest.length;

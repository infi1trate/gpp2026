// ─── City Manifest ───
// Central data layer powered by PizzaDAO GitHub photo archive.
// Source of truth: https://github.com/PizzaDAO/dow-pizza-party/tree/main/public/photos
// Each city maps to a folder slug in the photo archive.
// Photos are served from GitHub raw content.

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
  year?: number;
  underboss?: string;
}

// Base URL for photos from PizzaDAO GitHub
const PHOTO_BASE = "https://raw.githubusercontent.com/PizzaDAO/dow-pizza-party/main/public/photos";

// Helper to build photo URLs from a slug and filenames
function photos(slug: string, filenames: string[], year = 2025): CityPhoto[] {
  return filenames.map((f) => ({
    src: `${PHOTO_BASE}/${slug}/2025/${f}`,
    alt: `Pizza party in ${slug.replace(/-/g, " ")}`,
    year,
  }));
}

// ─── Full City Manifest ───
// Built from the actual PizzaDAO GitHub photo archive folder structure.
// Every entry corresponds to a real folder in public/photos/{slug}/2025/
export const cityManifest: CityEntry[] = [
  // ── Africa ──
  { slug: "akure", name: "Akure", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.25, lng: 5.20, photos: photos("akure", ["01.jpeg"]) },
  { slug: "arusha", name: "Arusha", country: "Tanzania", flag: "🇹🇿", region: "Africa", lat: -3.37, lng: 36.68, photos: photos("arusha", ["01.jpg"]) },
  { slug: "benin-city", name: "Benin City", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.34, lng: 5.63, photos: photos("benin-city", ["01.jpg", "02.jpg"]) },
  { slug: "benue-state", name: "Benue State", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.34, lng: 8.77, photos: photos("benue-state", ["01.jpg"]) },
  { slug: "bulawayo", name: "Bulawayo", country: "Zimbabwe", flag: "🇿🇼", region: "Africa", lat: -20.15, lng: 28.58, photos: photos("bulawayo", ["01.jpg", "02.jpg"]) },
  { slug: "cairo", name: "Cairo", country: "Egypt", flag: "🇪🇬", region: "Africa", lat: 30.04, lng: 31.24, photos: photos("cairo", ["01.jpg"]) },
  { slug: "calabar", name: "Calabar", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 4.95, lng: 8.32, photos: photos("calabar", ["01.jpg", "02.jpg"]) },
  { slug: "casablanca", name: "Casablanca", country: "Morocco", flag: "🇲🇦", region: "Africa", lat: 33.57, lng: -7.59, photos: photos("casablanca", ["01.jpg"]) },
  { slug: "entebbe", name: "Entebbe", country: "Uganda", flag: "🇺🇬", region: "Africa", lat: 0.06, lng: 32.44, photos: photos("entebbe", ["01.jpg", "02.jpg"]) },
  { slug: "enugu", name: "Enugu", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.44, lng: 7.50, photos: photos("enugu", ["01.jpg", "02.jpg"]) },
  { slug: "gaborone", name: "Gaborone", country: "Botswana", flag: "🇧🇼", region: "Africa", lat: -24.65, lng: 25.91, photos: photos("gaborone", ["01.jpg", "02.jpg"]) },
  { slug: "ijoko", name: "Ijoko", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.67, lng: 3.24, photos: photos("ijoko", ["01.jpg", "02.jpg"]) },
  { slug: "tatu-city", name: "Tatu City", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -1.08, lng: 36.96, photos: photos("tatu-city", ["01.jpg"]) },
  { slug: "yenagoa", name: "Yenagoa", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 4.92, lng: 6.26, photos: photos("yenagoa", ["01.jpg", "02.jpg", "03.jpg"]) },

  // ── Americas ──
  { slug: "atlanta", name: "Atlanta", country: "USA", flag: "🇺🇸", region: "Americas", lat: 33.75, lng: -84.39, photos: photos("atlanta", ["01.jpeg"]) },
  { slug: "atlantic-city", name: "Atlantic City", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.36, lng: -74.42, photos: photos("atlantic-city", ["01.jpg", "02.jpg"]) },
  { slug: "boston", name: "Boston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.36, lng: -71.06, photos: photos("boston", ["01.jpeg"]) },
  { slug: "buenos-aires", name: "Buenos Aires", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -34.60, lng: -58.38, photos: photos("buenos-aires", ["01.jpeg", "02.jpeg"]) },
  { slug: "buffalo", name: "Buffalo", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.89, lng: -78.88, photos: photos("buffalo", ["01.jpg", "02.jpg"]) },
  { slug: "buzios", name: "Búzios", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.75, lng: -41.88, photos: photos("buzios", ["01.jpeg"]) },
  { slug: "calgary", name: "Calgary", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 51.05, lng: -114.07, photos: photos("calgary", ["01.jpg"]) },
  { slug: "cali", name: "Cali", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 3.45, lng: -76.53, photos: photos("cali", ["01.jpeg", "02.jpeg"]) },
  { slug: "campinas", name: "Campinas", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.91, lng: -47.06, photos: photos("campinas", ["01.jpg", "02.jpg"]) },
  { slug: "caracas", name: "Caracas", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.48, lng: -66.90, photos: photos("caracas", ["01.jpeg", "02.jpeg"]) },
  { slug: "cayman-islands", name: "Cayman Islands", country: "Cayman Islands", flag: "🇰🇾", region: "Americas", lat: 19.31, lng: -81.25, photos: photos("cayman-islands", ["01.jpg", "02.png"]) },
  { slug: "cleveland", name: "Cleveland", country: "USA", flag: "🇺🇸", region: "Americas", lat: 41.50, lng: -81.69, photos: photos("cleveland", ["01.jpg", "02.jpg"]) },
  { slug: "cochabamba", name: "Cochabamba", country: "Bolivia", flag: "🇧🇴", region: "Americas", lat: -17.39, lng: -66.16, photos: photos("cochabamba", ["01.jpeg", "02.jpeg", "03.jpg"]) },
  { slug: "coyhaique", name: "Coyhaique", country: "Chile", flag: "🇨🇱", region: "Americas", lat: -45.57, lng: -72.07, photos: photos("coyhaique", ["01.jpeg"]) },
  { slug: "cuenca", name: "Cuenca", country: "Ecuador", flag: "🇪🇨", region: "Americas", lat: -2.90, lng: -79.00, photos: photos("cuenca", ["01.jpeg"]) },
  { slug: "culiacan", name: "Culiacán", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 24.80, lng: -107.39, photos: photos("culiacan", ["01.jpg", "02.jpeg"]) },
  { slug: "curitiba", name: "Curitiba", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -25.43, lng: -49.27, photos: photos("curitiba", ["01.jpg", "02.jpg"]) },
  { slug: "dallas", name: "Dallas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 32.78, lng: -96.80, photos: photos("dallas", ["01.jpg"]) },
  { slug: "denver", name: "Denver", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.74, lng: -104.99, photos: photos("denver", ["01.jpg"]) },
  { slug: "durham", name: "Durham", country: "USA", flag: "🇺🇸", region: "Americas", lat: 35.99, lng: -78.90, photos: photos("durham", ["01.jpg"]) },
  { slug: "edmonton", name: "Edmonton", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 53.55, lng: -113.49, photos: photos("edmonton", ["01.jpeg"]) },
  { slug: "el-hatillo", name: "El Hatillo", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.43, lng: -66.83, photos: photos("el-hatillo", ["01.png", "02.png"]) },
  { slug: "el-salvador", name: "El Salvador", country: "El Salvador", flag: "🇸🇻", region: "Americas", lat: 13.69, lng: -89.22, photos: photos("el-salvador", ["01.jpg", "02.jpg"]) },
  { slug: "entre-rios", name: "Entre Ríos", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -31.73, lng: -60.52, photos: photos("entre-rios", ["01.jpg"]) },
  { slug: "florianopolis", name: "Florianópolis", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -27.60, lng: -48.55, photos: photos("florianopolis", ["01.jpg"]) },
  { slug: "fort-lauderdale", name: "Fort Lauderdale", country: "USA", flag: "🇺🇸", region: "Americas", lat: 26.12, lng: -80.14, photos: photos("fort-lauderdale", ["01.jpg", "02.jpg"]) },
  { slug: "fortaleza", name: "Fortaleza", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -3.72, lng: -38.53, photos: photos("fortaleza", ["01.jpg", "02.jpg"]) },
  { slug: "guadalajara", name: "Guadalajara", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 20.67, lng: -103.35, photos: photos("guadalajara", ["01.jpg", "02.jpg"]) },
  { slug: "guatemala-city", name: "Guatemala City", country: "Guatemala", flag: "🇬🇹", region: "Americas", lat: 14.63, lng: -90.51, photos: photos("guatemala-city", ["01.jpg", "02.jpg"]) },
  { slug: "guayaquil", name: "Guayaquil", country: "Ecuador", flag: "🇪🇨", region: "Americas", lat: -2.17, lng: -79.92, photos: photos("guayaquil", ["01.jpg"]) },
  { slug: "guaynabo", name: "Guaynabo", country: "Puerto Rico", flag: "🇵🇷", region: "Americas", lat: 18.36, lng: -66.11, photos: photos("guaynabo", ["01.jpg", "02.jpg"]) },
  { slug: "houston", name: "Houston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 29.76, lng: -95.37, photos: photos("houston", ["01.jpg", "02.jpg"]) },
  { slug: "indianapolis", name: "Indianapolis", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.77, lng: -86.16, photos: photos("indianapolis", ["01.jpg"]) },
  { slug: "isla-margarita", name: "Isla Margarita", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 11.00, lng: -63.86, photos: photos("isla-margarita", ["01.jpg", "02.jpg"]) },
  { slug: "jacksonville", name: "Jacksonville", country: "USA", flag: "🇺🇸", region: "Americas", lat: 30.33, lng: -81.66, photos: photos("jacksonville", ["01.jpg", "02.jpg"]) },
  { slug: "lecheria", name: "Lecherías", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.18, lng: -64.69, photos: photos("lecheria", ["01.jpg", "02.jpg"]) },
  { slug: "maracaibo", name: "Maracaibo", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.63, lng: -71.63, photos: photos("maracaibo", ["01.jpg", "02.jpg"]) },
  { slug: "maturin", name: "Maturín", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 9.75, lng: -63.18, photos: photos("maturin", ["01.jpg"]) },
  { slug: "medellin", name: "Medellín", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 6.25, lng: -75.56, photos: photos("medellin", ["01.jpg", "02.jpg"]) },
  { slug: "mendoza", name: "Mendoza", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -32.89, lng: -68.85, photos: photos("mendoza", ["01.jpg"]) },
  { slug: "merida", name: "Mérida", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 20.97, lng: -89.59, photos: photos("merida", ["01.jpg"]) },
  { slug: "monterrey", name: "Monterrey", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 25.69, lng: -100.32, photos: photos("monterrey", ["01.jpg", "02.jpg"]) },
  { slug: "natal", name: "Natal", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -5.79, lng: -35.21, photos: photos("natal", ["01.jpg", "02.jpg"]) },
  { slug: "ojeda", name: "Ojeda", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.20, lng: -71.45, photos: photos("ojeda", ["01.jpg"]) },
  { slug: "portoviejo", name: "Portoviejo", country: "Ecuador", flag: "🇪🇨", region: "Americas", lat: -1.05, lng: -80.45, photos: photos("portoviejo", ["01.jpg", "02.jpg"]) },
  { slug: "puebla", name: "Puebla", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 19.04, lng: -98.21, photos: photos("puebla", ["01.jpg", "02.jpg"]) },
  { slug: "quetzaltenango", name: "Quetzaltenango", country: "Guatemala", flag: "🇬🇹", region: "Americas", lat: 14.83, lng: -91.52, photos: photos("quetzaltenango", ["01.jpg", "02.jpg"]) },
  { slug: "salama", name: "Salamá", country: "Guatemala", flag: "🇬🇹", region: "Americas", lat: 15.10, lng: -90.32, photos: photos("salama", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "salvador-bahia", name: "Salvador", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -12.97, lng: -38.51, photos: photos("salvador-bahia", ["01.jpg"]) },
  { slug: "san-carlo", name: "San Carlo", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 9.66, lng: -68.58, photos: photos("san-carlo", ["01.jpg"]) },
  { slug: "san-juan", name: "San Juan", country: "Puerto Rico", flag: "🇵🇷", region: "Americas", lat: 18.47, lng: -66.11, photos: photos("san-juan", ["01.jpg"]) },
  { slug: "san-pedro-sula", name: "San Pedro Sula", country: "Honduras", flag: "🇭🇳", region: "Americas", lat: 15.50, lng: -88.03, photos: photos("san-pedro-sula", ["01.jpg", "02.jpg"]) },
  { slug: "santa-cruz", name: "Santa Cruz", country: "Bolivia", flag: "🇧🇴", region: "Americas", lat: -17.78, lng: -63.18, photos: photos("santa-cruz", ["01.jpg", "02.jpg"]) },
  { slug: "santiago", name: "Santiago", country: "Chile", flag: "🇨🇱", region: "Americas", lat: -33.45, lng: -70.67, photos: photos("santiago", ["01.jpg", "02.jpg"]) },
  { slug: "trujillo", name: "Trujillo", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 9.37, lng: -70.43, photos: photos("trujillo", ["01.jpg"]) },
  { slug: "valencia-venezuela", name: "Valencia", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.18, lng: -68.00, photos: photos("valencia-venezuela", ["01.jpg"]) },
  { slug: "veracruz", name: "Veracruz", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 19.17, lng: -96.13, photos: photos("veracruz", ["01.jpg"]) },

  // ── Asia ──
  { slug: "ahmedabad", name: "Ahmedabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.02, lng: 72.57, photos: photos("ahmedabad", ["01.jpg"]) },
  { slug: "aklan", name: "Aklan", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 11.82, lng: 122.09, photos: photos("aklan", ["01.jpg"]) },
  { slug: "astana", name: "Astana", country: "Kazakhstan", flag: "🇰🇿", region: "Asia", lat: 51.17, lng: 71.43, photos: photos("astana", ["01.jpg"]) },
  { slug: "bangalore", name: "Bangalore", country: "India", flag: "🇮🇳", region: "Asia", lat: 12.97, lng: 77.59, photos: photos("bangalore", ["01.jpg"]) },
  { slug: "bangkok", name: "Bangkok", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 13.76, lng: 100.50, photos: photos("bangkok", ["01.jpg", "02.jpg"]) },
  { slug: "beijing", name: "Beijing", country: "China", flag: "🇨🇳", region: "Asia", lat: 39.90, lng: 116.40, photos: photos("beijing", ["01.jpg", "02.jpg"]) },
  { slug: "chengdu", name: "Chengdu", country: "China", flag: "🇨🇳", region: "Asia", lat: 30.57, lng: 104.07, photos: photos("chengdu", ["01.jpg"]) },
  { slug: "chennai", name: "Chennai", country: "India", flag: "🇮🇳", region: "Asia", lat: 13.08, lng: 80.27, photos: photos("chennai", ["01.jpg"]) },
  { slug: "chiang-mai", name: "Chiang Mai", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 18.79, lng: 98.98, photos: photos("chiang-mai", ["01.jpg"]) },
  { slug: "colombo", name: "Colombo", country: "Sri Lanka", flag: "🇱🇰", region: "Asia", lat: 6.93, lng: 79.85, photos: photos("colombo", ["01.jpg", "02.jpg", "03.jpg", "04.jpg", "05.jpg", "06.jpg", "07.jpg"]) },
  { slug: "da-nang", name: "Da Nang", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 16.07, lng: 108.22, photos: photos("da-nang", ["01.jpg"]) },
  { slug: "galle", name: "Galle", country: "Sri Lanka", flag: "🇱🇰", region: "Asia", lat: 6.03, lng: 80.22, photos: photos("galle", ["01.jpg", "02.jpg"]) },
  { slug: "guangzhou", name: "Guangzhou", country: "China", flag: "🇨🇳", region: "Asia", lat: 23.13, lng: 113.26, photos: photos("guangzhou", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "hangzhou", name: "Hangzhou", country: "China", flag: "🇨🇳", region: "Asia", lat: 30.27, lng: 120.15, photos: photos("hangzhou", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "hanoi", name: "Hanoi", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 21.03, lng: 105.85, photos: photos("hanoi", ["01.jpg", "02.jpg"]) },
  { slug: "ho-chi-minh-city", name: "Ho Chi Minh City", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 10.82, lng: 106.63, photos: photos("ho-chi-minh-city", ["01.jpg"]) },
  { slug: "hue", name: "Hue", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 16.46, lng: 107.60, photos: photos("hue", ["01.jpg", "02.jpg", "03.jpg", "04.jpg"]) },
  { slug: "hyderabad", name: "Hyderabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 17.38, lng: 78.49, photos: photos("hyderabad", ["01.jpg"]) },
  { slug: "islamabad", name: "Islamabad", country: "Pakistan", flag: "🇵🇰", region: "Asia", lat: 33.69, lng: 73.04, photos: photos("islamabad", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "jakarta", name: "Jakarta", country: "Indonesia", flag: "🇮🇩", region: "Asia", lat: -6.21, lng: 106.85, photos: photos("jakarta", ["01.jpg"]) },
  { slug: "kandy", name: "Kandy", country: "Sri Lanka", flag: "🇱🇰", region: "Asia", lat: 7.29, lng: 80.63, photos: photos("kandy", ["01.jpg"]) },
  { slug: "mumbai", name: "Mumbai", country: "India", flag: "🇮🇳", region: "Asia", lat: 19.08, lng: 72.88, photos: photos("mumbai", ["01.jpg", "02.png"]) },
  { slug: "prayagraj", name: "Prayagraj", country: "India", flag: "🇮🇳", region: "Asia", lat: 25.43, lng: 81.85, photos: photos("prayagraj", ["01.jpg"]) },
  { slug: "vanadzor", name: "Vanadzor", country: "Armenia", flag: "🇦🇲", region: "Asia", lat: 40.81, lng: 44.49, photos: photos("vanadzor", ["01.jpg", "02.jpg"]) },

  // ── Europe ──
  { slug: "athens", name: "Athens", country: "Greece", flag: "🇬🇷", region: "Europe", lat: 37.98, lng: 23.73, photos: photos("athens", ["01.png", "02.jpg"]) },
  { slug: "bordeaux", name: "Bordeaux", country: "France", flag: "🇫🇷", region: "Europe", lat: 44.84, lng: -0.58, photos: photos("bordeaux", ["01.jpg"]) },
  { slug: "brno", name: "Brno", country: "Czech Republic", flag: "🇨🇿", region: "Europe", lat: 49.20, lng: 16.61, photos: photos("brno", ["01.jpg"]) },
  { slug: "brussels", name: "Brussels", country: "Belgium", flag: "🇧🇪", region: "Europe", lat: 50.85, lng: 4.35, photos: photos("brussels", ["01.png", "02.png"]) },
  { slug: "bucharest", name: "Bucharest", country: "Romania", flag: "🇷🇴", region: "Europe", lat: 44.43, lng: 26.10, photos: photos("bucharest", ["01.jpg"]) },
  { slug: "catania", name: "Catania", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 37.50, lng: 15.09, photos: photos("catania", ["01.png", "02.png"]) },
  { slug: "copenhagen", name: "Copenhagen", country: "Denmark", flag: "🇩🇰", region: "Europe", lat: 55.68, lng: 12.57, photos: photos("copenhagen", ["01.jpg", "02.jpg"]) },
  { slug: "dublin", name: "Dublin", country: "Ireland", flag: "🇮🇪", region: "Europe", lat: 53.35, lng: -6.26, photos: photos("dublin", ["01.jpg", "02.jpg", "03.jpg", "04.jpg"]) },
  { slug: "florence", name: "Florence", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 43.77, lng: 11.25, photos: photos("florence", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "gothenburg", name: "Gothenburg", country: "Sweden", flag: "🇸🇪", region: "Europe", lat: 57.71, lng: 11.97, photos: photos("gothenburg", ["01.jpeg"]) },
  { slug: "gran-canaria", name: "Gran Canaria", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 27.95, lng: -15.60, photos: photos("gran-canaria", ["01.jpg"]) },
  { slug: "kyiv", name: "Kyiv", country: "Ukraine", flag: "🇺🇦", region: "Europe", lat: 50.45, lng: 30.52, photos: photos("kyiv", ["01.jpg"]) },
  { slug: "lisbon", name: "Lisbon", country: "Portugal", flag: "🇵🇹", region: "Europe", lat: 38.72, lng: -9.14, photos: photos("lisbon", ["01.jpeg", "02.jpeg", "03.jpg"]) },
  { slug: "prague", name: "Prague", country: "Czech Republic", flag: "🇨🇿", region: "Europe", lat: 50.08, lng: 14.44, photos: photos("prague", ["01.jpg"]) },
  { slug: "vienna", name: "Vienna", country: "Austria", flag: "🇦🇹", region: "Europe", lat: 48.21, lng: 16.37, photos: photos("vienna", ["01.jpg", "02.jpg", "03.jpg", "04.jpg", "05.jpg"]) },
  { slug: "vinnytsia", name: "Vinnytsia", country: "Ukraine", flag: "🇺🇦", region: "Europe", lat: 49.23, lng: 28.47, photos: photos("vinnytsia", ["01.jpg"]) },

  // ── Middle East ──
  { slug: "beirut", name: "Beirut", country: "Lebanon", flag: "🇱🇧", region: "Middle East", lat: 33.89, lng: 35.50, photos: photos("beirut", ["01.jpeg"]) },
  { slug: "dubai", name: "Dubai", country: "UAE", flag: "🇦🇪", region: "Middle East", lat: 25.20, lng: 55.27, photos: photos("dubai", ["01.jpg"]) },
  { slug: "haifa", name: "Haifa", country: "Israel", flag: "🇮🇱", region: "Middle East", lat: 32.79, lng: 34.99, photos: photos("haifa", ["01.jpg"]) },

  // ── Oceania ──
  { slug: "brisbane", name: "Brisbane", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -27.47, lng: 153.03, photos: photos("brisbane", ["01.jpg"]) },
  { slug: "melbourne", name: "Melbourne", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -37.81, lng: 144.96, photos: photos("melbourne", ["01.jpg"]) },
  { slug: "tahiti", name: "Tahiti", country: "French Polynesia", flag: "🇵🇫", region: "Oceania", lat: -17.65, lng: -149.45, photos: photos("tahiti", ["01.jpg", "02.jpg", "03.jpg", "04.jpg"]) },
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

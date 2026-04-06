// ─── City Manifest ───
// Source of truth: https://map.pizzadao.xyz/
// Cross-referenced with: https://github.com/PizzaDAO/dow-pizza-party/tree/main/public/photos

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

const PHOTO_BASE = "https://raw.githubusercontent.com/PizzaDAO/dow-pizza-party/main/public/photos";

function photos(slug: string, filenames: string[], year = 2025): CityPhoto[] {
  return filenames.map((f) => ({
    src: `${PHOTO_BASE}/${slug}/2025/${f}`,
    alt: `Pizza party in ${slug.replace(/-/g, " ")}`,
    year,
  }));
}

export const cityManifest: CityEntry[] = [
  // ── Africa ──
  { slug: "abeokuta", name: "Abeokuta", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.2274, lng: 3.452, photos: [] },
  { slug: "abia", name: "Abia", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 5.1175, lng: 7.3704, photos: [] },
  { slug: "abidjan", name: "Abidjan", country: "Ivory Coast", flag: "🇨🇮", region: "Africa", lat: 5.2881, lng: -3.9785, photos: [] },
  { slug: "abuja", name: "Abuja", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 9.0912, lng: 7.4133, photos: [] },
  { slug: "accra", name: "Accra", country: "Ghana", flag: "🇬🇭", region: "Africa", lat: 5.6221, lng: -0.1734, photos: [] },
  { slug: "addis-ababa", name: "Addis Ababa", country: "Ethiopia", flag: "🇪🇹", region: "Africa", lat: 9.0004, lng: 38.7806, photos: [] },
  { slug: "akure", name: "Akure", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.2899, lng: 5.1551, photos: photos("akure", ["01.jpeg"]) },
  { slug: "akwa-ibom", name: "Akwa Ibom", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 5.0059, lng: 7.9459, photos: [] },
  { slug: "anambra", name: "Anambra", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.2172, lng: 7.061, photos: [] },
  { slug: "arua", name: "Arua", country: "Uganda", flag: "🇺🇬", region: "Africa", lat: 3.0108, lng: 30.9129, photos: [] },
  { slug: "arusha", name: "Arusha", country: "Tanzania", flag: "🇹🇿", region: "Africa", lat: -3.3869, lng: 36.683, photos: photos("arusha", ["01.jpg"]) },
  { slug: "asaba", name: "Asaba", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.206, lng: 6.6959, photos: [] },
  { slug: "benin-city", name: "Benin City", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.335, lng: 5.6037, photos: photos("benin-city", ["01.jpg", "02.jpg"]) },
  { slug: "bulawayo", name: "Bulawayo", country: "Zimbabwe", flag: "🇿🇼", region: "Africa", lat: -20.1991, lng: 28.5954, photos: photos("bulawayo", ["01.jpg", "02.jpg"]) },
  { slug: "cairo", name: "Cairo", country: "Egypt", flag: "🇪🇬", region: "Africa", lat: 29.9698, lng: 31.2751, photos: photos("cairo", ["01.jpg"]) },
  { slug: "calabar", name: "Calabar", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 4.95, lng: 8.338, photos: photos("calabar", ["01.jpg", "02.jpg"]) },
  { slug: "calavi", name: "Calavi", country: "Benin", flag: "🇧🇯", region: "Africa", lat: 6.4503, lng: 2.3468, photos: [] },
  { slug: "cape-town", name: "Cape Town", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -33.9259, lng: 18.4131, photos: [] },
  { slug: "casablanca", name: "Casablanca", country: "Morocco", flag: "🇲🇦", region: "Africa", lat: 33.5731, lng: -7.5898, photos: photos("casablanca", ["01.jpg"]) },
  { slug: "dar-es-salaam", name: "Dar es Salaam", country: "Tanzania", flag: "🇹🇿", region: "Africa", lat: -6.8165, lng: 39.2894, photos: [] },
  { slug: "diani", name: "Diani", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -4.2877, lng: 39.587, photos: [] },
  { slug: "durban", name: "Durban", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -29.8718, lng: 30.9914, photos: [] },
  { slug: "ebonyi", name: "Ebonyi", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.338, lng: 8.0963, photos: [] },
  { slug: "entebbe", name: "Entebbe", country: "Uganda", flag: "🇺🇬", region: "Africa", lat: 0.1592, lng: 32.424, photos: photos("entebbe", ["01.jpg", "02.jpg"]) },
  { slug: "enugu-city", name: "Enugu City", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.4429, lng: 7.4906, photos: photos("enugu", ["01.jpg", "02.jpg"]) },
  { slug: "francistown", name: "Francistown", country: "Botswana", flag: "🇧🇼", region: "Africa", lat: -21.1661, lng: 27.5144, photos: [] },
  { slug: "gaborone", name: "Gaborone", country: "Botswana", flag: "🇧🇼", region: "Africa", lat: -24.64, lng: 25.9103, photos: photos("gaborone", ["01.jpg", "02.jpg"]) },
  { slug: "harare", name: "Harare", country: "Zimbabwe", flag: "🇿🇼", region: "Africa", lat: -17.7639, lng: 31.0926, photos: [] },
  { slug: "ibadan", name: "Ibadan", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.4516, lng: 3.9072, photos: [] },
  { slug: "ijoko", name: "Ijoko", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.7316, lng: 3.2783, photos: photos("ijoko", ["01.jpg", "02.jpg"]) },
  { slug: "jinja", name: "Jinja", country: "Uganda", flag: "🇺🇬", region: "Africa", lat: 0.4279, lng: 33.21, photos: [] },
  { slug: "johannesberg", name: "Johannesberg", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -26.1144, lng: 28.0226, photos: [] },
  { slug: "kaduna", name: "Kaduna", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 10.4689, lng: 7.4336, photos: [] },
  { slug: "kampala", name: "Kampala", country: "Uganda", flag: "🇺🇬", region: "Africa", lat: 0.3178, lng: 32.622, photos: [] },
  { slug: "kara", name: "Kara", country: "Togo", flag: "🇹🇬", region: "Africa", lat: 9.5486, lng: 1.1977, photos: [] },
  { slug: "keffi", name: "Keffi", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 8.9565, lng: 7.6996, photos: [] },
  { slug: "kigali", name: "Kigali", country: "Rwanda", flag: "🇷🇼", region: "Africa", lat: -2.0153, lng: 30.1071, photos: [] },
  { slug: "kilifi", name: "Kilifi", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -3.6216, lng: 39.8349, photos: [] },
  { slug: "kisumu", name: "Kisumu", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -0.1072, lng: 34.7699, photos: [] },
  { slug: "kitwe", name: "Kitwe", country: "Zambia", flag: "🇿🇲", region: "Africa", lat: -12.8055, lng: 28.2396, photos: [] },
  { slug: "kwara", name: "Kwara", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 8.9669, lng: 4.3874, photos: [] },
  { slug: "lagos", name: "Lagos", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.4414, lng: 3.4175, photos: [] },
  { slug: "lamu", name: "Lamu", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -2.2684, lng: 40.9026, photos: [] },
  { slug: "lokoja-city", name: "Lokoja City", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.793, lng: 6.704, photos: [] },
  { slug: "lome", name: "Lomé", country: "Togo", flag: "🇹🇬", region: "Africa", lat: 6.1941, lng: 1.1919, photos: [] },
  { slug: "lusaka", name: "Lusaka", country: "Zambia", flag: "🇿🇲", region: "Africa", lat: -15.3928, lng: 28.3151, photos: [] },
  { slug: "markudi", name: "Markudi", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.7258, lng: 8.5602, photos: photos("benue-state", ["01.jpg"]) },
  { slug: "mbarara", name: "Mbarara", country: "Uganda", flag: "🇺🇬", region: "Africa", lat: -0.5944, lng: 30.6473, photos: [] },
  { slug: "minna", name: "Minna", country: "Niger", flag: "🇳🇪", region: "Africa", lat: 9.5353, lng: 6.4528, photos: [] },
  { slug: "mombasa", name: "Mombasa", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -4.031, lng: 39.6637, photos: [] },
  { slug: "tatu-city", name: "Tatu City", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -1.0799, lng: 36.9601, photos: photos("tatu-city", ["01.jpg"]) },
  { slug: "yenagoa", name: "Yenagoa", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 4.9267, lng: 6.2676, photos: photos("yenagoa", ["01.jpg", "02.jpg", "03.jpg"]) },

  // ── Americas ──
  { slug: "aizawl", name: "Aizawl", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.739, lng: 92.7172, photos: [] },
  { slug: "antigua", name: "Antigua", country: "Antigua", flag: "🇦🇬", region: "Americas", lat: 17.1184, lng: -61.8817, photos: [] },
  { slug: "asheville", name: "Asheville", country: "USA", flag: "🇺🇸", region: "Americas", lat: 35.5829, lng: -82.5851, photos: [] },
  { slug: "atlanta", name: "Atlanta", country: "USA", flag: "🇺🇸", region: "Americas", lat: 33.8542, lng: -84.3812, photos: photos("atlanta", ["01.jpeg"]) },
  { slug: "atlantic-city", name: "Atlantic City", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.3649, lng: -74.4126, photos: photos("atlantic-city", ["01.jpg", "02.jpg"]) },
  { slug: "auburn", name: "Auburn", country: "USA", flag: "🇺🇸", region: "Americas", lat: 32.6482, lng: -85.3788, photos: [] },
  { slug: "austin", name: "Austin", country: "USA", flag: "🇺🇸", region: "Americas", lat: 30.2756, lng: -97.707, photos: [] },
  { slug: "baltimore", name: "Baltimore", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.2718, lng: -76.6117, photos: [] },
  { slug: "bar-harbor", name: "Bar Harbor", country: "USA", flag: "🇺🇸", region: "Americas", lat: 44.5421, lng: -68.4256, photos: [] },
  { slug: "belize-city", name: "Belize City", country: "Belize", flag: "🇧🇿", region: "Americas", lat: 17.5061, lng: -88.1967, photos: [] },
  { slug: "belo-horizonte", name: "Belo Horizonte", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -19.9206, lng: -43.936, photos: [] },
  { slug: "bogota", name: "Bogota", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 4.711, lng: -74.0721, photos: [] },
  { slug: "boise", name: "Boise", country: "USA", flag: "🇺🇸", region: "Americas", lat: 43.6136, lng: -116.2051, photos: [] },
  { slug: "boston", name: "Boston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.3442, lng: -71.1023, photos: photos("boston", ["01.jpeg"]) },
  { slug: "boulder", name: "Boulder", country: "USA", flag: "🇺🇸", region: "Americas", lat: 40.019, lng: -105.2747, photos: [] },
  { slug: "bowie", name: "Bowie", country: "USA", flag: "🇺🇸", region: "Americas", lat: 38.9804, lng: -76.7344, photos: [] },
  { slug: "brasilia", name: "Brasilia", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -15.833, lng: -48.0077, photos: [] },
  { slug: "buenos-aires", name: "Buenos Aires", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -34.5975, lng: -58.4334, photos: photos("buenos-aires", ["01.jpeg", "02.jpeg"]) },
  { slug: "buffalo", name: "Buffalo", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.9973, lng: -78.1825, photos: photos("buffalo", ["01.jpg", "02.jpg"]) },
  { slug: "buzios", name: "Búzios", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.7578, lng: -41.9435, photos: photos("buzios", ["01.jpeg"]) },
  { slug: "calgary", name: "Calgary", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 51.0422, lng: -114.0359, photos: photos("calgary", ["01.jpg"]) },
  { slug: "cali", name: "Cali", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 3.4546, lng: -76.5258, photos: photos("cali", ["01.jpeg", "02.jpeg"]) },
  { slug: "campinas", name: "Campinas", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.8823, lng: -47.0662, photos: photos("campinas", ["01.jpg", "02.jpg"]) },
  { slug: "caracas", name: "Caracas", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.5049, lng: -66.9016, photos: photos("caracas", ["01.jpeg", "02.jpeg"]) },
  { slug: "cartagena-de-indias", name: "Cartagena de Indias", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 10.4242, lng: -75.5488, photos: [] },
  { slug: "cayman-islands", name: "Cayman Islands", country: "Cayman Islands", flag: "🇰🇾", region: "Americas", lat: 19.322, lng: -81.3773, photos: photos("cayman-islands", ["01.jpg", "02.png"]) },
  { slug: "cedar-rapids", name: "Cedar Rapids", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.0212, lng: -91.6987, photos: [] },
  { slug: "charleston", name: "Charleston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 32.7833, lng: -79.932, photos: [] },
  { slug: "charlotte", name: "Charlotte", country: "USA", flag: "🇺🇸", region: "Americas", lat: 35.2224, lng: -80.8566, photos: [] },
  { slug: "chicago", name: "Chicago", country: "USA", flag: "🇺🇸", region: "Americas", lat: 41.8892, lng: -87.6512, photos: [] },
  { slug: "cincinnati", name: "Cincinnati", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.1181, lng: -84.5203, photos: [] },
  { slug: "cleveland", name: "Cleveland", country: "USA", flag: "🇺🇸", region: "Americas", lat: 41.5, lng: -81.6902, photos: photos("cleveland", ["01.jpg", "02.jpg"]) },
  { slug: "cochabamba", name: "Cochabamba", country: "Bolivia", flag: "🇧🇴", region: "Americas", lat: -17.3787, lng: -66.1523, photos: photos("cochabamba", ["01.jpeg", "02.jpeg", "03.jpg"]) },
  { slug: "columbus", name: "Columbus", country: "USA", flag: "🇺🇸", region: "Americas", lat: 40.1012, lng: -83.1099, photos: [] },
  { slug: "cuenca", name: "Cuenca", country: "Ecuador", flag: "🇪🇨", region: "Americas", lat: -2.9192, lng: -79.0017, photos: photos("cuenca", ["01.jpeg"]) },
  { slug: "culiacan", name: "Culiacán", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 24.7989, lng: -107.4206, photos: photos("culiacan", ["01.jpg", "02.jpeg"]) },
  { slug: "curitiba", name: "Curitiba", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -25.4202, lng: -49.2432, photos: photos("curitiba", ["01.jpg", "02.jpg"]) },
  { slug: "cuzco", name: "Cuzco", country: "Peru", flag: "🇵🇪", region: "Americas", lat: -13.5176, lng: -71.9784, photos: [] },
  { slug: "coyhaique", name: "Coyhaique", country: "Chile", flag: "🇨🇱", region: "Americas", lat: -45.5712, lng: -72.0685, photos: photos("coyhaique", ["01.jpeg"]) },
  { slug: "cordoba", name: "Córdoba", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -31.4225, lng: -64.1913, photos: [] },
  { slug: "dallas", name: "Dallas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 32.9915, lng: -97.0633, photos: photos("dallas", ["01.jpg"]) },
  { slug: "denver", name: "Denver", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.7347, lng: -104.9872, photos: photos("denver", ["01.jpg"]) },
  { slug: "detroit", name: "Detroit", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.3695, lng: -83.0732, photos: [] },
  { slug: "durham", name: "Durham", country: "USA", flag: "🇺🇸", region: "Americas", lat: 35.9895, lng: -78.8952, photos: photos("durham", ["01.jpg"]) },
  { slug: "edmonton", name: "Edmonton", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 53.5336, lng: -113.584, photos: photos("edmonton", ["01.jpeg"]) },
  { slug: "el-hatillo", name: "El Hatillo", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.4063, lng: -66.8057, photos: photos("el-hatillo", ["01.png", "02.png"]) },
  { slug: "el-salvador", name: "El Salvador", country: "El Salvador", flag: "🇸🇻", region: "Americas", lat: 13.7942, lng: -88.8965, photos: photos("el-salvador", ["01.jpg", "02.jpg"]) },
  { slug: "florianopolis", name: "Florianopolis", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -27.4387, lng: -48.4995, photos: photos("florianopolis", ["01.jpg"]) },
  { slug: "fort-lauderdale", name: "Fort Lauderdale", country: "USA", flag: "🇺🇸", region: "Americas", lat: 26.0837, lng: -80.1289, photos: photos("fort-lauderdale", ["01.jpg", "02.jpg"]) },
  { slug: "fortaleza", name: "Fortaleza", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -3.8436, lng: -38.3947, photos: photos("fortaleza", ["01.jpg", "02.jpg"]) },
  { slug: "gangtok", name: "Gangtok", country: "India", flag: "🇮🇳", region: "Asia", lat: 27.3632, lng: 88.6218, photos: [] },
  { slug: "goshen", name: "Goshen", country: "USA", flag: "🇺🇸", region: "Americas", lat: 41.5867, lng: -85.8335, photos: [] },
  { slug: "guadalajara", name: "Guadalajara", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 20.6659, lng: -103.4036, photos: photos("guadalajara", ["01.jpg", "02.jpg"]) },
  { slug: "gualeguaychu-entre-rios", name: "Gualeguaychú Entre Ríos", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -33.0278, lng: -58.5095, photos: photos("entre-rios", ["01.jpg"]) },
  { slug: "guatemala-city", name: "Guatemala City", country: "Guatemala", flag: "🇬🇹", region: "Americas", lat: 14.6331, lng: -90.5559, photos: photos("guatemala-city", ["01.jpg", "02.jpg"]) },
  { slug: "guayaquil", name: "Guayaquil", country: "Ecuador", flag: "🇪🇨", region: "Americas", lat: -2.162, lng: -79.9188, photos: photos("guayaquil", ["01.jpg"]) },
  { slug: "guaynabo", name: "Guaynabo", country: "Puerto Rico", flag: "🇵🇷", region: "Americas", lat: 18.3745, lng: -66.1318, photos: photos("guaynabo", ["01.jpg", "02.jpg"]) },
  { slug: "halifax", name: "Halifax", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 44.6474, lng: -63.5758, photos: [] },
  { slug: "honolulu", name: "Honolulu", country: "USA", flag: "🇺🇸", region: "Americas", lat: 21.279, lng: -157.7839, photos: [] },
  { slug: "houston", name: "Houston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 29.7955, lng: -95.5689, photos: photos("houston", ["01.jpg", "02.jpg"]) },
  { slug: "huancayo", name: "Huancayo", country: "Peru", flag: "🇵🇪", region: "Americas", lat: -12.0583, lng: -75.215, photos: [] },
  { slug: "idaho-falls", name: "Idaho Falls", country: "USA", flag: "🇺🇸", region: "Americas", lat: 43.4808, lng: -112.0013, photos: [] },
  { slug: "indianapolis", name: "Indianapolis", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.7714, lng: -86.1535, photos: photos("indianapolis", ["01.jpg"]) },
  { slug: "isla-margarita", name: "Isla Margarita", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.952, lng: -63.8275, photos: photos("isla-margarita", ["01.jpg", "02.jpg"]) },
  { slug: "jacksonville", name: "Jacksonville", country: "USA", flag: "🇺🇸", region: "Americas", lat: 30.2442, lng: -81.5208, photos: photos("jacksonville", ["01.jpg", "02.jpg"]) },
  { slug: "kansas-city", name: "Kansas City", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.0574, lng: -94.5975, photos: [] },
  { slug: "kelowna", name: "Kelowna", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 49.8165, lng: -119.4956, photos: [] },
  { slug: "la-paz", name: "La Paz", country: "Bolivia", flag: "🇧🇴", region: "Americas", lat: -16.4944, lng: -68.1212, photos: [] },
  { slug: "lecheria", name: "Lechería", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.1821, lng: -64.6945, photos: photos("lecheria", ["01.jpg", "02.jpg"]) },
  { slug: "la-plata", name: "La Plata", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -34.9239, lng: -57.9503, photos: [] },
  { slug: "laax", name: "Laax", country: "Switzerland", flag: "🇨🇭", region: "Europe", lat: 46.819, lng: 9.265, photos: [] },
  { slug: "las-vegas", name: "Las Vegas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 36.0682, lng: -115.1786, photos: [] },
  { slug: "leon", name: "León", country: "Nicaragua", flag: "🇳🇮", region: "Americas", lat: 12.4368, lng: -86.876, photos: [] },
  { slug: "lima", name: "Lima", country: "Peru", flag: "🇵🇪", region: "Americas", lat: -12.1203, lng: -77.0264, photos: [] },
  { slug: "los-angeles", name: "Los Angeles", country: "USA", flag: "🇺🇸", region: "Americas", lat: 34.0837, lng: -118.3466, photos: [] },
  { slug: "macae", name: "Macaé", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.3957, lng: -41.7902, photos: [] },
  { slug: "maracaibo", name: "Maracaibo", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 10.6568, lng: -71.6274, photos: photos("maracaibo", ["01.jpg", "02.jpg"]) },
  { slug: "maturin", name: "Maturín", country: "Venezuela", flag: "🇻🇪", region: "Americas", lat: 9.7457, lng: -63.1833, photos: photos("maturin", ["01.jpg"]) },
  { slug: "maullin", name: "Maullin", country: "Chile", flag: "🇨🇱", region: "Americas", lat: -41.6184, lng: -73.6017, photos: [] },
  { slug: "medellin", name: "Medellin", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 6.2078, lng: -75.5642, photos: photos("medellin", ["01.jpg", "02.jpg"]) },
  { slug: "memphis", name: "Memphis", country: "USA", flag: "🇺🇸", region: "Americas", lat: 35.146, lng: -90.0518, photos: [] },
  { slug: "mendoza", name: "Mendoza", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -32.8926, lng: -68.8526, photos: photos("mendoza", ["01.jpg"]) },
  { slug: "merida", name: "Merida", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 20.9974, lng: -89.6058, photos: photos("merida", ["01.jpg"]) },
  { slug: "mexico-city", name: "Mexico City", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 19.4463, lng: -99.2031, photos: [] },
  { slug: "monterrey", name: "Monterrey", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 25.6866, lng: -100.3161, photos: photos("monterrey", ["01.jpg", "02.jpg"]) },
  { slug: "miami", name: "Miami", country: "USA", flag: "🇺🇸", region: "Americas", lat: 25.7624, lng: -80.194, photos: [] },
  { slug: "milwaukee", name: "Milwaukee", country: "USA", flag: "🇺🇸", region: "Americas", lat: 43.0122, lng: -87.9113, photos: [] },
  { slug: "minneapolis", name: "Minneapolis", country: "USA", flag: "🇺🇸", region: "Americas", lat: 45.038, lng: -93.3866, photos: [] },
  { slug: "misiones", name: "Misiones", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -27.3581, lng: -55.8911, photos: [] },
  { slug: "mobile", name: "Mobile", country: "USA", flag: "🇺🇸", region: "Americas", lat: 30.6913, lng: -88.0996, photos: [] },

  // ── Asia ──
  { slug: "agartala", name: "Agartala", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.8358, lng: 91.2849, photos: [] },
  { slug: "agra", name: "Agra", country: "India", flag: "🇮🇳", region: "Asia", lat: 27.2074, lng: 77.9985, photos: [] },
  { slug: "ahmedabad", name: "Ahmedabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.0365, lng: 72.4944, photos: photos("ahmedabad", ["01.jpg"]) },
  { slug: "ahmednagar", name: "Ahmednagar", country: "India", flag: "🇮🇳", region: "Asia", lat: 19.131, lng: 74.7241, photos: [] },
  { slug: "aklan", name: "Aklan", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 11.6179, lng: 122.477, photos: photos("aklan", ["01.jpg"]) },
  { slug: "aligarh", name: "Aligarh", country: "India", flag: "🇮🇳", region: "Asia", lat: 27.8927, lng: 78.0799, photos: [] },
  { slug: "ambala", name: "Ambala", country: "India", flag: "🇮🇳", region: "Asia", lat: 30.3672, lng: 76.766, photos: [] },
  { slug: "amritsar", name: "Amritsar", country: "India", flag: "🇮🇳", region: "Asia", lat: 31.6177, lng: 74.887, photos: [] },
  { slug: "ayodhya", name: "Ayodhya", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.77, lng: 82.1234, photos: [] },
  { slug: "bali", name: "Bali", country: "Indonesia", flag: "🇮🇩", region: "Asia", lat: -8.6521, lng: 115.1317, photos: [] },
  { slug: "bangalore", name: "Bangalore", country: "India", flag: "🇮🇳", region: "Asia", lat: 12.933, lng: 77.6345, photos: photos("bangalore", ["01.jpg"]) },
  { slug: "bangkok", name: "Bangkok", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 13.7382, lng: 100.5508, photos: photos("bangkok", ["01.jpg", "02.jpg"]) },
  { slug: "bhilai", name: "Bhilai", country: "India", flag: "🇮🇳", region: "Asia", lat: 21.2074, lng: 81.32, photos: [] },
  { slug: "bhopal", name: "Bhopal", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.2134, lng: 77.437, photos: [] },
  { slug: "bhubnasewar", name: "Bhubnasewar", country: "India", flag: "🇮🇳", region: "Asia", lat: 20.2693, lng: 85.8416, photos: [] },
  { slug: "butwal", name: "Butwal", country: "Nepal", flag: "🇳🇵", region: "Asia", lat: 27.6785, lng: 83.4622, photos: [] },
  { slug: "chandigarh", name: "Chandigarh", country: "India", flag: "🇮🇳", region: "Asia", lat: 30.7075, lng: 76.6861, photos: [] },
  { slug: "chengdu", name: "Chengdu", country: "China", flag: "🇨🇳", region: "Asia", lat: 30.5723, lng: 104.0665, photos: photos("chengdu", ["01.jpg"]) },
  { slug: "chennai", name: "Chennai", country: "India", flag: "🇮🇳", region: "Asia", lat: 13.0911, lng: 80.2249, photos: photos("chennai", ["01.jpg"]) },
  { slug: "chiang-mai", name: "Chiang Mai", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 18.7938, lng: 98.9934, photos: photos("chiang-mai", ["01.jpg"]) },
  { slug: "chongqing", name: "Chongqing", country: "China", flag: "🇨🇳", region: "Asia", lat: 29.5657, lng: 106.5512, photos: [] },
  { slug: "coimbatore", name: "Coimbatore", country: "India", flag: "🇮🇳", region: "Asia", lat: 10.9283, lng: 76.9717, photos: [] },
  { slug: "colombo", name: "Colombo", country: "Sri Lanka", flag: "🇱🇰", region: "Asia", lat: 6.9177, lng: 79.8589, photos: photos("colombo", ["01.jpg", "02.jpg", "03.jpg", "04.jpg", "05.jpg", "06.jpg", "07.jpg"]) },
  { slug: "da-nang", name: "Da Nang", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 16.0544, lng: 108.2022, photos: photos("da-nang", ["01.jpg"]) },
  { slug: "dali", name: "Dali", country: "China", flag: "🇨🇳", region: "Asia", lat: 25.6065, lng: 100.2676, photos: [] },
  { slug: "dehradun", name: "Dehradun", country: "India", flag: "🇮🇳", region: "Asia", lat: 30.3154, lng: 78.0469, photos: [] },
  { slug: "delhi", name: "Delhi", country: "India", flag: "🇮🇳", region: "Asia", lat: 28.6342, lng: 77.2189, photos: [] },
  { slug: "faridabad", name: "Faridabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 28.3952, lng: 77.3236, photos: [] },
  { slug: "galle", name: "Galle", country: "Sri Lanka", flag: "🇱🇰", region: "Asia", lat: 6.0569, lng: 80.2048, photos: photos("galle", ["01.jpg", "02.jpg"]) },
  { slug: "gandhinagar", name: "Gandhinagar", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.185, lng: 72.6308, photos: [] },
  { slug: "general-santos", name: "General Santos", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 6.1299, lng: 125.1913, photos: [] },
  { slug: "ghaziabad", name: "Ghaziabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 28.6402, lng: 77.3687, photos: [] },
  { slug: "goa", name: "Goa", country: "India", flag: "🇮🇳", region: "Asia", lat: 15.2844, lng: 73.9577, photos: [] },
  { slug: "gorakhpur", name: "Gorakhpur", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.7974, lng: 83.3893, photos: [] },
  { slug: "gotemba", name: "Gotemba", country: "Japan", flag: "🇯🇵", region: "Asia", lat: 35.3009, lng: 138.9339, photos: [] },
  { slug: "guangzhou", name: "Guangzhou", country: "China", flag: "🇨🇳", region: "Asia", lat: 23.1075, lng: 113.3402, photos: photos("guangzhou", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "gurgaon", name: "Gurgaon", country: "India", flag: "🇮🇳", region: "Asia", lat: 28.418, lng: 77.0393, photos: [] },
  { slug: "guwahati", name: "Guwahati", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.1386, lng: 91.7984, photos: [] },
  { slug: "gwalior", name: "Gwalior", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.2194, lng: 78.1876, photos: [] },
  { slug: "hangzhou", name: "Hangzhou", country: "China", flag: "🇨🇳", region: "Asia", lat: 30.2191, lng: 120.3081, photos: photos("hangzhou", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "hanoi", name: "Hanoi", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 21.0093, lng: 105.8236, photos: photos("hanoi", ["01.jpg", "02.jpg"]) },
  { slug: "hardoi", name: "Hardoi", country: "India", flag: "🇮🇳", region: "Asia", lat: 27.2943, lng: 79.9638, photos: [] },
  { slug: "ho-chi-minh-city", name: "Ho Chi Minh City", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 10.8231, lng: 106.6297, photos: photos("ho-chi-minh-city", ["01.jpg"]) },
  { slug: "hong-kong", name: "Hong Kong", country: "China", flag: "🇨🇳", region: "Asia", lat: 22.2776, lng: 114.1649, photos: [] },
  { slug: "hue-city", name: "Hue City", country: "Vietnam", flag: "🇻🇳", region: "Asia", lat: 16.4811, lng: 107.6088, photos: photos("hue", ["01.jpg", "02.jpg", "03.jpg", "04.jpg"]) },
  { slug: "hyderabad", name: "Hyderabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 17.4415, lng: 78.3763, photos: photos("hyderabad", ["01.jpg"]) },
  { slug: "ilocos", name: "Ilocos", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 17.5799, lng: 120.3956, photos: [] },
  { slug: "imphal", name: "Imphal", country: "India", flag: "🇮🇳", region: "Asia", lat: 24.7934, lng: 93.9286, photos: [] },
  { slug: "indore", name: "Indore", country: "India", flag: "🇮🇳", region: "Asia", lat: 22.7337, lng: 75.8911, photos: [] },
  { slug: "islamabad", name: "Islamabad", country: "Pakistan", flag: "🇵🇰", region: "Asia", lat: 33.6995, lng: 73.0363, photos: photos("islamabad", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "itahari", name: "Itahari", country: "Nepal", flag: "🇳🇵", region: "Asia", lat: 26.6664, lng: 87.2615, photos: [] },
  { slug: "itanagar", name: "Itanagar", country: "India", flag: "🇮🇳", region: "Asia", lat: 27.0915, lng: 93.6161, photos: [] },
  { slug: "jabalpur", name: "Jabalpur", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.147, lng: 79.9357, photos: [] },
  { slug: "jaipur", name: "Jaipur", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.8492, lng: 75.8007, photos: [] },
  { slug: "jalandhar", name: "Jalandhar", country: "India", flag: "🇮🇳", region: "Asia", lat: 31.3212, lng: 75.566, photos: [] },
  { slug: "jammu", name: "Jammu", country: "India", flag: "🇮🇳", region: "Asia", lat: 32.7052, lng: 74.8725, photos: [] },
  { slug: "jamshedpur", name: "Jamshedpur", country: "India", flag: "🇮🇳", region: "Asia", lat: 22.8372, lng: 86.2122, photos: [] },
  { slug: "janakpur", name: "Janakpur", country: "Nepal", flag: "🇳🇵", region: "Asia", lat: 26.7295, lng: 85.929, photos: [] },
  { slug: "jhansi", name: "Jhansi", country: "India", flag: "🇮🇳", region: "Asia", lat: 25.4438, lng: 78.5655, photos: [] },
  { slug: "kandy", name: "Kandy", country: "Sri Lanka", flag: "🇱🇰", region: "Asia", lat: 7.2847, lng: 80.6244, photos: photos("kandy", ["01.jpg"]) },
  { slug: "kanpur", name: "Kanpur", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.4811, lng: 80.3165, photos: [] },
  { slug: "kathmandu", name: "Kathmandu", country: "Nepal", flag: "🇳🇵", region: "Asia", lat: 27.718, lng: 85.3212, photos: [] },
  { slug: "kochi", name: "Kochi", country: "India", flag: "🇮🇳", region: "Asia", lat: 9.9983, lng: 76.3076, photos: [] },
  { slug: "koh-phangan", name: "Koh Phangan", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 9.7127, lng: 99.9985, photos: [] },
  { slug: "kohima", name: "Kohima", country: "India", flag: "🇮🇳", region: "Asia", lat: 25.6573, lng: 94.096, photos: [] },
  { slug: "kolkata", name: "Kolkata", country: "India", flag: "🇮🇳", region: "Asia", lat: 22.5638, lng: 88.327, photos: [] },
  { slug: "kollam", name: "Kollam", country: "India", flag: "🇮🇳", region: "Asia", lat: 8.8954, lng: 76.6082, photos: [] },
  { slug: "kota", name: "Kota", country: "India", flag: "🇮🇳", region: "Asia", lat: 25.206, lng: 75.8314, photos: [] },
  { slug: "kozhikode", name: "Kozhikode", country: "India", flag: "🇮🇳", region: "Asia", lat: 11.2652, lng: 75.7871, photos: [] },
  { slug: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", flag: "🇲🇾", region: "Asia", lat: 3.0701, lng: 101.6938, photos: [] },
  { slug: "kumamoto", name: "Kumamoto", country: "Japan", flag: "🇯🇵", region: "Asia", lat: 32.8032, lng: 130.7079, photos: [] },
  { slug: "laguna", name: "Laguna", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 14.181, lng: 121.1819, photos: [] },
  { slug: "lahore", name: "Lahore", country: "Pakistan", flag: "🇵🇰", region: "Asia", lat: 31.4733, lng: 74.4694, photos: [] },
  { slug: "las-pinas", name: "Las Pinas", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 14.4346, lng: 120.982, photos: [] },
  { slug: "lucknow", name: "Lucknow", country: "India", flag: "🇮🇳", region: "Asia", lat: 26.865, lng: 81.012, photos: [] },
  { slug: "ludhiana", name: "Ludhiana", country: "India", flag: "🇮🇳", region: "Asia", lat: 30.887, lng: 75.8036, photos: [] },
  { slug: "madurai", name: "Madurai", country: "India", flag: "🇮🇳", region: "Asia", lat: 9.9326, lng: 78.148, photos: [] },
  { slug: "mangalore", name: "Mangalore", country: "India", flag: "🇮🇳", region: "Asia", lat: 12.8628, lng: 74.8468, photos: [] },
  { slug: "manila", name: "Manila", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 14.5642, lng: 121.0319, photos: [] },
  { slug: "mathura", name: "Mathura", country: "India", flag: "🇮🇳", region: "Asia", lat: 27.6046, lng: 77.5925, photos: [] },

  // ── Europe ──
  { slug: "amsterdam", name: "Amsterdam", country: "Netherlands", flag: "🇳🇱", region: "Europe", lat: 52.3617, lng: 4.8906, photos: [] },
  { slug: "antwerp", name: "Antwerp", country: "Belgium", flag: "🇧🇪", region: "Europe", lat: 51.2279, lng: 4.4077, photos: [] },
  { slug: "athens", name: "Athens", country: "Greece", flag: "🇬🇷", region: "Europe", lat: 37.9786, lng: 23.7291, photos: photos("athens", ["01.png", "02.jpg"]) },
  { slug: "barcelona", name: "Barcelona", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 41.3874, lng: 2.1686, photos: [] },
  { slug: "berlin", name: "Berlin", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 52.52, lng: 13.405, photos: [] },
  { slug: "bordeaux", name: "Bordeaux", country: "France", flag: "🇫🇷", region: "Europe", lat: 44.8437, lng: -0.5738, photos: photos("bordeaux", ["01.jpg"]) },
  { slug: "bratislava", name: "Bratislava", country: "Slovakia", flag: "🇸🇰", region: "Europe", lat: 48.1436, lng: 17.1262, photos: [] },
  { slug: "brno", name: "Brno", country: "Czech Republic", flag: "🇨🇿", region: "Europe", lat: 49.2077, lng: 16.6038, photos: photos("brno", ["01.jpg"]) },
  { slug: "brussels", name: "Brussels", country: "Belgium", flag: "🇧🇪", region: "Europe", lat: 50.8256, lng: 4.3651, photos: photos("brussels", ["01.png", "02.png"]) },
  { slug: "bucharest", name: "Bucharest", country: "Romania", flag: "🇷🇴", region: "Europe", lat: 44.425, lng: 26.1075, photos: photos("bucharest", ["01.jpg"]) },
  { slug: "budapest", name: "Budapest", country: "Hungary", flag: "🇭🇺", region: "Europe", lat: 47.4776, lng: 19.0425, photos: [] },
  { slug: "cannes", name: "Cannes", country: "France", flag: "🇫🇷", region: "Europe", lat: 43.5505, lng: 7.0119, photos: [] },
  { slug: "catania", name: "Catania", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 37.5007, lng: 15.0934, photos: photos("catania", ["01.png", "02.png"]) },
  { slug: "cluj", name: "Cluj", country: "Romania", flag: "🇷🇴", region: "Europe", lat: 46.7712, lng: 23.6236, photos: [] },
  { slug: "copenhagen", name: "Copenhagen", country: "Denmark", flag: "🇩🇰", region: "Europe", lat: 55.6784, lng: 12.5671, photos: photos("copenhagen", ["01.jpg", "02.jpg"]) },
  { slug: "craiova", name: "Craiova", country: "Romania", flag: "🇷🇴", region: "Europe", lat: 44.3302, lng: 23.7949, photos: [] },
  { slug: "dublin", name: "Dublin", country: "Ireland", flag: "🇮🇪", region: "Europe", lat: 53.3492, lng: -6.2688, photos: photos("dublin", ["01.jpg", "02.jpg", "03.jpg", "04.jpg"]) },
  { slug: "dusseldorf", name: "Dusseldorf", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 51.2245, lng: 6.7716, photos: [] },
  { slug: "florence", name: "Florence", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 43.765, lng: 11.24, photos: photos("florence", ["01.jpg", "02.jpg", "03.jpg"]) },
  { slug: "frankfurt", name: "Frankfurt", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 50.1208, lng: 8.6898, photos: [] },
  { slug: "gyumri", name: "Gyumri", country: "Armenia", flag: "🇦🇲", region: "Europe", lat: 40.7836, lng: 43.8458, photos: [] },
  { slug: "goteborg", name: "Göteborg", country: "Sweden", flag: "🇸🇪", region: "Europe", lat: 57.7006, lng: 11.9738, photos: photos("gothenburg", ["01.jpeg"]) },
  { slug: "hamburg", name: "Hamburg", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 53.5676, lng: 10.0003, photos: [] },
  { slug: "helsinki", name: "Helsinki", country: "Finland", flag: "🏳️", region: "Europe", lat: 60.1665, lng: 24.9653, photos: [] },
  { slug: "kosice", name: "Kosice", country: "Slovakia", flag: "🇸🇰", region: "Europe", lat: 48.729, lng: 21.256, photos: [] },
  { slug: "kyiv", name: "Kyiv", country: "Ukraine", flag: "🇺🇦", region: "Europe", lat: 50.4615, lng: 30.4135, photos: photos("kyiv", ["01.jpg"]) },
  { slug: "las-palmas-de-gran-canaria", name: "Las Palmas de Gran Canaria", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 11.6418, lng: -19.925, photos: photos("gran-canaria", ["01.jpg"]) },
  { slug: "lisbon", name: "Lisbon", country: "Portugal", flag: "🇵🇹", region: "Europe", lat: 38.7476, lng: -9.1505, photos: photos("lisbon", ["01.jpeg", "02.jpeg", "03.jpg"]) },
  { slug: "london", name: "London", country: "United Kingdom", flag: "🇬🇧", region: "Europe", lat: 51.5214, lng: -0.2031, photos: [] },
  { slug: "luxembourg", name: "Luxembourg", country: "Luxembourg", flag: "🏳️", region: "Europe", lat: 49.6049, lng: 6.1303, photos: [] },
  { slug: "lviv", name: "Lviv", country: "Ukraine", flag: "🇺🇦", region: "Europe", lat: 49.8117, lng: 23.9832, photos: [] },
  { slug: "madrid", name: "Madrid", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 40.4462, lng: -3.6866, photos: [] },
  { slug: "manchester", name: "Manchester", country: "United Kingdom", flag: "🇬🇧", region: "Europe", lat: 53.4812, lng: -2.2443, photos: [] },
  { slug: "mechelen", name: "Mechelen", country: "Belgium", flag: "🇧🇪", region: "Europe", lat: 51.028, lng: 4.4793, photos: [] },
  { slug: "milan", name: "Milan", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 45.4868, lng: 9.2333, photos: [] },
  { slug: "monaco", name: "Monaco", country: "Monaco", flag: "🏳️", region: "Europe", lat: 43.7462, lng: 7.4332, photos: [] },
  { slug: "malaga", name: "Málaga", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 36.722, lng: -4.3786, photos: [] },

  // ── Middle East ──
  { slug: "alexandria", name: "Alexandria", country: "Egypt", flag: "🇪🇬", region: "Middle East", lat: 31.2186, lng: 29.9491, photos: [] },
  { slug: "almaty", name: "Almaty", country: "Kazakhstan", flag: "🇰🇿", region: "Middle East", lat: 43.2451, lng: 76.9505, photos: [] },
  { slug: "astana", name: "Astana", country: "Kazakhstan", flag: "🇰🇿", region: "Middle East", lat: 51.0931, lng: 71.4271, photos: photos("astana", ["01.jpg"]) },
  { slug: "beirut", name: "Beirut", country: "Lebanon", flag: "🇱🇧", region: "Middle East", lat: 33.8937, lng: 35.5156, photos: photos("beirut", ["01.jpeg"]) },
  { slug: "doha", name: "Doha", country: "Qatar", flag: "🇶🇦", region: "Middle East", lat: 25.3187, lng: 51.4953, photos: [] },
  { slug: "dubai", name: "Dubai", country: "UAE", flag: "🇦🇪", region: "Middle East", lat: 25.2245, lng: 55.2853, photos: photos("dubai", ["01.jpg"]) },
  { slug: "faryab", name: "Faryab", country: "Afghanistan", flag: "🇦🇫", region: "Middle East", lat: 36.2383, lng: 64.8644, photos: [] },
  { slug: "haifa", name: "Haifa", country: "Israel", flag: "🇮🇱", region: "Middle East", lat: 32.8207, lng: 34.9983, photos: photos("haifa", ["01.jpg"]) },
  { slug: "istanbul", name: "Istanbul", country: "Turkey", flag: "🇹🇷", region: "Middle East", lat: 40.9896, lng: 29.0262, photos: [] },
  { slug: "kabul", name: "Kabul", country: "Afghanistan", flag: "🇦🇫", region: "Middle East", lat: 34.5408, lng: 69.1672, photos: [] },
  { slug: "karachi", name: "Karachi", country: "Pakistan", flag: "🇵🇰", region: "Middle East", lat: 24.8753, lng: 67.0951, photos: [] },
  { slug: "limassol", name: "Limassol", country: "Cyprus", flag: "🇨🇾", region: "Middle East", lat: 34.6766, lng: 33.0431, photos: [] },
  { slug: "mazar-e-sharif", name: "Mazar-e-Sharif", country: "Afghanistan", flag: "🇦🇫", region: "Middle East", lat: 36.7092, lng: 67.111, photos: [] },

  // ── Oceania ──
  { slug: "brisbane", name: "Brisbane", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -27.4624, lng: 153.0362, photos: photos("brisbane", ["01.jpg"]) },
  { slug: "christchurch", name: "Christchurch", country: "New Zealand", flag: "🇳🇿", region: "Oceania", lat: -43.5232, lng: 172.5845, photos: [] },
  { slug: "jakarta", name: "Jakarta", country: "Indonesia", flag: "🇮🇩", region: "Oceania", lat: -6.2438, lng: 106.7919, photos: photos("jakarta", ["01.jpg"]) },
  { slug: "melbourne", name: "Melbourne", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -37.827, lng: 144.9932, photos: photos("melbourne", ["01.jpg"]) },

];

// ─── Lookup Helpers ───

const manifestBySlug = new Map(cityManifest.map((c) => [c.slug, c]));
const manifestByName = new Map(cityManifest.map((c) => [c.name.toLowerCase(), c]));

export function getCityBySlug(slug: string): CityEntry | undefined {
  return manifestBySlug.get(slug);
}

export function getCityByName(name: string): CityEntry | undefined {
  return manifestByName.get(name.toLowerCase());
}

export function getCitiesByRegion(region: CityEntry["region"]): CityEntry[] {
  return cityManifest.filter((c) => c.region === region);
}

export function getRegions(): CityEntry["region"][] {
  return [...new Set(cityManifest.map((c) => c.region))];
}

export function hasPhotos(city: CityEntry): boolean {
  return city.photos.length > 0;
}

export const totalCityCount = cityManifest.length;

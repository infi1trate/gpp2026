import { useState, useMemo, useCallback } from "react";
import { Search, MapPin, Globe } from "lucide-react";
import { motion } from "framer-motion";

const allCities = [
  { name: "Abeokuta", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 7.16, lng: 3.35 },
  { name: "Accra", country: "Ghana", flag: "🇬🇭", region: "Africa", lat: 5.56, lng: -0.19 },
  { name: "Addis Ababa", country: "Ethiopia", flag: "🇪🇹", region: "Africa", lat: 9.02, lng: 38.75 },
  { name: "Ahmedabad", country: "India", flag: "🇮🇳", region: "Asia", lat: 23.02, lng: 72.57 },
  { name: "Amsterdam", country: "Netherlands", flag: "🇳🇱", region: "Europe", lat: 52.37, lng: 4.9 },
  { name: "Athens", country: "Greece", flag: "🇬🇷", region: "Europe", lat: 37.98, lng: 23.73 },
  { name: "Atlanta", country: "USA", flag: "🇺🇸", region: "Americas", lat: 33.75, lng: -84.39 },
  { name: "Austin", country: "USA", flag: "🇺🇸", region: "Americas", lat: 30.27, lng: -97.74 },
  { name: "Bali", country: "Indonesia", flag: "🇮🇩", region: "Asia", lat: -8.34, lng: 115.09 },
  { name: "Baltimore", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.29, lng: -76.61 },
  { name: "Bangalore", country: "India", flag: "🇮🇳", region: "Asia", lat: 12.97, lng: 77.59 },
  { name: "Bangkok", country: "Thailand", flag: "🇹🇭", region: "Asia", lat: 13.76, lng: 100.5 },
  { name: "Barcelona", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 41.39, lng: 2.17 },
  { name: "Berlin", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 52.52, lng: 13.41 },
  { name: "Bogota", country: "Colombia", flag: "🇨🇴", region: "Americas", lat: 4.71, lng: -74.07 },
  { name: "Boston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.36, lng: -71.06 },
  { name: "Brussels", country: "Belgium", flag: "🇧🇪", region: "Europe", lat: 50.85, lng: 4.35 },
  { name: "Budapest", country: "Hungary", flag: "🇭🇺", region: "Europe", lat: 47.5, lng: 19.04 },
  { name: "Buenos Aires", country: "Argentina", flag: "🇦🇷", region: "Americas", lat: -34.6, lng: -58.38 },
  { name: "Cairo", country: "Egypt", flag: "🇪🇬", region: "Africa", lat: 30.04, lng: 31.24 },
  { name: "Cape Town", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -33.92, lng: 18.42 },
  { name: "Chicago", country: "USA", flag: "🇺🇸", region: "Americas", lat: 41.88, lng: -87.63 },
  { name: "Copenhagen", country: "Denmark", flag: "🇩🇰", region: "Europe", lat: 55.68, lng: 12.57 },
  { name: "Dallas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 32.78, lng: -96.8 },
  { name: "Denver", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.74, lng: -104.99 },
  { name: "Detroit", country: "USA", flag: "🇺🇸", region: "Americas", lat: 42.33, lng: -83.05 },
  { name: "Dubai", country: "UAE", flag: "🇦🇪", region: "Asia", lat: 25.2, lng: 55.27 },
  { name: "Dublin", country: "Ireland", flag: "🇮🇪", region: "Europe", lat: 53.35, lng: -6.26 },
  { name: "Hong Kong", country: "China", flag: "🇭🇰", region: "Asia", lat: 22.32, lng: 114.17 },
  { name: "Houston", country: "USA", flag: "🇺🇸", region: "Americas", lat: 29.76, lng: -95.37 },
  { name: "Istanbul", country: "Turkey", flag: "🇹🇷", region: "Europe", lat: 41.01, lng: 28.98 },
  { name: "Jakarta", country: "Indonesia", flag: "🇮🇩", region: "Asia", lat: -6.21, lng: 106.85 },
  { name: "Johannesburg", country: "South Africa", flag: "🇿🇦", region: "Africa", lat: -26.2, lng: 28.05 },
  { name: "Karachi", country: "Pakistan", flag: "🇵🇰", region: "Asia", lat: 24.86, lng: 67.01 },
  { name: "Lagos", country: "Nigeria", flag: "🇳🇬", region: "Africa", lat: 6.52, lng: 3.38 },
  { name: "Las Vegas", country: "USA", flag: "🇺🇸", region: "Americas", lat: 36.17, lng: -115.14 },
  { name: "Lima", country: "Peru", flag: "🇵🇪", region: "Americas", lat: -12.05, lng: -77.04 },
  { name: "Lisbon", country: "Portugal", flag: "🇵🇹", region: "Europe", lat: 38.72, lng: -9.14 },
  { name: "London", country: "UK", flag: "🇬🇧", region: "Europe", lat: 51.51, lng: -0.13 },
  { name: "Los Angeles", country: "USA", flag: "🇺🇸", region: "Americas", lat: 34.05, lng: -118.24 },
  { name: "Madrid", country: "Spain", flag: "🇪🇸", region: "Europe", lat: 40.42, lng: -3.7 },
  { name: "Manila", country: "Philippines", flag: "🇵🇭", region: "Asia", lat: 14.6, lng: 120.98 },
  { name: "Melbourne", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -37.81, lng: 144.96 },
  { name: "Mexico City", country: "Mexico", flag: "🇲🇽", region: "Americas", lat: 19.43, lng: -99.13 },
  { name: "Miami", country: "USA", flag: "🇺🇸", region: "Americas", lat: 25.76, lng: -80.19 },
  { name: "Milan", country: "Italy", flag: "🇮🇹", region: "Europe", lat: 45.46, lng: 9.19 },
  { name: "Montreal", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 45.5, lng: -73.57 },
  { name: "Mumbai", country: "India", flag: "🇮🇳", region: "Asia", lat: 19.08, lng: 72.88 },
  { name: "Munich", country: "Germany", flag: "🇩🇪", region: "Europe", lat: 48.14, lng: 11.58 },
  { name: "Nairobi", country: "Kenya", flag: "🇰🇪", region: "Africa", lat: -1.29, lng: 36.82 },
  { name: "Nashville", country: "USA", flag: "🇺🇸", region: "Americas", lat: 36.16, lng: -86.78 },
  { name: "New York City", country: "USA", flag: "🇺🇸", region: "Americas", lat: 40.71, lng: -74.01 },
  { name: "Oslo", country: "Norway", flag: "🇳🇴", region: "Europe", lat: 59.91, lng: 10.75 },
  { name: "Paris", country: "France", flag: "🇫🇷", region: "Europe", lat: 48.86, lng: 2.35 },
  { name: "Philadelphia", country: "USA", flag: "🇺🇸", region: "Americas", lat: 39.95, lng: -75.17 },
  { name: "Portland", country: "USA", flag: "🇺🇸", region: "Americas", lat: 45.52, lng: -122.68 },
  { name: "Prague", country: "Czech Republic", flag: "🇨🇿", region: "Europe", lat: 50.08, lng: 14.44 },
  { name: "Rio de Janeiro", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -22.91, lng: -43.17 },
  { name: "San Francisco", country: "USA", flag: "🇺🇸", region: "Americas", lat: 37.77, lng: -122.42 },
  { name: "Santiago", country: "Chile", flag: "🇨🇱", region: "Americas", lat: -33.45, lng: -70.67 },
  { name: "São Paulo", country: "Brazil", flag: "🇧🇷", region: "Americas", lat: -23.55, lng: -46.63 },
  { name: "Seattle", country: "USA", flag: "🇺🇸", region: "Americas", lat: 47.61, lng: -122.33 },
  { name: "Seoul", country: "Korea", flag: "🇰🇷", region: "Asia", lat: 37.57, lng: 126.98 },
  { name: "Singapore", country: "Singapore", flag: "🇸🇬", region: "Asia", lat: 1.35, lng: 103.82 },
  { name: "Stockholm", country: "Sweden", flag: "🇸🇪", region: "Europe", lat: 59.33, lng: 18.07 },
  { name: "Sydney", country: "Australia", flag: "🇦🇺", region: "Oceania", lat: -33.87, lng: 151.21 },
  { name: "Taipei", country: "Taiwan", flag: "🇹🇼", region: "Asia", lat: 25.03, lng: 121.57 },
  { name: "Tel Aviv", country: "Israel", flag: "🇮🇱", region: "Asia", lat: 32.09, lng: 34.78 },
  { name: "Tokyo", country: "Japan", flag: "🇯🇵", region: "Asia", lat: 35.68, lng: 139.69 },
  { name: "Toronto", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 43.65, lng: -79.38 },
  { name: "Vancouver", country: "Canada", flag: "🇨🇦", region: "Americas", lat: 49.28, lng: -123.12 },
  { name: "Vienna", country: "Austria", flag: "🇦🇹", region: "Europe", lat: 48.21, lng: 16.37 },
  { name: "Warsaw", country: "Poland", flag: "🇵🇱", region: "Europe", lat: 52.23, lng: 21.01 },
  { name: "Zurich", country: "Switzerland", flag: "🇨🇭", region: "Europe", lat: 47.38, lng: 8.54 },
];

const regions = ["All", "Americas", "Europe", "Asia", "Africa", "Oceania"];

const BASE_MAP_URL =
  "https://www.google.com/maps/d/u/0/embed?mid=1ixyD2QbCZcz9IdK2gFKCNCz92hDDzEA";

const CityFinder = () => {
  const [search, setSearch] = useState("");
  const [activeRegion, setActiveRegion] = useState("All");
  const [mapSrc, setMapSrc] = useState(`${BASE_MAP_URL}&ll=20,10&z=2`);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let results = allCities;
    if (activeRegion !== "All") {
      results = results.filter((c) => c.region === activeRegion);
    }
    if (search) {
      const q = search.toLowerCase();
      results = results.filter(
        (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
      );
    }
    return results;
  }, [search, activeRegion]);

  const handleCityClick = useCallback((city: (typeof allCities)[0]) => {
    setSelectedCity(city.name);
    setMapSrc(`${BASE_MAP_URL}&ll=${city.lat},${city.lng}&z=10`);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedCity(null);
    setSearch("");
    setActiveRegion("All");
    setMapSrc(`${BASE_MAP_URL}&ll=20,10&z=2`);
  }, []);

  return (
    <section id="cities" className="py-24">
      <div className="container mx-auto px-6">
        {/* Unified container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-6xl mx-auto bg-card/60 backdrop-blur-md rounded-[2rem] border border-border/40 shadow-2xl overflow-hidden"
        >
          {/* Header area */}
          <div className="px-6 md:px-10 pt-10 pb-6 text-center">
            <div className="flex items-center gap-2 justify-center mb-3">
              <Globe className="w-5 h-5 text-primary" />
              <span className="font-hub text-xs uppercase tracking-[0.2em] text-primary font-medium">Find Your Party</span>
            </div>
            <h2 className="font-hub-display text-4xl md:text-6xl text-foreground mb-2">
              The Global Party Map
            </h2>
            <p className="font-body text-base md:text-lg text-muted-foreground max-w-lg mx-auto">
              Pizza is traveling to <span className="font-semibold text-primary">500+ cities</span> — find yours
            </p>
          </div>

          {/* Search + filters */}
          <div className="px-6 md:px-10 pb-6">
            <div className="max-w-md mx-auto mb-4 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search your city..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setSelectedCity(null); }}
                className="w-full pl-12 pr-4 py-3 rounded-full bg-background/60 border border-border/60 font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            {/* Region filter chips */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {regions.map((region) => (
                <button
                  key={region}
                  onClick={() => { setActiveRegion(region); setSelectedCity(null); }}
                  className={`px-4 py-1.5 rounded-full font-hub text-xs tracking-wider uppercase transition-all ${
                    activeRegion === region
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "bg-background/40 text-muted-foreground hover:bg-background/70 hover:text-foreground border border-border/40"
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* Map */}
          <div className="px-4 md:px-8 pb-2">
            <div className="relative rounded-2xl overflow-hidden shadow-lg border border-border/30">
              <div className="aspect-[16/9] md:aspect-[2.4/1] overflow-hidden relative">
                <iframe
                  src={mapSrc}
                  className="w-full absolute left-0 right-0"
                  style={{ border: 0, top: "-30px", height: "calc(100% + 30px)" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Global Pizza Party Map"
                />
                {/* Cover the Google My Maps banner */}
                <div className="absolute top-0 left-0 right-0 h-[34px] z-10 rounded-t-2xl" style={{ background: "#aad3df" }} />
              </div>

              <div className="absolute inset-0 pointer-events-none rounded-2xl ring-1 ring-inset ring-foreground/5" />

              {selectedCity && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-4 left-4 bg-card/95 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg flex items-center gap-2 cursor-pointer border border-border z-20"
                  onClick={handleReset}
                >
                  <MapPin className="w-4 h-4 text-primary" />
                  <span className="font-display font-bold text-sm text-foreground">{selectedCity}</span>
                  <span className="text-xs text-muted-foreground ml-1">✕</span>
                </motion.div>
              )}
            </div>
          </div>

          {/* City grid */}
          <div className="px-4 md:px-8 py-6">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 max-h-[280px] overflow-y-auto pr-1 scrollbar-thin">
              {filtered.map((city, i) => (
                <motion.button
                  key={city.name}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 18) * 0.015 }}
                  whileHover={{ y: -4, scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleCityClick(city)}
                  className={`group flex flex-col items-center rounded-xl p-3 transition-all cursor-pointer border ${
                    selectedCity === city.name
                      ? "bg-primary/15 border-primary shadow-md"
                      : "bg-background/30 border-transparent hover:border-border/60 hover:bg-background/60 hover:shadow-sm"
                  }`}
                >
                  <span className="text-xl mb-0.5 group-hover:scale-110 transition-transform">{city.flag}</span>
                  <span className="font-display font-bold text-xs text-foreground leading-tight text-center">
                    {city.name}
                  </span>
                  <span className="font-body text-[9px] text-muted-foreground uppercase tracking-wider mt-0.5">
                    {city.country}
                  </span>
                </motion.button>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-10 font-body text-muted-foreground">
                  No cities found. Try a different search!
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CityFinder;

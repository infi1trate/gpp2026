import { useState, useMemo, useCallback } from "react";
import { Search, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const allCities = [
  { name: "Abeokuta", country: "Nigeria", lat: 7.16, lng: 3.35 },
  { name: "Accra", country: "Ghana", lat: 5.56, lng: -0.19 },
  { name: "Addis Ababa", country: "Ethiopia", lat: 9.02, lng: 38.75 },
  { name: "Ahmedabad", country: "India", lat: 23.02, lng: 72.57 },
  { name: "Amsterdam", country: "Netherlands", lat: 52.37, lng: 4.9 },
  { name: "Athens", country: "Greece", lat: 37.98, lng: 23.73 },
  { name: "Atlanta", country: "USA", lat: 33.75, lng: -84.39 },
  { name: "Austin", country: "USA", lat: 30.27, lng: -97.74 },
  { name: "Bali", country: "Indonesia", lat: -8.34, lng: 115.09 },
  { name: "Baltimore", country: "USA", lat: 39.29, lng: -76.61 },
  { name: "Bangalore", country: "India", lat: 12.97, lng: 77.59 },
  { name: "Bangkok", country: "Thailand", lat: 13.76, lng: 100.5 },
  { name: "Barcelona", country: "Spain", lat: 41.39, lng: 2.17 },
  { name: "Berlin", country: "Germany", lat: 52.52, lng: 13.41 },
  { name: "Bogota", country: "Colombia", lat: 4.71, lng: -74.07 },
  { name: "Boston", country: "USA", lat: 42.36, lng: -71.06 },
  { name: "Brussels", country: "Belgium", lat: 50.85, lng: 4.35 },
  { name: "Budapest", country: "Hungary", lat: 47.5, lng: 19.04 },
  { name: "Buenos Aires", country: "Argentina", lat: -34.6, lng: -58.38 },
  { name: "Cairo", country: "Egypt", lat: 30.04, lng: 31.24 },
  { name: "Cape Town", country: "South Africa", lat: -33.92, lng: 18.42 },
  { name: "Chicago", country: "USA", lat: 41.88, lng: -87.63 },
  { name: "Copenhagen", country: "Denmark", lat: 55.68, lng: 12.57 },
  { name: "Dallas", country: "USA", lat: 32.78, lng: -96.8 },
  { name: "Denver", country: "USA", lat: 39.74, lng: -104.99 },
  { name: "Detroit", country: "USA", lat: 42.33, lng: -83.05 },
  { name: "Dubai", country: "UAE", lat: 25.2, lng: 55.27 },
  { name: "Dublin", country: "Ireland", lat: 53.35, lng: -6.26 },
  { name: "Hong Kong", country: "China", lat: 22.32, lng: 114.17 },
  { name: "Houston", country: "USA", lat: 29.76, lng: -95.37 },
  { name: "Istanbul", country: "Turkey", lat: 41.01, lng: 28.98 },
  { name: "Jakarta", country: "Indonesia", lat: -6.21, lng: 106.85 },
  { name: "Johannesburg", country: "South Africa", lat: -26.2, lng: 28.05 },
  { name: "Karachi", country: "Pakistan", lat: 24.86, lng: 67.01 },
  { name: "Lagos", country: "Nigeria", lat: 6.52, lng: 3.38 },
  { name: "Las Vegas", country: "USA", lat: 36.17, lng: -115.14 },
  { name: "Lima", country: "Peru", lat: -12.05, lng: -77.04 },
  { name: "Lisbon", country: "Portugal", lat: 38.72, lng: -9.14 },
  { name: "London", country: "UK", lat: 51.51, lng: -0.13 },
  { name: "Los Angeles", country: "USA", lat: 34.05, lng: -118.24 },
  { name: "Madrid", country: "Spain", lat: 40.42, lng: -3.7 },
  { name: "Manila", country: "Philippines", lat: 14.6, lng: 120.98 },
  { name: "Melbourne", country: "Australia", lat: -37.81, lng: 144.96 },
  { name: "Mexico City", country: "Mexico", lat: 19.43, lng: -99.13 },
  { name: "Miami", country: "USA", lat: 25.76, lng: -80.19 },
  { name: "Milan", country: "Italy", lat: 45.46, lng: 9.19 },
  { name: "Montreal", country: "Canada", lat: 45.5, lng: -73.57 },
  { name: "Mumbai", country: "India", lat: 19.08, lng: 72.88 },
  { name: "Munich", country: "Germany", lat: 48.14, lng: 11.58 },
  { name: "Nairobi", country: "Kenya", lat: -1.29, lng: 36.82 },
  { name: "Nashville", country: "USA", lat: 36.16, lng: -86.78 },
  { name: "New York City", country: "USA", lat: 40.71, lng: -74.01 },
  { name: "Oslo", country: "Norway", lat: 59.91, lng: 10.75 },
  { name: "Paris", country: "France", lat: 48.86, lng: 2.35 },
  { name: "Philadelphia", country: "USA", lat: 39.95, lng: -75.17 },
  { name: "Portland", country: "USA", lat: 45.52, lng: -122.68 },
  { name: "Prague", country: "Czech Republic", lat: 50.08, lng: 14.44 },
  { name: "Rio de Janeiro", country: "Brazil", lat: -22.91, lng: -43.17 },
  { name: "San Francisco", country: "USA", lat: 37.77, lng: -122.42 },
  { name: "Santiago", country: "Chile", lat: -33.45, lng: -70.67 },
  { name: "São Paulo", country: "Brazil", lat: -23.55, lng: -46.63 },
  { name: "Seattle", country: "USA", lat: 47.61, lng: -122.33 },
  { name: "Seoul", country: "Korea", lat: 37.57, lng: 126.98 },
  { name: "Singapore", country: "Singapore", lat: 1.35, lng: 103.82 },
  { name: "Stockholm", country: "Sweden", lat: 59.33, lng: 18.07 },
  { name: "Sydney", country: "Australia", lat: -33.87, lng: 151.21 },
  { name: "Taipei", country: "Taiwan", lat: 25.03, lng: 121.57 },
  { name: "Tel Aviv", country: "Israel", lat: 32.09, lng: 34.78 },
  { name: "Tokyo", country: "Japan", lat: 35.68, lng: 139.69 },
  { name: "Toronto", country: "Canada", lat: 43.65, lng: -79.38 },
  { name: "Vancouver", country: "Canada", lat: 49.28, lng: -123.12 },
  { name: "Vienna", country: "Austria", lat: 48.21, lng: 16.37 },
  { name: "Warsaw", country: "Poland", lat: 52.23, lng: 21.01 },
  { name: "Zurich", country: "Switzerland", lat: 47.38, lng: 8.54 },
];

const BASE_MAP_URL =
  "https://www.google.com/maps/d/u/0/embed?mid=1ixyD2QbCZcz9IdK2gFKCNCz92hDDzEA";

const CityFinder = () => {
  const [search, setSearch] = useState("");
  const [mapSrc, setMapSrc] = useState(
    `${BASE_MAP_URL}&ll=20,10&z=2`
  );
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search) return allCities;
    const q = search.toLowerCase();
    return allCities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [search]);

  const handleCityClick = useCallback(
    (city: (typeof allCities)[0]) => {
      setSelectedCity(city.name);
      setMapSrc(
        `${BASE_MAP_URL}&ll=${city.lat},${city.lng}&z=10`
      );
    },
    []
  );

  const handleReset = useCallback(() => {
    setSelectedCity(null);
    setSearch("");
    setMapSrc(`${BASE_MAP_URL}&ll=20,10&z=2`);
  }, []);

  return (
    <section id="cities" className="py-20">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="font-hub-display text-4xl md:text-5xl text-foreground mb-3">
            Find Your Pizza Party 🎉
          </h2>
          <p className="font-body text-lg text-foreground/60">
            Coming May 22, 2026 to a city near you
          </p>
        </motion.div>

        {/* Map + Search layout */}
        <div className="max-w-6xl mx-auto">
          {/* Search bar */}
          <div className="max-w-md mx-auto mb-6 relative z-10">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search your city..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedCity(null);
              }}
              className="w-full pl-12 pr-4 py-4 rounded-full bg-secondary border-2 border-border font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-md"
            />
          </div>

          {/* Map embed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-secondary mb-8"
          >
            <div className="aspect-[16/9] md:aspect-[2.2/1]">
              <iframe
                src={mapSrc}
                className="w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Global Pizza Party Map"
              />
            </div>

            {/* Overlay gradient for polish */}
            <div className="absolute inset-0 pointer-events-none rounded-3xl ring-1 ring-inset ring-foreground/5" />

            {/* Selected city badge */}
            {selectedCity && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-4 left-4 bg-secondary/95 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg flex items-center gap-2 cursor-pointer border border-border"
                onClick={handleReset}
              >
                <MapPin className="w-4 h-4 text-primary" />
                <span className="font-display font-bold text-sm text-foreground">
                  {selectedCity}
                </span>
                <span className="text-xs text-muted-foreground">✕</span>
              </motion.div>
            )}
          </motion.div>

          {/* City grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-[320px] overflow-y-auto pr-2">
            {filtered.map((city, i) => (
              <motion.button
                key={city.name}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 12) * 0.02 }}
                whileHover={{ y: -4, scale: 1.03 }}
                onClick={() => handleCityClick(city)}
                className={`flex flex-col items-center rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all cursor-pointer border ${
                  selectedCity === city.name
                    ? "bg-primary/10 border-primary shadow-md"
                    : "bg-secondary border-border/50"
                }`}
              >
                <span className="text-xl mb-1">🍕</span>
                <span className="font-display font-bold text-sm text-foreground leading-tight">
                  {city.name}
                </span>
                <span className="font-body text-xs text-muted-foreground">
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
      </div>
    </section>
  );
};

export default CityFinder;

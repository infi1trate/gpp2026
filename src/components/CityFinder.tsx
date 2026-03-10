import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { motion } from "framer-motion";

const allCities = [
  { name: "Abeokuta", country: "Nigeria" }, { name: "Accra", country: "Ghana" },
  { name: "Addis Ababa", country: "Ethiopia" }, { name: "Ahmedabad", country: "India" },
  { name: "Amsterdam", country: "Netherlands" }, { name: "Athens", country: "Greece" },
  { name: "Atlanta", country: "USA" }, { name: "Austin", country: "USA" },
  { name: "Bali", country: "Indonesia" }, { name: "Baltimore", country: "USA" },
  { name: "Bangalore", country: "India" }, { name: "Bangkok", country: "Thailand" },
  { name: "Barcelona", country: "Spain" }, { name: "Berlin", country: "Germany" },
  { name: "Bogota", country: "Colombia" }, { name: "Boston", country: "USA" },
  { name: "Brussels", country: "Belgium" }, { name: "Budapest", country: "Hungary" },
  { name: "Buenos Aires", country: "Argentina" }, { name: "Cairo", country: "Egypt" },
  { name: "Cape Town", country: "South Africa" }, { name: "Chicago", country: "USA" },
  { name: "Copenhagen", country: "Denmark" }, { name: "Dallas", country: "USA" },
  { name: "Denver", country: "USA" }, { name: "Detroit", country: "USA" },
  { name: "Dubai", country: "UAE" }, { name: "Dublin", country: "Ireland" },
  { name: "Hong Kong", country: "China" }, { name: "Houston", country: "USA" },
  { name: "Istanbul", country: "Turkey" }, { name: "Jakarta", country: "Indonesia" },
  { name: "Johannesburg", country: "South Africa" }, { name: "Karachi", country: "Pakistan" },
  { name: "Lagos", country: "Nigeria" }, { name: "Las Vegas", country: "USA" },
  { name: "Lima", country: "Peru" }, { name: "Lisbon", country: "Portugal" },
  { name: "London", country: "UK" }, { name: "Los Angeles", country: "USA" },
  { name: "Madrid", country: "Spain" }, { name: "Manila", country: "Philippines" },
  { name: "Melbourne", country: "Australia" }, { name: "Mexico City", country: "Mexico" },
  { name: "Miami", country: "USA" }, { name: "Milan", country: "Italy" },
  { name: "Montreal", country: "Canada" }, { name: "Mumbai", country: "India" },
  { name: "Munich", country: "Germany" }, { name: "Nairobi", country: "Kenya" },
  { name: "Nashville", country: "USA" }, { name: "New York City", country: "USA" },
  { name: "Oslo", country: "Norway" }, { name: "Paris", country: "France" },
  { name: "Philadelphia", country: "USA" }, { name: "Portland", country: "USA" },
  { name: "Prague", country: "Czech Republic" }, { name: "Rio de Janeiro", country: "Brazil" },
  { name: "San Francisco", country: "USA" }, { name: "Santiago", country: "Chile" },
  { name: "São Paulo", country: "Brazil" }, { name: "Seattle", country: "USA" },
  { name: "Seoul", country: "Korea" }, { name: "Singapore", country: "Singapore" },
  { name: "Stockholm", country: "Sweden" }, { name: "Sydney", country: "Australia" },
  { name: "Taipei", country: "Taiwan" }, { name: "Tel Aviv", country: "Israel" },
  { name: "Tokyo", country: "Japan" }, { name: "Toronto", country: "Canada" },
  { name: "Vancouver", country: "Canada" }, { name: "Vienna", country: "Austria" },
  { name: "Warsaw", country: "Poland" }, { name: "Zurich", country: "Switzerland" },
];

const CityFinder = () => {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return allCities;
    const q = search.toLowerCase();
    return allCities.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <section id="cities" className="py-28">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-hub-display text-4xl md:text-5xl text-foreground mb-4">
            Find Your Pizza Party 🎉
          </h2>
          <p className="font-body text-lg text-foreground/60">
            Coming May 22, 2026 to a city near you
          </p>
        </motion.div>

        <div className="max-w-md mx-auto mb-12 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search your city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 rounded-full bg-secondary border-2 border-border font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
          />
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-h-[560px] overflow-y-auto pr-2">
          {filtered.map((city, i) => (
            <motion.a
              key={city.name}
              href="#"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 10) * 0.03 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="flex flex-col items-center bg-secondary rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all cursor-pointer border border-border/50"
            >
              <span className="text-2xl mb-2">🍕</span>
              <span className="font-display font-bold text-sm text-foreground">
                {city.name}
              </span>
              <span className="font-body text-xs text-muted-foreground">{city.country}</span>
            </motion.a>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-12 font-body text-muted-foreground">
              No cities found. Try a different search!
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CityFinder;

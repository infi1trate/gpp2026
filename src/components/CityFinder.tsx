import { useState, useMemo, useCallback } from "react";
import { Search, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { cityManifest, getRegions, type CityEntry } from "@/data/cityManifest";
import CityModal from "./globe/CityModal";

const allCities = cityManifest;
const regions = ["All", ...getRegions()];

const CityFinder = () => {
  const [search, setSearch] = useState("");
  const [activeRegion, setActiveRegion] = useState("All");
  const [selectedCity, setSelectedCity] = useState<CityEntry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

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

  const handleCityClick = useCallback((city: CityEntry) => {
    setSelectedCity(city);
    setModalOpen(true);
  }, []);

  return (
    <section id="cities" className="py-16 md:py-20">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="font-hub-display text-3xl md:text-4xl text-foreground mb-2">
            Browse All Cities
          </h2>
          <p className="font-body text-sm md:text-base text-muted-foreground max-w-md mx-auto">
            <span className="font-semibold text-primary">{allCities.length}</span> cities hosting pizza parties worldwide
          </p>
        </motion.div>

        {/* Search + filters */}
        <div className="max-w-2xl mx-auto mb-8 space-y-4">
          <div className="relative max-w-sm mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search city or country…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-full text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none transition-all"
              style={{
                background: "hsla(0, 0%, 100%, 0.5)",
                border: "1.5px solid hsl(var(--border) / 0.5)",
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`px-3.5 py-1.5 rounded-full font-hub text-[10px] tracking-wider uppercase transition-all ${
                  activeRegion === region
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-card/60"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* City grid */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1.5 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin">
            {filtered.map((city, i) => (
              <motion.button
                key={city.slug}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 24) * 0.01 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleCityClick(city)}
                className="group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all cursor-pointer"
                style={{
                  background: "hsla(0, 0%, 100%, 0.25)",
                  border: "1px solid transparent",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "hsla(0, 0%, 100%, 0.55)";
                  (e.currentTarget as HTMLElement).style.borderColor = "hsl(var(--border) / 0.4)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = "hsla(0, 0%, 100%, 0.25)";
                  (e.currentTarget as HTMLElement).style.borderColor = "transparent";
                }}
              >
                <span className="text-base shrink-0">{city.flag}</span>
                <div className="min-w-0 flex-1">
                  <span className="font-display font-bold text-xs text-foreground leading-tight block truncate">
                    {city.name}
                  </span>
                  <span className="font-body text-[9px] text-muted-foreground/70 uppercase tracking-wider">
                    {city.country}
                  </span>
                </div>
                {city.photos.length > 0 && (
                  <MapPin className="w-3 h-3 text-primary/50 shrink-0" />
                )}
              </motion.button>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center py-10 font-body text-muted-foreground text-sm">
                No cities found — try a different search!
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <CityModal
        city={selectedCity}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </section>
  );
};

export default CityFinder;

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
        {/* Module container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto rounded-3xl overflow-hidden"
          style={{
            background: "hsla(0, 0%, 100%, 0.4)",
            border: "1px solid hsl(var(--border) / 0.25)",
            boxShadow: "0 8px 40px hsla(220, 30%, 15%, 0.06), 0 2px 8px hsla(220, 30%, 15%, 0.03)",
          }}
        >
          {/* Header area */}
          <div className="px-6 md:px-10 pt-8 md:pt-10 pb-6">
            <div className="text-center mb-6">
              <span className="font-hub text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
                Explore the map
              </span>
              <h2 className="font-hub-display text-3xl md:text-4xl text-foreground mb-1.5">
                Browse All Cities
              </h2>
              <p className="font-body text-sm text-muted-foreground max-w-md mx-auto">
                <span className="font-semibold text-primary">{allCities.length}</span> cities hosting pizza parties worldwide
              </p>
            </div>

            {/* Search + filters */}
            <div className="max-w-md mx-auto mb-5">
              <div
                className="relative flex items-center rounded-full overflow-hidden transition-all duration-300"
                style={{
                  background: "hsla(0, 0%, 100%, 0.6)",
                  border: "1.5px solid hsl(var(--border) / 0.4)",
                  boxShadow: "0 2px 8px hsla(220, 30%, 15%, 0.04)",
                }}
              >
                <Search className="absolute left-4 w-4 h-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search city or country…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-transparent text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {regions.map((region) => (
                <button
                  key={region}
                  onClick={() => setActiveRegion(region)}
                  className={`px-4 py-1.5 rounded-full font-hub text-[10px] tracking-wider uppercase transition-all duration-200 ${
                    activeRegion === region
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  style={
                    activeRegion !== region
                      ? {
                          background: "hsla(0, 0%, 100%, 0.4)",
                          border: "1px solid hsl(var(--border) / 0.15)",
                        }
                      : undefined
                  }
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* City grid */}
          <div className="px-4 md:px-8 pb-6 md:pb-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-1.5 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
              {filtered.map((city, i) => (
                <motion.button
                  key={city.slug}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 24) * 0.01 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleCityClick(city)}
                  className="group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-200 cursor-pointer"
                  style={{
                    background: "hsla(0, 0%, 100%, 0.3)",
                    border: "1px solid transparent",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "hsla(0, 0%, 100%, 0.65)";
                    (e.currentTarget as HTMLElement).style.borderColor = "hsl(var(--border) / 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = "hsla(0, 0%, 100%, 0.3)";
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

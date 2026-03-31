import { useState, useMemo, useCallback } from "react";
import { Search, MapPin, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { cityManifest, getRegions } from "@/data/cityManifest";

const allCities = cityManifest;
const regions = ["All", ...getRegions()];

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

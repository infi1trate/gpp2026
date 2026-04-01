import { useState, useMemo, useCallback, useRef } from "react";
import { Search, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cityManifest, getRegions, type CityEntry } from "@/data/cityManifest";
import { useIsMobile } from "@/hooks/use-mobile";
import CityModal from "./globe/CityModal";

const allCities = cityManifest;
const regions = ["All", ...getRegions()];

/* Split cities into N roughly-equal lanes, shuffled for variety */
function buildLanes(cities: CityEntry[], laneCount: number): CityEntry[][] {
  const shuffled = [...cities].sort(() => Math.random() - 0.5);
  const lanes: CityEntry[][] = Array.from({ length: laneCount }, () => []);
  shuffled.forEach((c, i) => lanes[i % laneCount].push(c));
  return lanes;
}

const LANE_SPEEDS = [65, 50, 72, 45, 58];
const LANE_DIRECTIONS = [1, -1, 1, -1, 1];

const CityLane = ({
  cities,
  speed,
  direction,
  onCityClick,
}: {
  cities: CityEntry[];
  speed: number;
  direction: number;
  onCityClick: (city: CityEntry) => void;
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const doubled = [...cities, ...cities];

  return (
    <div
      className="relative overflow-hidden group/lane py-1 sm:py-1.5"
      style={{ maskImage: "linear-gradient(to right, transparent, black 5%, black 95%, transparent)" }}
    >
      <div
        ref={trackRef}
        className="flex gap-2 sm:gap-2.5 w-max group-hover/lane:[animation-play-state:paused]"
        style={{
          animation: `${direction > 0 ? "lane-scroll-left" : "lane-scroll-right"} ${speed}s ease-in-out infinite`,
        }}
      >
        {doubled.map((city, i) => (
          <button
            key={`${city.slug}-${i}`}
            onClick={() => onCityClick(city)}
            className="shrink-0 flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 sm:px-4 py-2 sm:py-2 min-h-[40px] sm:min-h-[36px] cursor-pointer transition-all duration-250 hover:scale-[1.05] hover:-translate-y-0.5 active:scale-95"
            style={{
              background: "hsla(0, 0%, 100%, 0.5)",
              border: "1px solid hsl(var(--border) / 0.12)",
              boxShadow: "0 1px 3px hsla(220, 30%, 15%, 0.025)",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.background = "hsla(0, 0%, 100%, 0.85)";
              el.style.borderColor = "hsl(var(--border) / 0.3)";
              el.style.boxShadow = "0 4px 14px hsla(220, 30%, 15%, 0.07)";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.background = "hsla(0, 0%, 100%, 0.5)";
              el.style.borderColor = "hsl(var(--border) / 0.12)";
              el.style.boxShadow = "0 1px 3px hsla(220, 30%, 15%, 0.025)";
            }}
          >
            <span className="text-sm leading-none">{city.flag}</span>
            <span className="font-display font-bold text-[11px] sm:text-xs text-foreground whitespace-nowrap leading-none">
              {city.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

const CityFinder = () => {
  const [search, setSearch] = useState("");
  const [activeRegion, setActiveRegion] = useState("All");
  const [selectedCity, setSelectedCity] = useState<CityEntry | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const isMobile = useIsMobile();

  const filtered = useMemo(() => {
    let results = allCities;
    if (activeRegion !== "All") {
      results = results.filter((c) => c.region === activeRegion);
    }
    return results;
  }, [activeRegion]);

  const searchResults = useMemo(() => {
    if (!search || search.length < 2) return [];
    const q = search.toLowerCase();
    return allCities
      .filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      .slice(0, 8);
  }, [search]);

  const laneCount = isMobile ? 3 : 5;
  const lanes = useMemo(() => buildLanes(filtered, laneCount), [filtered, laneCount]);

  const handleCityClick = useCallback((city: CityEntry) => {
    setSelectedCity(city);
    setModalOpen(true);
    setSearch("");
    setFocused(false);
  }, []);

  const showDropdown = focused && searchResults.length > 0;

  return (
    <section id="cities" className="py-14 sm:py-20 md:py-24">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <span className="font-hub text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
              Explore the map
            </span>
            <h2 className="font-hub-display text-2xl sm:text-3xl md:text-4xl text-foreground mb-1.5">
              Find Your Party
            </h2>
            <p className="font-body text-sm text-muted-foreground max-w-md mx-auto">
              <span className="font-semibold text-primary">{allCities.length}</span> cities hosting pizza parties worldwide
            </p>
          </div>

          {/* Search — larger on mobile */}
          <div className="relative max-w-lg mx-auto mb-5 sm:mb-5">
            <div
              className="relative flex items-center rounded-2xl sm:rounded-full overflow-hidden transition-all duration-300"
              style={{
                background: "hsla(0, 0%, 100%, 0.55)",
                border: focused
                  ? "1.5px solid hsl(var(--primary) / 0.4)"
                  : "1.5px solid hsl(var(--border) / 0.35)",
                boxShadow: focused
                  ? "0 6px 24px hsla(5, 85%, 50%, 0.08), 0 0 0 3px hsla(5, 85%, 50%, 0.05)"
                  : "0 2px 12px hsla(220, 30%, 15%, 0.05)",
              }}
            >
              <Search className="absolute left-4 sm:left-5 w-5 h-5 sm:w-5 sm:h-5 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Search city or country…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                className="w-full py-4 sm:py-3.5 bg-transparent text-base sm:text-sm font-body text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
                style={{ paddingLeft: "3rem", paddingRight: "1.25rem" }}
              />
            </div>

            {/* Search dropdown */}
            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-50"
                  style={{
                    background: "hsla(0, 0%, 100%, 0.95)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 12px 40px hsla(220, 30%, 15%, 0.12), 0 4px 12px hsla(220, 30%, 15%, 0.06)",
                    border: "1px solid hsl(var(--border) / 0.3)",
                  }}
                >
                  {searchResults.map((city) => (
                    <button
                      key={city.slug}
                      onMouseDown={() => handleCityClick(city)}
                      className="w-full flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-3 text-left transition-colors hover:bg-primary/5 active:bg-primary/10 group min-h-[48px] sm:min-h-[44px]"
                    >
                      <span className="text-lg">{city.flag}</span>
                      <div className="flex-1 min-w-0">
                        <span className="font-display font-bold text-sm text-foreground block truncate">
                          {city.name}
                        </span>
                        <span className="text-xs text-muted-foreground">{city.country}</span>
                      </div>
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Region filters — horizontally scrollable pills */}
          <div className="flex overflow-x-auto no-scrollbar items-center gap-2 mb-6 sm:mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:justify-center sm:gap-1.5">
            {regions.map((region) => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`shrink-0 px-4 py-2 sm:px-3.5 sm:py-1.5 rounded-full font-body text-[12px] sm:text-[11px] font-medium tracking-wide transition-all duration-200 min-h-[36px] sm:min-h-[32px] ${
                  activeRegion === region
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground/70 hover:text-foreground hover:bg-secondary/50"
                }`}
                style={
                  activeRegion === region
                    ? { border: "1px solid hsl(var(--primary) / 0.15)" }
                    : { border: "1px solid transparent" }
                }
              >
                {region}
              </button>
            ))}
          </div>

          {/* Scrolling lanes */}
          <div className="space-y-0.5 sm:space-y-1">
            {lanes.map((laneCities, i) => (
              <CityLane
                key={`${activeRegion}-${i}`}
                cities={laneCities}
                speed={LANE_SPEEDS[i]}
                direction={LANE_DIRECTIONS[i]}
                onCityClick={handleCityClick}
              />
            ))}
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

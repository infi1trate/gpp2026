import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Search, MapPin } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getRegions, type CityEntry } from "@/data/cityManifest";
import { useMergedCities } from "@/hooks/use-merged-cities";
import { getAllApiCitiesSync, subscribeRsvpEvents, preloadRsvpEvents } from "@/lib/rsvpEvents";
import { useIsMobile } from "@/hooks/use-mobile";
import CityCard from "./CityCard";
import CityLanes from "./CityLanes";
import CityGrid from "./CityGrid";
import CircleFlag from "@/components/ui/CircleFlag";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useImpression, track } from "@/lib/analytics";
import { useSearchFallback } from "@/hooks/use-search-fallback";
import { formatDistance } from "@/lib/geocode";
import { subscribeCityFinderSearch } from "@/lib/cityFinderBus";
import { expandQuery, matchesCity } from "@/lib/searchAliases";

const regions = ["All", ...getRegions()];

const CityFinder = () => {
  const [search, setSearch] = useState("");
  const [activeRegion, setActiveRegion] = useState("All");
  const [focused, setFocused] = useState(false);
  const isMobile = useIsMobile();
  const { setSelectedCitySlug } = usePizzaCounter();
  const sectionRef = useImpression("city_finder");
  const allCities = useMergedCities();
  const [approvedCount, setApprovedCount] = useState<number>(() => getAllApiCitiesSync()?.length ?? 0);

  useEffect(() => {
    preloadRsvpEvents();
    const update = () => setApprovedCount(getAllApiCitiesSync()?.length ?? 0);
    update();
    return subscribeRsvpEvents(update);
  }, []);

  const [cardCity, setCardCity] = useState<CityEntry | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Listen for hand-off from the hero search: pre-fill query + region, focus input.
  useEffect(() => {
    return subscribeCityFinderSearch(({ query, region }) => {
      setSearch(query);
      if (region) setActiveRegion(region);
      setFocused(true);
      // Focus the input on the next frame so the dropdown re-opens cleanly.
      requestAnimationFrame(() => inputRef.current?.focus());
      track("city_finder_search_handoff", { query, region: region ?? "All" });
    });
  }, []);

  const filtered = useMemo(() => {
    if (activeRegion === "All") return allCities;
    return allCities.filter((c) => c.region === activeRegion);
  }, [activeRegion, allCities]);



  const searchResults = useMemo(() => {
    if (!search || search.trim().length < 2) return [];
    const { tokens } = expandQuery(search);
    return allCities.filter((c) => matchesCity(c, tokens)).slice(0, 8);
  }, [search, allCities]);

  const trimmedSearch = search.trim();
  const fallbackEnabled = trimmedSearch.length >= 2 && searchResults.length === 0;
  const fallback = useSearchFallback(trimmedSearch, allCities, fallbackEnabled, 5);

  const handleCityClick = useCallback((city: CityEntry) => {
    track("city_card_open", { slug: city.slug, name: city.name, country: city.country, source: "city_finder" });
    setCardCity(city);
    setCardOpen(true);
    setSelectedCitySlug(city.slug);
    setSearch("");
    setFocused(false);
  }, [setSelectedCitySlug]);

  const showDropdown = focused && (searchResults.length > 0 || fallbackEnabled);

  return (
    <section ref={sectionRef} id="cities" className="py-14 sm:py-20 md:py-24 overflow-hidden">
      <div className="w-full max-w-5xl mx-auto px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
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
              <span className="font-semibold text-primary">{approvedCount || allCities.length}</span> cities hosting pizza parties worldwide
            </p>
          </div>

          {/* Search */}
          <div className="relative w-full max-w-lg mx-auto mb-5">
            <div
              className="pixel-input relative flex items-center overflow-hidden"
              style={{
                borderRadius: "var(--radius-control)",
                background: "hsl(var(--background))",
                border: focused
                  ? "2px solid hsl(var(--primary) / 0.55)"
                  : "2px solid hsl(var(--border))",
              }}
            >
              <Search className="absolute left-4 sm:left-5 w-5 h-5 text-muted-foreground pointer-events-none" />
              <input
                ref={inputRef}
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
                  className="pixel-pop absolute top-full left-0 right-0 mt-2 overflow-hidden z-50 border-2"
                  style={{
                    borderRadius: "var(--radius-control)",
                    background: "hsla(0, 0%, 100%, 0.97)",
                    backdropFilter: "blur(20px)",
                    borderColor: "hsl(var(--border))",
                  }}
                >
                  {searchResults.length > 0 && searchResults.map((city) => (
                    <button
                      key={city.slug}
                      onMouseDown={() => handleCityClick(city)}
                      className="w-full flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-3 text-left transition-colors hover:bg-primary/5 active:bg-primary/10 min-h-[48px] sm:min-h-[44px]"
                    >
                      <CircleFlag flag={city.flag} size={20} title={city.country} />
                      <div className="flex-1 min-w-0">
                        <span className="font-display font-bold text-sm text-foreground block truncate leading-tight">
                          {city.name}
                        </span>
                        <span className="text-xs text-muted-foreground leading-tight">{city.country}</span>
                      </div>
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                    </button>
                  ))}

                  {searchResults.length === 0 && fallback.status === "loading" && (
                    <div className="px-4 sm:px-5 py-4 text-xs font-body text-muted-foreground">
                      Looking for the closest parties…
                    </div>
                  )}

                  {searchResults.length === 0 && fallback.status === "failed" && (
                    <div className="px-4 sm:px-5 py-4 text-xs font-body text-muted-foreground">
                      We couldn't find that place. Try a nearby city or country.
                    </div>
                  )}

                  {searchResults.length === 0 && fallback.status === "ready" && fallback.results.length > 0 && (
                    <>
                      <div className="px-4 sm:px-5 pt-3 pb-2 text-[11px] font-body text-muted-foreground leading-snug">
                        No party listed in <span className="font-semibold text-foreground">{fallback.geocoded?.name}</span>
                        {fallback.geocoded?.admin1 ? `, ${fallback.geocoded.admin1}` : fallback.geocoded?.country ? `, ${fallback.geocoded.country}` : ""}
                        {" "}yet. Here are the closest ones.
                      </div>
                      {fallback.results.map((city) => (
                        <button
                          key={city.slug}
                          onMouseDown={() => handleCityClick(city)}
                          className="w-full flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-3 text-left transition-colors hover:bg-primary/5 active:bg-primary/10 min-h-[48px] sm:min-h-[44px]"
                        >
                          <CircleFlag flag={city.flag} size={20} title={city.country} />
                          <div className="flex-1 min-w-0">
                            <span className="font-display font-bold text-sm text-foreground block truncate leading-tight">
                              {city.name}
                            </span>
                            <span className="text-xs text-muted-foreground leading-tight truncate">
                              {city.country} · {formatDistance(city.distanceKm)} away
                            </span>
                          </div>
                          <span className="text-[10px] font-hub uppercase tracking-wider text-primary/70 shrink-0">
                            View party
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Region filters */}
          <div className="overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 mb-6 sm:mb-8">
            <div className="flex items-center gap-2 sm:flex-wrap sm:justify-center sm:gap-1.5 w-max sm:w-auto mx-auto">
              {regions.map((region) => (
                <button
                  key={region}
                  onClick={() => setActiveRegion(region)}
                  className={`shrink-0 px-4 py-2 sm:px-3.5 sm:py-1.5 rounded-[10px] font-body text-[12px] sm:text-[11px] font-bold uppercase tracking-[0.06em] transition-all duration-150 min-h-[40px] sm:min-h-[32px] ${
                    activeRegion === region
                      ? "pixel-chip bg-primary/15 text-primary border-2 border-primary/30"
                      : "text-muted-foreground/70 hover:text-foreground hover:bg-secondary/50 border-2 border-transparent"
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* City browser: grid on mobile, lanes on desktop */}
          {isMobile ? (
            <CityGrid cities={filtered} onCityClick={handleCityClick} />
          ) : (
            <CityLanes cities={filtered} onCityClick={handleCityClick} />
          )}
        </motion.div>
      </div>

      <CityCard
        city={cardCity}
        open={cardOpen}
        onClose={() => { setCardOpen(false); setSelectedCitySlug(null); }}
      />
    </section>
  );
};

export default CityFinder;

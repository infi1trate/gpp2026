import { useState, useMemo, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type CityEntry } from "@/data/cityManifest";
import { useMergedCities } from "@/hooks/use-merged-cities";
import CircleFlag from "@/components/ui/CircleFlag";
import { useSearchFallback } from "@/hooks/use-search-fallback";
import { formatDistance } from "@/lib/geocode";
import { expandQuery, matchesCity } from "@/lib/searchAliases";
import { setSearchActive } from "@/lib/searchActivity";

interface CitySearchProps {
  onSelectCity: (city: CityEntry) => void;
  /** When set, the dropdown shows "See all nearby parties" / "View all results"
   *  footers that hand the current query off to the lower CityFinder section. */
  onShowAllInFinder?: (query: string) => void;
  placeholder?: string;
}

const CitySearch = ({ onSelectCity, onShowAllInFinder, placeholder = "Search your city…" }: CitySearchProps) => {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cities = useMergedCities();

  const results = useMemo(() => {
    if (!query || query.trim().length < 2) return [];
    const { tokens } = expandQuery(query);
    return cities.filter((c) => matchesCity(c, tokens)).slice(0, 6);
  }, [query, cities]);

  const trimmed = query.trim();
  const fallbackEnabled = trimmed.length >= 2 && results.length === 0;
  const fallback = useSearchFallback(trimmed, cities, fallbackEnabled, 5);

  const showDropdown = focused && (results.length > 0 || fallbackEnabled);

  // Publish global "search active" flag so floating elements (falling pizza
  // boxes, hero bus) can fade out while results are visible. Resumes a few
  // seconds after the user blurs/clears (handled by searchActivity store).
  useEffect(() => {
    setSearchActive(showDropdown);
  }, [showDropdown]);
  useEffect(() => () => setSearchActive(false), []);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (city: CityEntry) => {
    onSelectCity(city);
    setQuery("");
    setFocused(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full max-w-sm">
      <div
        className="pixel-input relative flex items-center rounded-[14px] overflow-hidden"
        style={{
          background: "hsl(var(--background))",
          border: focused ? "2px solid hsl(var(--primary) / 0.55)" : "2px solid hsl(var(--border))",
        }}
      >
        <Search className="absolute left-4 w-4 h-4 text-muted-foreground pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          className="w-full pl-11 pr-4 py-3 bg-transparent text-sm font-body text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
        />
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="pixel-pop absolute top-full left-0 right-0 mt-2 rounded-[14px] overflow-hidden z-50 border-2"
            style={{
              background: "hsla(0, 0%, 100%, 0.97)",
              backdropFilter: "blur(20px)",
              borderColor: "hsl(var(--border))",
            }}
          >
            {results.length > 0 && results.map((city) => (
              <button
                key={city.slug}
                onClick={() => handleSelect(city)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5 group"
              >
                <CircleFlag flag={city.flag} size={20} title={city.country} />
                <div className="flex-1 min-w-0">
                  <span className="font-display font-bold text-sm text-foreground block truncate">
                    {city.name}
                  </span>
                  <span className="text-xs text-muted-foreground">{city.country}</span>
                </div>
                {city.photos.length > 0 && (
                  <span className="text-[10px] font-hub tracking-wider uppercase text-primary/60 shrink-0">
                    📸 Photos
                  </span>
                )}
              </button>
            ))}

            {results.length > 0 && onShowAllInFinder && (
              <button
                type="button"
                onClick={() => { onShowAllInFinder(trimmed); setFocused(false); }}
                className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left border-t border-border/60 bg-secondary/30 hover:bg-secondary/60 transition-colors"
              >
                <span className="text-[11px] font-hub uppercase tracking-[0.08em] text-foreground/70">
                  See all nearby parties
                </span>
                <span className="text-[11px] font-body text-primary">→</span>
              </button>
            )}

            {results.length === 0 && fallback.status === "loading" && (
              <div className="px-4 py-4 text-xs font-body text-muted-foreground">
                Looking for the closest parties…
              </div>
            )}

            {results.length === 0 && fallback.status === "failed" && (
              <div className="px-4 py-4 text-xs font-body text-muted-foreground">
                We couldn't find that place. Try a nearby city or country.
              </div>
            )}

            {results.length === 0 && fallback.status === "ready" && fallback.results.length > 0 && (
              <>
                <div className="px-4 pt-3 pb-1 text-xs font-body text-foreground/80 leading-snug">
                  No party listed in{" "}
                  <span className="font-semibold text-foreground">{fallback.geocoded?.name}</span>
                  {fallback.geocoded?.admin1 ? `, ${fallback.geocoded.admin1}` : fallback.geocoded?.country ? `, ${fallback.geocoded.country}` : ""}
                  {" "}yet.
                </div>
                <div className="px-4 pb-2 text-[11px] font-hub uppercase tracking-[0.08em] text-muted-foreground">
                  Closest parties nearby
                </div>
                {fallback.results.map((city) => (
                  <button
                    key={city.slug}
                    onClick={() => handleSelect(city)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5"
                  >
                    <CircleFlag flag={city.flag} size={20} title={city.country} />
                    <div className="flex-1 min-w-0">
                      <span className="font-display font-bold text-sm text-foreground block truncate">
                        {city.name}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {city.country} · {Number.isFinite(city.distanceKm) ? `${formatDistance(city.distanceKm)} away` : "Nearby"}
                      </span>
                    </div>
                    <span className="text-[10px] font-hub uppercase tracking-wider text-primary/70 shrink-0">
                      View party
                    </span>
                  </button>
                ))}
                {onShowAllInFinder && (
                  <button
                    type="button"
                    onClick={() => { onShowAllInFinder(trimmed); setFocused(false); }}
                    className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left border-t border-border/60 bg-secondary/30 hover:bg-secondary/60 transition-colors"
                  >
                    <span className="text-[11px] font-hub uppercase tracking-[0.08em] text-foreground/70">
                      Browse all parties
                    </span>
                    <span className="text-[11px] font-body text-primary">→</span>
                  </button>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CitySearch;

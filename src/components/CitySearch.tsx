import { useState, useMemo, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { type CityEntry } from "@/data/cityManifest";
import { useMergedCities } from "@/hooks/use-merged-cities";
import CircleFlag from "@/components/ui/CircleFlag";
import { useSearchFallback } from "@/hooks/use-search-fallback";
import { formatDistance } from "@/lib/geocode";

interface CitySearchProps {
  onSelectCity: (city: CityEntry) => void;
}

const CitySearch = ({ onSelectCity }: CitySearchProps) => {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const cities = useMergedCities();

  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    return cities
      .filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, cities]);

  const trimmed = query.trim();
  const fallbackEnabled = trimmed.length >= 2 && results.length === 0;
  const fallback = useSearchFallback(trimmed, cities, fallbackEnabled, 5);

  const showDropdown = focused && (results.length > 0 || fallbackEnabled);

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
          placeholder="Search your city…"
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
            {results.map((city) => (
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CitySearch;

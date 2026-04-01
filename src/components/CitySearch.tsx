import { useState, useMemo, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cityManifest, type CityEntry } from "@/data/cityManifest";

interface CitySearchProps {
  onSelectCity: (city: CityEntry) => void;
}

const CitySearch = ({ onSelectCity }: CitySearchProps) => {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    if (!query || query.length < 2) return [];
    const q = query.toLowerCase();
    return cityManifest
      .filter((c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query]);

  const showDropdown = focused && results.length > 0;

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
        className="relative flex items-center rounded-full overflow-hidden transition-all duration-300"
        style={{
          background: "hsla(0, 0%, 100%, 0.5)",
          border: focused ? "1.5px solid hsl(var(--primary) / 0.4)" : "1.5px solid hsl(var(--border) / 0.5)",
          boxShadow: focused
            ? "0 4px 20px hsla(5, 85%, 50%, 0.1), 0 0 0 3px hsla(5, 85%, 50%, 0.06)"
            : "0 2px 8px hsla(220, 30%, 15%, 0.04)",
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
            className="absolute top-full left-0 right-0 mt-2 rounded-2xl overflow-hidden z-50"
            style={{
              background: "hsla(0, 0%, 100%, 0.95)",
              backdropFilter: "blur(20px)",
              boxShadow: "0 12px 40px hsla(220, 30%, 15%, 0.12), 0 4px 12px hsla(220, 30%, 15%, 0.06)",
              border: "1px solid hsl(var(--border) / 0.3)",
            }}
          >
            {results.map((city) => (
              <button
                key={city.slug}
                onClick={() => handleSelect(city)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-primary/5 group"
              >
                <span className="text-lg">{city.flag}</span>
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

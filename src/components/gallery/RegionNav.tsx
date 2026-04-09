import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";

interface Props {
  regions: { id: string; label: string; photoCount: number }[];
  activeRegion: string | null;
  onRegionClick: (regionId: string) => void;
  /** All photos — used to derive country sub-filters */
  photos: GalleryPhoto[];
  onCountryClick?: (country: string) => void;
  activeCountry?: string | null;
}

/**
 * Region pill bar with expandable country sub-filters.
 * Sits directly below the hero for instant jump navigation.
 */
const RegionNav = ({
  regions,
  activeRegion,
  onRegionClick,
  photos,
  onCountryClick,
  activeCountry,
}: Props) => {
  const [expandedRegion, setExpandedRegion] = useState<string | null>(null);

  const countriesByRegion = useMemo(() => {
    const map = new Map<string, { name: string; flag: string; count: number }[]>();
    const seen = new Map<string, Map<string, { flag: string; count: number }>>();
    for (const p of photos) {
      if (!seen.has(p.region)) seen.set(p.region, new Map());
      const regionMap = seen.get(p.region)!;
      if (!regionMap.has(p.country)) regionMap.set(p.country, { flag: p.flag, count: 0 });
      regionMap.get(p.country)!.count++;
    }
    for (const [region, countryMap] of seen) {
      map.set(
        region,
        Array.from(countryMap.entries())
          .map(([name, data]) => ({ name, ...data }))
          .sort((a, b) => b.count - a.count)
      );
    }
    return map;
  }, [photos]);

  const handleRegionClick = (regionId: string) => {
    onRegionClick(regionId);
    setExpandedRegion((prev) => (prev === regionId ? null : regionId));
  };

  const countries = expandedRegion ? countriesByRegion.get(expandedRegion) || [] : [];

  return (
    <div className="space-y-2">
      {/* Region pills */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {regions.map((region) => {
          const isActive = activeRegion === region.id;
          return (
            <button
              key={region.id}
              onClick={() => handleRegionClick(region.id)}
              className="relative rounded-full px-3 sm:px-4 py-1.5 sm:py-2 font-body text-xs sm:text-sm font-medium transition-all duration-200 focus:outline-none"
              style={{
                background: isActive
                  ? "hsl(var(--primary))"
                  : "hsl(var(--muted))",
                color: isActive
                  ? "hsl(var(--primary-foreground))"
                  : "hsl(var(--muted-foreground))",
              }}
            >
              {region.label}
              <span
                className="ml-1.5 tabular-nums"
                style={{
                  opacity: 0.6,
                  fontSize: "10px",
                }}
              >
                {region.photoCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Country sub-filters — expand on region select */}
      <AnimatePresence>
        {expandedRegion && countries.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-1 pt-1">
              <button
                onClick={() => onCountryClick?.("")}
                className="rounded-full px-2.5 py-1 font-body text-[11px] transition-colors duration-150"
                style={{
                  background: !activeCountry
                    ? "hsl(var(--primary) / 0.15)"
                    : "transparent",
                  color: !activeCountry
                    ? "hsl(var(--primary))"
                    : "hsl(var(--muted-foreground) / 0.6)",
                  border: `1px solid ${!activeCountry ? "hsl(var(--primary) / 0.2)" : "hsl(var(--border) / 0.2)"}`,
                }}
              >
                All
              </button>
              {countries.map((c) => {
                const isActive = activeCountry === c.name;
                return (
                  <button
                    key={c.name}
                    onClick={() => onCountryClick?.(c.name)}
                    className="rounded-full px-2.5 py-1 font-body text-[11px] transition-colors duration-150"
                    style={{
                      background: isActive
                        ? "hsl(var(--primary) / 0.15)"
                        : "transparent",
                      color: isActive
                        ? "hsl(var(--primary))"
                        : "hsl(var(--muted-foreground) / 0.6)",
                      border: `1px solid ${isActive ? "hsl(var(--primary) / 0.2)" : "hsl(var(--border) / 0.2)"}`,
                    }}
                  >
                    {c.flag} {c.name}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RegionNav;

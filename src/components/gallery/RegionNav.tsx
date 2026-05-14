import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";
import CircleFlag from "@/components/ui/CircleFlag";

interface Props {
  regions: { id: string; label: string; photoCount: number }[];
  activeRegion: string | null;
  onRegionClick: (regionId: string) => void;
  photos: GalleryPhoto[];
  onCountryClick?: (country: string) => void;
  activeCountry?: string | null;
}

/**
 * Two-tier filter bar: region pills (always visible) + contextual country chips
 * (appear when a region is active). Designed to be embedded inside a sticky shell.
 */
const RegionNav = ({
  regions,
  activeRegion,
  onRegionClick,
  photos,
  onCountryClick,
  activeCountry,
}: Props) => {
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

  const countries = activeRegion ? countriesByRegion.get(activeRegion) || [] : [];

  return (
    <div className="space-y-2.5">
      {/* Region pills — horizontally scrollable on mobile */}
      <div className="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto scrollbar-none">
        <div className="flex gap-1.5 sm:gap-2 min-w-max sm:min-w-0 sm:flex-wrap">
          {regions.map((region) => {
            const isActive = activeRegion === region.id;
            return (
              <button
                key={region.id}
                onClick={() => onRegionClick(region.id)}
                className="relative rounded-full px-3.5 sm:px-4 py-1.5 sm:py-2 font-body text-xs sm:text-[13px] font-medium transition-all duration-200 focus:outline-none whitespace-nowrap"
                style={{
                  background: isActive
                    ? "hsl(var(--foreground))"
                    : "hsl(var(--muted) / 0.7)",
                  color: isActive
                    ? "hsl(var(--background))"
                    : "hsl(var(--muted-foreground))",
                  boxShadow: isActive
                    ? "0 4px 14px -4px hsla(220, 20%, 8%, 0.25)"
                    : "none",
                }}
              >
                {region.label}
                <span
                  className="ml-1.5 tabular-nums"
                  style={{
                    opacity: isActive ? 0.55 : 0.45,
                    fontSize: "10px",
                  }}
                >
                  {region.photoCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Country sub-filters — slide in when a region is active */}
      <AnimatePresence initial={false}>
        {activeRegion && countries.length > 1 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="-mx-4 sm:mx-0 px-4 sm:px-0 overflow-x-auto scrollbar-none pt-0.5">
              <div className="flex gap-1 min-w-max sm:min-w-0 sm:flex-wrap">
                <button
                  onClick={() => onCountryClick?.("")}
                  className="rounded-full px-2.5 py-1 font-body text-[11px] transition-colors duration-150 whitespace-nowrap"
                  style={{
                    background: !activeCountry
                      ? "hsl(var(--primary) / 0.12)"
                      : "transparent",
                    color: !activeCountry
                      ? "hsl(var(--primary))"
                      : "hsl(var(--muted-foreground) / 0.7)",
                    border: `1px solid ${!activeCountry ? "hsl(var(--primary) / 0.2)" : "hsl(var(--border) / 0.25)"}`,
                  }}
                >
                  All countries
                </button>
                {countries.map((c) => {
                  const isActive = activeCountry === c.name;
                  return (
                    <button
                      key={c.name}
                      onClick={() => onCountryClick?.(c.name)}
                      className="rounded-full px-2.5 py-1 font-body text-[11px] transition-colors duration-150 whitespace-nowrap"
                      style={{
                        background: isActive
                          ? "hsl(var(--primary) / 0.12)"
                          : "transparent",
                        color: isActive
                          ? "hsl(var(--primary))"
                          : "hsl(var(--muted-foreground) / 0.7)",
                        border: `1px solid ${isActive ? "hsl(var(--primary) / 0.2)" : "hsl(var(--border) / 0.25)"}`,
                      }}
                    >
                      <CircleFlag flag={c.flag} size={12} className="mr-1 align-[-2px]" title={c.name} />
                      {c.name}
                      <span
                        className="ml-1 tabular-nums"
                        style={{ opacity: 0.5, fontSize: "9px" }}
                      >
                        {c.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RegionNav;

import { useMemo, useState } from "react";
import { type CityEntry } from "@/data/cityManifest";
import CircleFlag from "@/components/ui/CircleFlag";

const INITIAL_COUNT = 24;
const LOAD_MORE = 24;

interface CityGridProps {
  cities: CityEntry[];
  onCityClick: (city: CityEntry) => void;
}

const CityGrid = ({ cities, onCityClick }: CityGridProps) => {
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);

  const sorted = useMemo(
    () => [...cities].sort((a, b) => a.name.localeCompare(b.name)),
    [cities]
  );

  const visible = sorted.slice(0, visibleCount);
  const hasMore = visibleCount < sorted.length;

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5">
        {visible.map((city) => (
          <button
            key={city.slug}
            onClick={() => onCityClick(city)}
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-3 min-h-[48px] text-left transition-colors active:scale-[0.97]"
            style={{
              background: "hsla(0, 0%, 100%, 0.5)",
              border: "1px solid hsl(var(--border) / 0.12)",
            }}
          >
            <CircleFlag flag={city.flag} size={18} title={city.country} />
            <div className="min-w-0">
              <span className="font-display font-bold text-[13px] text-foreground block truncate leading-tight">
                {city.name}
              </span>
              <span className="text-[11px] text-muted-foreground/70 leading-tight">
                {city.country}
              </span>
            </div>
          </button>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-5">
          <button
            onClick={() => setVisibleCount((c) => c + LOAD_MORE)}
            className="pixel-chip px-6 py-2.5 rounded-[10px] font-body text-[12px] font-bold uppercase tracking-[0.08em] text-foreground transition-all duration-150 min-h-[44px] active:translate-y-[2px] active:shadow-none border-2 border-border hover:bg-background"
            style={{
              background: "hsl(var(--background))",
            }}
          >
            Show more cities
          </button>
        </div>
      )}
    </div>
  );
};

export default CityGrid;

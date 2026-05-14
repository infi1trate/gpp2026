import { useMemo, useRef } from "react";
import { type CityEntry } from "@/data/cityManifest";
import CircleFlag from "@/components/ui/CircleFlag";

// Constant pixel-per-second speed across all lanes for visual consistency.
// Duration is computed per-lane from the actual track width so lanes with
// more or fewer cities all scroll at the same perceived speed.
const PIXELS_PER_SECOND = 32;
const LANE_DIRECTIONS = [1, -1, 1, -1, 1];

function buildLanes(cities: CityEntry[], count: number): CityEntry[][] {
  const shuffled = [...cities].sort(() => Math.random() - 0.5);
  const lanes: CityEntry[][] = Array.from({ length: count }, () => []);
  shuffled.forEach((c, i) => lanes[i % count].push(c));
  return lanes;
}

const CityLane = ({
  cities,
  direction,
  onCityClick,
}: {
  cities: CityEntry[];
  direction: number;
  onCityClick: (city: CityEntry) => void;
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const doubled = [...cities, ...cities];

  // Estimate track width from city count so all lanes scroll at the same
  // pixels-per-second regardless of how many cities they contain.
  // Avg pill width (~110px including gap) * number of cities in the duplicated track.
  const AVG_PILL_PX = 110;
  const halfTrackPx = cities.length * AVG_PILL_PX;
  const duration = Math.max(20, halfTrackPx / PIXELS_PER_SECOND);

  return (
    <div
      className="relative overflow-hidden group/lane py-1.5"
      style={{ maskImage: "linear-gradient(to right, transparent, black 5%, black 95%, transparent)" }}
    >
      <div
        ref={trackRef}
        className="flex gap-2.5 w-max group-hover/lane:[animation-play-state:paused]"
        style={{
          animation: `${direction > 0 ? "lane-scroll-left" : "lane-scroll-right"} ${duration}s linear infinite`,
        }}
      >
        {doubled.map((city, i) => (
          <button
            key={`${city.slug}-${i}`}
            onClick={() => onCityClick(city)}
            className="shrink-0 flex items-center gap-2 rounded-full px-4 py-2 min-h-[36px] cursor-pointer transition-all duration-250 hover:scale-[1.05] hover:-translate-y-0.5 active:scale-95"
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
            <CircleFlag flag={city.flag} size={14} title={city.country} />
            <span className="font-display font-bold text-xs text-foreground whitespace-nowrap leading-none">
              {city.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

interface CityLanesProps {
  cities: CityEntry[];
  onCityClick: (city: CityEntry) => void;
}

const CityLanes = ({ cities, onCityClick }: CityLanesProps) => {
  const lanes = useMemo(() => buildLanes(cities, 5), [cities]);

  return (
    <div className="space-y-1">
      {lanes.map((laneCities, i) => (
        <CityLane
          key={i}
          cities={laneCities}
          direction={LANE_DIRECTIONS[i]}
          onCityClick={onCityClick}
        />
      ))}
    </div>
  );
};

export default CityLanes;

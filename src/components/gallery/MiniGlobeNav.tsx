import { useState } from "react";
import { motion } from "framer-motion";

interface RegionInfo {
  id: string;
  label: string;
  photoCount: number;
}

interface MiniGlobeNavProps {
  regions: RegionInfo[];
  activeRegion: string | null;
  onRegionClick: (regionId: string) => void;
}

/**
 * Simplified SVG globe with clickable region dots.
 * Positioned as a small navigation aid — not a hero element.
 *
 * Uses an orthographic projection with hand-placed region centroids.
 */

// Approximate centroids for each region on a simple lat/lng → SVG projection
const REGION_POSITIONS: Record<string, { cx: number; cy: number }> = {
  Africa:       { cx: 52, cy: 56 },
  Europe:       { cx: 52, cy: 34 },
  Americas:     { cx: 24, cy: 46 },
  Asia:         { cx: 72, cy: 38 },
  "Middle East": { cx: 60, cy: 44 },
  Oceania:      { cx: 82, cy: 64 },
};

// Simplified continent outlines as SVG paths (very abstract)
const CONTINENT_PATHS = [
  // Africa
  "M48,46 L54,44 L58,48 L58,56 L56,62 L54,66 L50,68 L46,64 L44,58 L46,50 Z",
  // Europe
  "M46,26 L50,24 L56,26 L58,30 L56,36 L52,38 L48,36 L44,32 L44,28 Z",
  // Americas (North)
  "M16,22 L24,18 L32,22 L34,30 L30,38 L26,40 L22,38 L18,34 L16,28 Z",
  // Americas (South)
  "M24,44 L30,42 L34,48 L32,56 L30,62 L26,66 L22,64 L20,56 L22,48 Z",
  // Asia
  "M60,22 L70,18 L80,22 L84,30 L82,38 L76,42 L68,44 L62,40 L58,34 L58,26 Z",
  // Oceania
  "M76,58 L82,56 L88,58 L90,62 L88,68 L82,70 L78,66 L76,62 Z",
];

const MiniGlobeNav = ({ regions, activeRegion, onRegionClick }: MiniGlobeNavProps) => {
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  return (
    <div className="relative">
      <svg
        viewBox="0 0 100 90"
        className="w-[120px] h-[108px] sm:w-[140px] sm:h-[126px]"
        style={{ filter: "drop-shadow(0 2px 8px hsla(220, 20%, 8%, 0.08))" }}
      >
        {/* Globe circle */}
        <circle
          cx="50"
          cy="45"
          r="42"
          fill="hsl(var(--background))"
          stroke="hsl(var(--border) / 0.2)"
          strokeWidth="0.5"
        />

        {/* Grid lines — very subtle */}
        {[30, 45, 60].map((y) => (
          <ellipse
            key={`lat-${y}`}
            cx="50"
            cy={y}
            rx={42 * Math.cos(((y - 45) / 42) * (Math.PI / 2))}
            ry="1.5"
            fill="none"
            stroke="hsl(var(--border) / 0.08)"
            strokeWidth="0.3"
          />
        ))}
        {[30, 50, 70].map((x) => (
          <line
            key={`lng-${x}`}
            x1={x}
            y1="5"
            x2={x}
            y2="85"
            stroke="hsl(var(--border) / 0.06)"
            strokeWidth="0.3"
          />
        ))}

        {/* Continent shapes — abstract landmasses */}
        {CONTINENT_PATHS.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="hsl(var(--muted-foreground) / 0.08)"
            stroke="hsl(var(--muted-foreground) / 0.12)"
            strokeWidth="0.3"
          />
        ))}

        {/* Region dots */}
        {regions.map((region) => {
          const pos = REGION_POSITIONS[region.id];
          if (!pos) return null;
          const isActive = activeRegion === region.id;
          const isHovered = hoveredRegion === region.id;

          return (
            <g key={region.id}>
              {/* Hover/active ring */}
              {(isActive || isHovered) && (
                <motion.circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r="5"
                  fill="none"
                  stroke="hsl(var(--primary) / 0.3)"
                  strokeWidth="0.6"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25 }}
                />
              )}
              {/* Dot */}
              <circle
                cx={pos.cx}
                cy={pos.cy}
                r={isActive ? "2.8" : "2.2"}
                fill={
                  isActive
                    ? "hsl(var(--primary))"
                    : isHovered
                    ? "hsl(var(--primary) / 0.7)"
                    : "hsl(var(--muted-foreground) / 0.3)"
                }
                className="cursor-pointer transition-all duration-200"
                style={{ transition: "fill 0.2s ease, r 0.2s ease" }}
                onMouseEnter={() => setHoveredRegion(region.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => onRegionClick(region.id)}
              />
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {hoveredRegion && (
        <motion.div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 pointer-events-none"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div
            className="font-body text-center whitespace-nowrap rounded-full px-2 py-0.5"
            style={{
              fontSize: "9px",
              letterSpacing: "0.04em",
              color: "hsl(var(--foreground) / 0.7)",
              background: "hsl(var(--background))",
              border: "1px solid hsl(var(--border) / 0.15)",
              boxShadow: "0 2px 8px hsla(220, 20%, 8%, 0.06)",
            }}
          >
            {hoveredRegion}{" "}
            <span style={{ color: "hsl(var(--muted-foreground) / 0.4)" }}>
              · {regions.find((r) => r.id === hoveredRegion)?.photoCount ?? 0}
            </span>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default MiniGlobeNav;

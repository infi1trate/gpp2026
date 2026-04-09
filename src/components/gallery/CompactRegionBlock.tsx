import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";

interface Props {
  region: string;
  subtitle: string;
  photos: GalleryPhoto[];
  cityCount: number;
  onPhotoClick: (photo: GalleryPhoto) => void;
  sectionRef?: (el: HTMLDivElement | null) => void;
  /** Optional country filter */
  countryFilter?: string | null;
}

const INITIAL_COUNT = 8;

const CompactRegionBlock = ({
  region,
  subtitle,
  photos,
  cityCount,
  onPhotoClick,
  sectionRef,
  countryFilter,
}: Props) => {
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(
    () => (countryFilter ? photos.filter((p) => p.country === countryFilter) : photos),
    [photos, countryFilter]
  );

  const featured = filtered[0];
  const supporting = filtered.slice(1);
  const visible = expanded ? supporting : supporting.slice(0, INITIAL_COUNT - 1);
  const hasMore = supporting.length > INITIAL_COUNT - 1;

  if (filtered.length === 0) return null;

  return (
    <section ref={sectionRef} className="scroll-mt-32">
      {/* Region header */}
      <div className="flex items-baseline gap-3 mb-4">
        <div
          className="w-6 h-[2px] rounded-full flex-shrink-0 translate-y-[-3px]"
          style={{ background: "hsl(var(--primary) / 0.3)" }}
        />
        <div>
          <h2
            className="font-hub-display text-xl sm:text-2xl tracking-[-0.01em]"
            style={{ color: "hsl(var(--foreground))" }}
          >
            {region}
          </h2>
          <p
            className="text-xs font-body mt-0.5 leading-relaxed"
            style={{ color: "hsl(var(--muted-foreground) / 0.5)" }}
          >
            {subtitle}
            <span className="ml-2 tabular-nums" style={{ opacity: 0.6 }}>
              · {cityCount} {cityCount === 1 ? "city" : "cities"}
            </span>
          </p>
        </div>
      </div>

      {/* Compact grid: featured + supporting */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1.5 sm:gap-2">
        {/* Featured — spans 2 columns */}
        {featured && (
          <motion.button
            onClick={() => onPhotoClick(featured)}
            className="relative col-span-2 row-span-2 overflow-hidden rounded-md group cursor-pointer focus:outline-none aspect-[4/3]"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.2 }}
          >
            <img
              src={featured.src}
              alt={`${featured.city}, ${featured.country}`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to top, hsla(220, 20%, 8%, 0.55) 0%, transparent 50%)",
              }}
            />
            <div className="absolute bottom-0 left-0 p-3 sm:p-4">
              {featured.highlight && (
                <span
                  className="font-body font-medium uppercase tracking-[0.12em] rounded-full px-2 py-0.5 mb-1.5 inline-block"
                  style={{
                    fontSize: "9px",
                    color: "hsla(0, 0%, 100%, 0.9)",
                    background: "hsla(220, 20%, 8%, 0.5)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid hsla(0, 0%, 100%, 0.1)",
                  }}
                >
                  {featured.highlight}
                </span>
              )}
              <div className="flex items-center gap-1.5">
                <span
                  className="font-body text-sm font-medium drop-shadow-md"
                  style={{ color: "hsla(0, 0%, 100%, 0.92)" }}
                >
                  {featured.city}
                </span>
                <span style={{ color: "hsla(0, 0%, 100%, 0.5)", fontSize: "12px" }}>
                  {featured.flag}
                </span>
              </div>
              {featured.caption && (
                <span
                  className="font-body italic text-[10px] block mt-0.5 drop-shadow-sm"
                  style={{ color: "hsla(0, 0%, 100%, 0.5)" }}
                >
                  {featured.caption}
                </span>
              )}
            </div>
          </motion.button>
        )}

        {/* Supporting tiles */}
        {visible.map((photo) => (
          <motion.button
            key={photo.src}
            onClick={() => onPhotoClick(photo)}
            className="relative overflow-hidden rounded-md group cursor-pointer focus:outline-none aspect-square"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.975 }}
            transition={{ duration: 0.2 }}
          >
            <img
              src={photo.src}
              alt={`${photo.city}, ${photo.country}`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            {/* Hover caption — desktop */}
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end pointer-events-none"
              style={{
                background:
                  "linear-gradient(to top, hsla(220, 20%, 8%, 0.5) 0%, transparent 50%)",
              }}
            >
              <span
                className="p-2 font-body text-[10px] font-medium drop-shadow-md"
                style={{ color: "hsla(0, 0%, 100%, 0.85)" }}
              >
                {photo.city} {photo.flag}
              </span>
            </div>
            {/* Mobile label */}
            <div
              className="absolute inset-x-0 bottom-0 sm:hidden pointer-events-none"
              style={{
                background:
                  "linear-gradient(to top, hsla(220, 20%, 8%, 0.4) 0%, transparent 100%)",
                padding: "12px 6px 4px",
              }}
            >
              <span
                className="font-body drop-shadow-sm"
                style={{ color: "hsla(0, 0%, 100%, 0.55)", fontSize: "8px" }}
              >
                {photo.city} {photo.flag}
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* View all */}
      {hasMore && !expanded && (
        <button
          onClick={() => setExpanded(true)}
          className="mt-3 font-body text-xs font-medium transition-colors duration-200"
          style={{ color: "hsl(var(--primary) / 0.7)" }}
        >
          View all {supporting.length + 1} photos →
        </button>
      )}
    </section>
  );
};

export default CompactRegionBlock;

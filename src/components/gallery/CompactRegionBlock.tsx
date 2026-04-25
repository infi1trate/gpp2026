import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";

interface Props {
  region: string;
  subtitle: string;
  photos: GalleryPhoto[];
  cityCount: number;
  onPhotoClick: (photo: GalleryPhoto) => void;
  sectionRef?: (el: HTMLDivElement | null) => void;
  countryFilter?: string | null;
  index?: number;
}

const INITIAL_SUPPORTING = 11; // hero + 11 = 12 visible at first

/**
 * Editorial region block — magazine-style asymmetric grid.
 *
 * Layout (desktop, 12-col):
 *   [ HERO 7 cols × 2 rows ] [ tall 5 cols × 1 row ]
 *                            [ wide 5 cols × 1 row ]
 *   then a strip of square supporting tiles in 4-col rows
 *   with one occasional "wide" tile for rhythm.
 */
const CompactRegionBlock = ({
  region,
  subtitle,
  photos,
  cityCount,
  onPhotoClick,
  sectionRef,
  countryFilter,
  index = 0,
}: Props) => {
  const [expanded, setExpanded] = useState(false);

  const filtered = useMemo(
    () => (countryFilter ? photos.filter((p) => p.country === countryFilter) : photos),
    [photos, countryFilter]
  );

  const hero = filtered[0];
  const tall = filtered[1];
  const wide = filtered[2];
  const rest = filtered.slice(3);
  const visible = expanded ? rest : rest.slice(0, INITIAL_SUPPORTING - 2);
  const hasMore = rest.length > INITIAL_SUPPORTING - 2;

  if (filtered.length === 0) return null;

  return (
    <section ref={sectionRef} className="scroll-mt-36 sm:scroll-mt-40">
      {/* Region header — editorial */}
      <motion.div
        className="mb-5 sm:mb-7 flex items-end justify-between gap-6"
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-baseline gap-3 sm:gap-5 min-w-0">
          <span
            className="font-body tabular-nums tracking-[0.18em] uppercase flex-shrink-0"
            style={{
              fontSize: "10px",
              color: "hsl(var(--muted-foreground) / 0.45)",
            }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h2
              className="font-hub-display text-2xl sm:text-3xl lg:text-[2.25rem] leading-[0.95] tracking-[-0.02em]"
              style={{ color: "hsl(var(--foreground))" }}
            >
              {region}
            </h2>
            <p
              className="text-xs sm:text-[13px] font-body mt-1.5 leading-snug max-w-md"
              style={{ color: "hsl(var(--muted-foreground) / 0.7)" }}
            >
              {subtitle}
            </p>
          </div>
        </div>
        <div
          className="hidden sm:flex flex-col items-end flex-shrink-0 pb-1"
          style={{ color: "hsl(var(--muted-foreground) / 0.5)" }}
        >
          <span
            className="font-body tabular-nums tracking-[0.15em] uppercase"
            style={{ fontSize: "10px" }}
          >
            {cityCount} {cityCount === 1 ? "city" : "cities"}
          </span>
          <span
            className="font-body tabular-nums tracking-[0.15em] uppercase mt-0.5"
            style={{ fontSize: "10px", opacity: 0.7 }}
          >
            {filtered.length} photos
          </span>
        </div>
      </motion.div>

      {/* Editorial grid: hero + tall + wide */}
      <div className="grid grid-cols-12 gap-1.5 sm:gap-2">
        {/* HERO */}
        {hero && (
          <PhotoTile
            photo={hero}
            onClick={onPhotoClick}
            className="col-span-12 sm:col-span-7 sm:row-span-2"
            aspect="aspect-[4/3] sm:aspect-auto sm:h-full"
            size="hero"
          />
        )}

        {/* TALL */}
        {tall && (
          <PhotoTile
            photo={tall}
            onClick={onPhotoClick}
            className="col-span-6 sm:col-span-5"
            aspect="aspect-[4/3]"
            size="medium"
          />
        )}

        {/* WIDE */}
        {wide && (
          <PhotoTile
            photo={wide}
            onClick={onPhotoClick}
            className="col-span-6 sm:col-span-5"
            aspect="aspect-[4/3]"
            size="medium"
          />
        )}

        {/* SUPPORTING strip — uniform squares with occasional wide breaks */}
        {visible.map((photo, i) => {
          // Every 7th tile becomes a 2-col wide rectangle for rhythm
          const isWide = i > 0 && i % 7 === 0;
          return (
            <PhotoTile
              key={photo.src}
              photo={photo}
              onClick={onPhotoClick}
              className={
                isWide
                  ? "col-span-6 sm:col-span-6"
                  : "col-span-6 sm:col-span-3"
              }
              aspect={isWide ? "aspect-[16/10]" : "aspect-square"}
              size="small"
            />
          );
        })}
      </div>

      {/* View more */}
      {hasMore && !expanded && (
        <div className="mt-5 sm:mt-6 flex items-center gap-3">
          <div
            className="flex-1 h-px"
            style={{ background: "hsl(var(--border) / 0.4)" }}
          />
          <button
            onClick={() => setExpanded(true)}
            className="font-body text-xs font-medium tracking-wide rounded-full px-4 py-1.5 transition-all duration-200"
            style={{
              color: "hsl(var(--foreground) / 0.75)",
              background: "hsl(var(--muted) / 0.5)",
              border: "1px solid hsl(var(--border) / 0.4)",
            }}
          >
            Show all {filtered.length} moments
          </button>
          <div
            className="flex-1 h-px"
            style={{ background: "hsl(var(--border) / 0.4)" }}
          />
        </div>
      )}
    </section>
  );
};

/* ---------------- PhotoTile ---------------- */

interface TileProps {
  photo: GalleryPhoto;
  onClick: (photo: GalleryPhoto) => void;
  className?: string;
  aspect?: string;
  size?: "hero" | "medium" | "small";
}

const PhotoTile = ({ photo, onClick, className = "", aspect = "aspect-square", size = "small" }: TileProps) => {
  return (
    <motion.button
      onClick={() => onClick(photo)}
      className={`relative overflow-hidden rounded-md group cursor-pointer focus:outline-none ${aspect} ${className}`}
      whileHover={{ scale: size === "hero" ? 1.005 : 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2 }}
      style={{
        boxShadow:
          size === "hero"
            ? "0 12px 32px -16px hsla(220, 20%, 8%, 0.18), 0 2px 6px -2px hsla(220, 20%, 8%, 0.06)"
            : "0 4px 12px -6px hsla(220, 20%, 8%, 0.08)",
      }}
    >
      <img
        src={photo.src}
        alt={`${photo.city}, ${photo.country}`}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
      />

      {/* Always-on bottom gradient — softer for small, stronger for hero */}
      <div
        className="absolute inset-x-0 bottom-0 pointer-events-none transition-opacity duration-300"
        style={{
          height: size === "hero" ? "55%" : "45%",
          background:
            size === "hero"
              ? "linear-gradient(to top, hsla(220, 20%, 8%, 0.7) 0%, hsla(220, 20%, 8%, 0.2) 50%, transparent 100%)"
              : "linear-gradient(to top, hsla(220, 20%, 8%, 0.55) 0%, transparent 80%)",
          opacity: size === "small" ? 0 : 1,
        }}
      />
      {/* Hover-only gradient for small tiles */}
      {size === "small" && (
        <div
          className="absolute inset-x-0 bottom-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            height: "55%",
            background:
              "linear-gradient(to top, hsla(220, 20%, 8%, 0.65) 0%, transparent 100%)",
          }}
        />
      )}

      {/* Caption */}
      <div
        className={`absolute left-0 right-0 bottom-0 ${
          size === "hero" ? "p-4 sm:p-5" : size === "medium" ? "p-3 sm:p-3.5" : "p-2.5"
        } ${size === "small" ? "opacity-0 group-hover:opacity-100 transition-opacity duration-300" : ""}`}
      >
        {photo.highlight && size === "hero" && (
          <span
            className="font-body font-medium uppercase tracking-[0.14em] rounded-full px-2 py-0.5 mb-2 inline-block"
            style={{
              fontSize: "9px",
              color: "hsla(0, 0%, 100%, 0.95)",
              background: "hsla(220, 20%, 8%, 0.55)",
              backdropFilter: "blur(8px)",
              border: "1px solid hsla(0, 0%, 100%, 0.12)",
            }}
          >
            {photo.highlight}
          </span>
        )}
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-body font-medium drop-shadow-md ${
              size === "hero" ? "text-base sm:text-lg" : size === "medium" ? "text-sm" : "text-[11px]"
            }`}
            style={{ color: "hsla(0, 0%, 100%, 0.95)" }}
          >
            {photo.city}
          </span>
          <span
            style={{
              color: "hsla(0, 0%, 100%, 0.65)",
              fontSize: size === "hero" ? "13px" : "11px",
            }}
          >
            {photo.flag}
          </span>
        </div>
        {photo.caption && size === "hero" && (
          <span
            className="font-body italic text-[11px] sm:text-xs block mt-1 drop-shadow-sm"
            style={{ color: "hsla(0, 0%, 100%, 0.7)" }}
          >
            {photo.caption}
          </span>
        )}
        {size === "medium" && (
          <span
            className="font-body text-[10px] block mt-0.5 tracking-wide uppercase drop-shadow-sm"
            style={{ color: "hsla(0, 0%, 100%, 0.55)" }}
          >
            {photo.country}
          </span>
        )}
      </div>
    </motion.button>
  );
};

export default CompactRegionBlock;

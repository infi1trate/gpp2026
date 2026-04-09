import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";
import PhotoSlideshow from "./PhotoSlideshow";

const BATCH = 20;

interface GalleryGridProps {
  photos: GalleryPhoto[];
}

/**
 * Editorial layout system — curated magazine-style rhythm.
 * 
 * Layout patterns cycle through varied row configurations:
 *  - Hero: single large image spanning full width
 *  - Pair: 60/40 split
 *  - Trio: 3 equal columns
 *  - Wide + small: 70/30 or 30/70 (alternating)
 *  - Full bleed: occasional single wide image breaking the grid
 * 
 * Every ~5th pattern is a "feature" (larger, more prominent).
 */

// Each pattern describes how many photos it consumes and their layout
interface LayoutSlot {
  /** Fraction of row width (0-1) */
  widthFraction: number;
  /** Aspect ratio CSS class */
  aspect: string;
  /** Whether this is a "featured" (hero-sized) image */
  featured?: boolean;
}

interface LayoutPattern {
  slots: LayoutSlot[];
  /** CSS gap override */
  gap?: string;
}

const PATTERNS: LayoutPattern[] = [
  // 0: Hero — single full-width featured image
  {
    slots: [
      { widthFraction: 1, aspect: "aspect-[16/9]", featured: true },
    ],
  },
  // 1: Pair — 60/40
  {
    slots: [
      { widthFraction: 0.6, aspect: "aspect-[4/3]" },
      { widthFraction: 0.4, aspect: "aspect-[3/4]" },
    ],
  },
  // 2: Trio — equal
  {
    slots: [
      { widthFraction: 0.333, aspect: "aspect-[4/5]" },
      { widthFraction: 0.333, aspect: "aspect-[4/5]" },
      { widthFraction: 0.334, aspect: "aspect-[4/5]" },
    ],
  },
  // 3: Wide + narrow (70/30)
  {
    slots: [
      { widthFraction: 0.68, aspect: "aspect-[3/2]", featured: true },
      { widthFraction: 0.32, aspect: "aspect-[3/4]" },
    ],
  },
  // 4: Narrow + wide (30/70) — flipped
  {
    slots: [
      { widthFraction: 0.32, aspect: "aspect-[3/4]" },
      { widthFraction: 0.68, aspect: "aspect-[3/2]", featured: true },
    ],
  },
  // 5: Full bleed — single cinematic
  {
    slots: [
      { widthFraction: 1, aspect: "aspect-[21/9]", featured: true },
    ],
  },
  // 6: Pair — 40/60 (reverse of 1)
  {
    slots: [
      { widthFraction: 0.4, aspect: "aspect-[3/4]" },
      { widthFraction: 0.6, aspect: "aspect-[4/3]" },
    ],
  },
  // 7: Quad — 4 equal
  {
    slots: [
      { widthFraction: 0.25, aspect: "aspect-square" },
      { widthFraction: 0.25, aspect: "aspect-square" },
      { widthFraction: 0.25, aspect: "aspect-square" },
      { widthFraction: 0.25, aspect: "aspect-square" },
    ],
  },
];

// Non-repeating sequence that creates rhythm
const PATTERN_SEQUENCE = [0, 1, 2, 3, 7, 5, 6, 2, 4, 1];

// Mobile patterns — simpler, 1-2 columns
const MOBILE_PATTERNS: LayoutPattern[] = [
  // Full width feature
  { slots: [{ widthFraction: 1, aspect: "aspect-[16/10]", featured: true }] },
  // 50/50
  { slots: [{ widthFraction: 0.5, aspect: "aspect-square" }, { widthFraction: 0.5, aspect: "aspect-square" }] },
  // Full width
  { slots: [{ widthFraction: 1, aspect: "aspect-[4/3]" }] },
  // 50/50
  { slots: [{ widthFraction: 0.5, aspect: "aspect-[3/4]" }, { widthFraction: 0.5, aspect: "aspect-[3/4]" }] },
];
const MOBILE_SEQUENCE = [0, 1, 2, 3, 2, 1];

function assignLayouts(
  photos: { photo: GalleryPhoto; idx: number }[],
  isMobile: boolean,
): { pattern: LayoutPattern; items: { photo: GalleryPhoto; idx: number; slot: LayoutSlot }[] }[] {
  const patterns = isMobile ? MOBILE_PATTERNS : PATTERNS;
  const sequence = isMobile ? MOBILE_SEQUENCE : PATTERN_SEQUENCE;
  const rows: { pattern: LayoutPattern; items: { photo: GalleryPhoto; idx: number; slot: LayoutSlot }[] }[] = [];
  let cursor = 0;
  let seqIdx = 0;

  while (cursor < photos.length) {
    const patternIdx = sequence[seqIdx % sequence.length];
    const pattern = patterns[patternIdx];
    const slotsNeeded = pattern.slots.length;

    // If not enough photos for this pattern, use single full-width
    if (cursor + slotsNeeded > photos.length) {
      const remaining = photos.length - cursor;
      const fallback: LayoutPattern = {
        slots: Array.from({ length: remaining }, () => ({
          widthFraction: 1 / remaining,
          aspect: remaining === 1 ? "aspect-[16/9]" : "aspect-[4/3]",
        })),
      };
      rows.push({
        pattern: fallback,
        items: fallback.slots.map((slot, i) => ({
          photo: photos[cursor + i].photo,
          idx: photos[cursor + i].idx,
          slot,
        })),
      });
      break;
    }

    rows.push({
      pattern,
      items: pattern.slots.map((slot, i) => ({
        photo: photos[cursor + i].photo,
        idx: photos[cursor + i].idx,
        slot,
      })),
    });

    cursor += slotsNeeded;
    seqIdx++;
  }

  return rows;
}

const GalleryGrid = ({ photos }: GalleryGridProps) => {
  const [visible, setVisible] = useState(BATCH);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);
  const sentinel = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Infinite scroll
  useEffect(() => {
    if (!sentinel.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && visible < photos.length) {
          setVisible((v) => Math.min(v + BATCH, photos.length));
        }
      },
      { rootMargin: "600px" },
    );
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [visible, photos.length]);

  const openSlideshow = useCallback((i: number) => {
    setSlideshowIndex(i);
    setSlideshowOpen(true);
  }, []);

  const displayed = useMemo(
    () => photos.slice(0, visible).map((photo, idx) => ({ photo, idx })),
    [photos, visible],
  );

  const rows = useMemo(() => assignLayouts(displayed, isMobile), [displayed, isMobile]);

  return (
    <>
      <div className="flex flex-col gap-1.5 sm:gap-2">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="flex gap-1.5 sm:gap-2 w-full">
            {row.items.map(({ photo, idx, slot }) => (
              <EditorialImage
                key={photo.src}
                photo={photo}
                slot={slot}
                onClick={() => openSlideshow(idx)}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Load-more sentinel */}
      {visible < photos.length && (
        <div ref={sentinel} className="h-20 flex items-center justify-center">
          <span className="text-xs font-body" style={{ color: "hsl(var(--muted-foreground) / 0.5)" }}>
            loading more…
          </span>
        </div>
      )}

      <PhotoSlideshow
        photos={photos.map((p) => p.src)}
        initialIndex={slideshowIndex}
        cityName={
          photos[slideshowIndex]?.city
            ? `${photos[slideshowIndex].city} ${photos[slideshowIndex].flag}`
            : ""
        }
        open={slideshowOpen}
        onClose={() => setSlideshowOpen(false)}
      />
    </>
  );
};

/* ── Editorial image tile ── */
const EditorialImage = ({
  photo,
  slot,
  onClick,
}: {
  photo: GalleryPhoto;
  slot: LayoutSlot;
  onClick: () => void;
}) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <motion.button
      onClick={onClick}
      className={`relative overflow-hidden rounded-sm group cursor-pointer focus:outline-none ${slot.aspect}`}
      style={{
        flex: `0 0 calc(${slot.widthFraction * 100}% - ${slot.widthFraction < 1 ? "4px" : "0px"})`,
        minHeight: 0,
      }}
      whileHover={{ scale: 1.008 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {!loaded && (
        <div className="absolute inset-0 bg-muted animate-pulse rounded-sm" />
      )}
      <img
        src={photo.src}
        alt={`${photo.city}, ${photo.country}`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
          loaded ? "opacity-100" : "opacity-0"
        } group-hover:scale-[1.03]`}
        style={{ transition: "opacity 0.4s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)" }}
      />

      {/* Bottom gradient + city label */}
      <div
        className="absolute inset-0 flex items-end transition-opacity duration-300"
        style={{
          background: "linear-gradient(to top, hsla(220, 20%, 8%, 0.45) 0%, transparent 40%)",
          opacity: 0,
        }}
      >
        {/* Visible on group hover via CSS */}
      </div>
      <div className="absolute inset-0 flex items-end p-2.5 sm:p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(to top, hsla(220, 20%, 8%, 0.5) 0%, transparent 50%)",
          }}
        />
        <div className="relative flex items-center gap-1.5">
          <span
            className="font-body font-medium drop-shadow-md"
            style={{
              color: "hsla(0, 0%, 100%, 0.95)",
              fontSize: slot.featured ? "13px" : "11px",
              letterSpacing: "0.02em",
            }}
          >
            {photo.city}
          </span>
          <span
            className="font-body"
            style={{
              color: "hsla(0, 0%, 100%, 0.6)",
              fontSize: slot.featured ? "12px" : "10px",
            }}
          >
            {photo.flag}
          </span>
        </div>
      </div>
    </motion.button>
  );
};

export default GalleryGrid;

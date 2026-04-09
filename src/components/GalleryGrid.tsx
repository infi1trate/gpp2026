import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";

interface GalleryGridProps {
  photos: GalleryPhoto[];
  onPhotoClick: (photo: GalleryPhoto) => void;
  /** Offset into the pattern sequence so each chapter starts differently */
  patternOffset?: number;
}

/**
 * Editorial layout engine.
 *
 * Cycles through varied row patterns to create rhythm and hierarchy.
 * Each pattern consumes N photos and defines their aspect ratios and widths.
 */

interface LayoutSlot {
  widthFraction: number;
  aspect: string;
  featured?: boolean;
}

interface LayoutPattern {
  slots: LayoutSlot[];
}

const PATTERNS: LayoutPattern[] = [
  // 0: 60/40 pair
  {
    slots: [
      { widthFraction: 0.6, aspect: "aspect-[4/3]" },
      { widthFraction: 0.4, aspect: "aspect-[3/4]" },
    ],
  },
  // 1: Trio — equal columns
  {
    slots: [
      { widthFraction: 0.333, aspect: "aspect-[4/5]" },
      { widthFraction: 0.333, aspect: "aspect-[4/5]" },
      { widthFraction: 0.334, aspect: "aspect-[4/5]" },
    ],
  },
  // 2: Wide + narrow (70/30)
  {
    slots: [
      { widthFraction: 0.68, aspect: "aspect-[3/2]", featured: true },
      { widthFraction: 0.32, aspect: "aspect-[3/4]" },
    ],
  },
  // 3: Full bleed — single wide
  {
    slots: [
      { widthFraction: 1, aspect: "aspect-[21/9]", featured: true },
    ],
  },
  // 4: 40/60 pair (reverse)
  {
    slots: [
      { widthFraction: 0.4, aspect: "aspect-[3/4]" },
      { widthFraction: 0.6, aspect: "aspect-[4/3]" },
    ],
  },
  // 5: Narrow + wide (30/70)
  {
    slots: [
      { widthFraction: 0.32, aspect: "aspect-[3/4]" },
      { widthFraction: 0.68, aspect: "aspect-[3/2]", featured: true },
    ],
  },
  // 6: Quad — 4 equal
  {
    slots: [
      { widthFraction: 0.25, aspect: "aspect-square" },
      { widthFraction: 0.25, aspect: "aspect-square" },
      { widthFraction: 0.25, aspect: "aspect-square" },
      { widthFraction: 0.25, aspect: "aspect-square" },
    ],
  },
  // 7: Single landscape
  {
    slots: [
      { widthFraction: 1, aspect: "aspect-[16/9]", featured: true },
    ],
  },
];

// Non-repeating sequence creating editorial rhythm
const PATTERN_SEQUENCE = [0, 1, 2, 6, 4, 3, 1, 5, 0, 7];

// Mobile: simpler patterns
const MOBILE_PATTERNS: LayoutPattern[] = [
  { slots: [{ widthFraction: 1, aspect: "aspect-[16/10]", featured: true }] },
  { slots: [{ widthFraction: 0.5, aspect: "aspect-square" }, { widthFraction: 0.5, aspect: "aspect-square" }] },
  { slots: [{ widthFraction: 1, aspect: "aspect-[4/3]" }] },
  { slots: [{ widthFraction: 0.5, aspect: "aspect-[3/4]" }, { widthFraction: 0.5, aspect: "aspect-[3/4]" }] },
];
const MOBILE_SEQUENCE = [0, 1, 2, 3, 2, 1];

function buildRows(
  photos: GalleryPhoto[],
  isMobile: boolean,
  offset: number,
) {
  const patterns = isMobile ? MOBILE_PATTERNS : PATTERNS;
  const sequence = isMobile ? MOBILE_SEQUENCE : PATTERN_SEQUENCE;
  const rows: { items: { photo: GalleryPhoto; slot: LayoutSlot }[] }[] = [];
  let cursor = 0;
  let seqIdx = offset;

  while (cursor < photos.length) {
    const patternIdx = sequence[seqIdx % sequence.length];
    const pattern = patterns[patternIdx];
    const needed = pattern.slots.length;

    if (cursor + needed > photos.length) {
      // Remaining photos — distribute evenly
      const remaining = photos.length - cursor;
      const fallbackSlots: LayoutSlot[] = Array.from({ length: remaining }, () => ({
        widthFraction: 1 / remaining,
        aspect: remaining === 1 ? "aspect-[16/9]" : "aspect-[4/3]",
      }));
      rows.push({
        items: fallbackSlots.map((slot, i) => ({
          photo: photos[cursor + i],
          slot,
        })),
      });
      break;
    }

    rows.push({
      items: pattern.slots.map((slot, i) => ({
        photo: photos[cursor + i],
        slot,
      })),
    });

    cursor += needed;
    seqIdx++;
  }

  return rows;
}

const GalleryGrid = ({ photos, onPhotoClick, patternOffset = 0 }: GalleryGridProps) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const rows = useMemo(() => buildRows(photos, isMobile, patternOffset), [photos, isMobile, patternOffset]);

  return (
    <div className="flex flex-col gap-1.5 sm:gap-2">
      {rows.map((row, rowIdx) => (
        <div key={rowIdx} className="flex gap-1.5 sm:gap-2 w-full">
          {row.items.map(({ photo, slot }) => (
            <EditorialImage
              key={photo.src}
              photo={photo}
              slot={slot}
              onClick={() => onPhotoClick(photo)}
            />
          ))}
        </div>
      ))}
    </div>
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
      whileHover={{ scale: 1.006 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
    >
      {!loaded && (
        <div className="absolute inset-0 bg-muted animate-pulse rounded-sm" />
      )}
      <img
        src={photo.src}
        alt={`${photo.city}, ${photo.country}`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        style={{
          transition: "opacity 0.4s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />

      {/* Hover overlay */}
      <div className="absolute inset-0 flex items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(to top, hsla(220, 20%, 8%, 0.48) 0%, transparent 45%)",
          }}
        />
        <div className="relative p-2.5 sm:p-3 flex items-center gap-1.5">
          <span
            className="font-body font-medium drop-shadow-md"
            style={{
              color: "hsla(0, 0%, 100%, 0.93)",
              fontSize: slot.featured ? "13px" : "11px",
              letterSpacing: "0.02em",
            }}
          >
            {photo.city}
          </span>
          <span style={{ color: "hsla(0, 0%, 100%, 0.55)", fontSize: slot.featured ? "12px" : "10px" }}>
            {photo.flag}
          </span>
        </div>
      </div>
    </motion.button>
  );
};

export default GalleryGrid;

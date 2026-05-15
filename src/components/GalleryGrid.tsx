import { useState, useEffect, useMemo, useRef } from "react";
import { motion, useMotionValue, useTransform, useSpring, useInView } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";
import CircleFlag from "@/components/ui/CircleFlag";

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
  // 0: Chapter hero — wide cinematic opener
  {
    slots: [
      { widthFraction: 1, aspect: "aspect-[2.2/1]", featured: true },
    ],
  },
  // 1: 62/38 asymmetric pair
  {
    slots: [
      { widthFraction: 0.62, aspect: "aspect-[4/3]" },
      { widthFraction: 0.38, aspect: "aspect-[3/4]" },
    ],
  },
  // 2: Trio — unequal (38 / 24 / 38)
  {
    slots: [
      { widthFraction: 0.38, aspect: "aspect-[4/5]" },
      { widthFraction: 0.24, aspect: "aspect-[3/4]" },
      { widthFraction: 0.38, aspect: "aspect-[4/5]" },
    ],
  },
  // 3: 35/65 reverse asymmetric pair
  {
    slots: [
      { widthFraction: 0.35, aspect: "aspect-[3/4]" },
      { widthFraction: 0.65, aspect: "aspect-[3/2]", featured: true },
    ],
  },
  // 4: Wide accent (72/28)
  {
    slots: [
      { widthFraction: 0.72, aspect: "aspect-[3/2]", featured: true },
      { widthFraction: 0.28, aspect: "aspect-square" },
    ],
  },
  // 5: Trio — weighted left (45 / 28 / 27)
  {
    slots: [
      { widthFraction: 0.45, aspect: "aspect-[4/3]" },
      { widthFraction: 0.28, aspect: "aspect-square" },
      { widthFraction: 0.27, aspect: "aspect-square" },
    ],
  },
];

// Each chapter: hero first, then cycling through supporting patterns
// The sequence deliberately avoids adjacent symmetry
const SUPPORT_SEQUENCE = [1, 2, 3, 5, 4, 1, 3, 2, 5, 4];

// Mobile: simpler but still structured
const MOBILE_PATTERNS: LayoutPattern[] = [
  // hero
  { slots: [{ widthFraction: 1, aspect: "aspect-[16/10]", featured: true }] },
  // pair
  { slots: [{ widthFraction: 0.55, aspect: "aspect-square" }, { widthFraction: 0.45, aspect: "aspect-[3/4]" }] },
  // single
  { slots: [{ widthFraction: 1, aspect: "aspect-[4/3]" }] },
  // reverse pair
  { slots: [{ widthFraction: 0.42, aspect: "aspect-[3/4]" }, { widthFraction: 0.58, aspect: "aspect-square" }] },
];
const MOBILE_SUPPORT_SEQUENCE = [1, 2, 3, 2, 1, 3];

function buildRows(
  photos: GalleryPhoto[],
  isMobile: boolean,
  offset: number,
) {
  const patterns = isMobile ? MOBILE_PATTERNS : PATTERNS;
  const supportSeq = isMobile ? MOBILE_SUPPORT_SEQUENCE : SUPPORT_SEQUENCE;
  const rows: { items: { photo: GalleryPhoto; slot: LayoutSlot }[] }[] = [];
  let cursor = 0;

  // First row is always the hero pattern (index 0)
  if (photos.length > 0) {
    const heroPattern = patterns[0];
    const needed = heroPattern.slots.length;
    if (cursor + needed <= photos.length) {
      rows.push({
        items: heroPattern.slots.map((slot, i) => ({
          photo: photos[cursor + i],
          slot,
        })),
      });
      cursor += needed;
    }
  }

  // Remaining rows cycle through support patterns
  let seqIdx = offset;
  while (cursor < photos.length) {
    const patternIdx = supportSeq[seqIdx % supportSeq.length];
    const pattern = patterns[patternIdx];
    const needed = pattern.slots.length;

    if (cursor + needed > photos.length) {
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
              isMobile={isMobile}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

/* ── Editorial image tile with atmospheric motion ── */

// Staggered float offsets so tiles don't drift in unison
const FLOAT_DURATIONS = [6, 7.5, 8.2, 5.8, 9, 6.5, 7, 8.8];

/** Deterministic hash to decide which tiles get a "live drop" feel */
function srcHash(src: string): number {
  return src.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
}

const EditorialImage = ({
  photo,
  slot,
  onClick,
  isMobile,
}: {
  photo: GalleryPhoto;
  slot: LayoutSlot;
  onClick: () => void;
  isMobile: boolean;
}) => {
  const [loaded, setLoaded] = useState(false);
  const [liveVisible, setLiveVisible] = useState(true);
  const ref = useRef<HTMLButtonElement>(null);
  const isInView = useInView(ref, { once: false, margin: "-5%" });

  // ~8% of tiles get a "live drop" entrance — deterministic per photo
  const hash = srcHash(photo.src);
  const isLiveDrop = hash % 13 === 0;

  const floatDuration = FLOAT_DURATIONS[hash % FLOAT_DURATIONS.length];

  // Mouse position for subtle tilt (desktop only)
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springConfig = { stiffness: 150, damping: 20 };
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-1.5, 1.5]), springConfig);
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [1, -1]), springConfig);

  const handleMouseMove = isMobile ? undefined : (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = isMobile ? undefined : () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  // Auto-dismiss live badge after 4s
  useEffect(() => {
    if (isLiveDrop && isInView && loaded) {
      const t = setTimeout(() => setLiveVisible(false), 4000);
      return () => clearTimeout(t);
    }
  }, [isLiveDrop, isInView, loaded]);

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden rounded-sm group cursor-pointer focus:outline-none ${slot.aspect}`}
      style={{
        flex: `0 0 calc(${slot.widthFraction * 100}% - ${slot.widthFraction < 1 ? "4px" : "0px"})`,
        minHeight: 0,
        ...(isMobile ? {} : { perspective: 600, rotateX, rotateY }),
      }}
      initial={isLiveDrop ? { opacity: 0, y: 18 } : undefined}
      whileInView={isLiveDrop ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-10%" }}
      whileHover={isMobile ? undefined : {
        scale: 1.025,
        boxShadow: "0 8px 30px -8px hsla(220, 20%, 8%, 0.18)",
      }}
      whileTap={{ scale: 0.975 }}
      transition={{ duration: isLiveDrop ? 0.8 : 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {!loaded && (
        <div className="absolute inset-0 bg-muted animate-pulse rounded-sm" />
      )}

      {/* Image — float animation only on desktop */}
      {isMobile ? (
        <img
          src={photo.src}
          alt={`${photo.city}, ${photo.country}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <motion.img
          src={photo.src}
          alt={`${photo.city}, ${photo.country}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 w-full h-full object-cover ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
          animate={
            isInView && loaded
              ? { y: [0, -2, 0, 1.5, 0] }
              : { y: 0 }
          }
          transition={{
            y: {
              duration: floatDuration,
              repeat: Infinity,
              ease: "easeInOut",
            },
            opacity: { duration: 0.4, ease: "easeOut" },
          }}
          style={{ transition: "opacity 0.4s ease" }}
        />
      )}

      {/* Highlight badge — always visible for highlighted photos */}
      {photo.highlight && (
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 pointer-events-none">
          <span
            className="font-body font-medium uppercase tracking-[0.12em] rounded-full px-2 py-0.5"
            style={{
              fontSize: "9px",
              color: "hsla(0, 0%, 100%, 0.9)",
              background: "hsla(220, 20%, 8%, 0.5)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: "1px solid hsla(0, 0%, 100%, 0.1)",
            }}
          >
            {photo.highlight}
          </span>
        </div>
      )}

      {/* Live drop badge — appears briefly on ~8% of tiles */}
      {isLiveDrop && !photo.highlight && liveVisible && loaded && (
        <motion.div
          className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 pointer-events-none"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.span
            className="font-body font-medium tracking-[0.06em] rounded-full px-2 py-0.5 flex items-center gap-1"
            style={{
              fontSize: "9px",
              color: "hsla(0, 0%, 100%, 0.85)",
              background: "hsla(150, 50%, 40%, 0.55)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: "1px solid hsla(150, 50%, 70%, 0.15)",
            }}
            animate={{ opacity: [1, 1, 0] }}
            transition={{ duration: 4, times: [0, 0.7, 1], ease: "easeOut" }}
          >
            <span
              className="inline-block w-[5px] h-[5px] rounded-full"
              style={{ background: "hsla(150, 60%, 65%, 0.9)" }}
            />
            Just dropped in {photo.city}
          </motion.span>
        </motion.div>
      )}

      {/* Desktop: hover overlay */}
      <div className="absolute inset-0 items-end hidden sm:flex opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: photo.highlight
              ? "linear-gradient(to top, hsla(220, 20%, 8%, 0.6) 0%, hsla(220, 20%, 8%, 0.1) 40%, transparent 60%)"
              : "linear-gradient(to top, hsla(220, 20%, 8%, 0.5) 0%, transparent 50%)",
          }}
        />
        <div className="relative p-2.5 sm:p-3 flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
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
            <CircleFlag flag={photo.flag} size={slot.featured ? 14 : 12} title={photo.country} style={{ opacity: 0.8 }} />
          </div>
          {photo.caption && (
            <span
              className="font-body italic drop-shadow-sm"
              style={{
                color: "hsla(0, 0%, 100%, 0.55)",
                fontSize: slot.featured ? "11px" : "10px",
                letterSpacing: "0.01em",
              }}
            >
              {photo.caption}
            </span>
          )}
        </div>
      </div>

      {/* Mobile: always-visible subtle label */}
      <div className="absolute inset-x-0 bottom-0 sm:hidden pointer-events-none">
        <div
          className="pointer-events-none"
          style={{
            background: "linear-gradient(to top, hsla(220, 20%, 8%, 0.4) 0%, transparent 100%)",
            padding: photo.highlight ? "20px 8px 6px" : "16px 8px 6px",
          }}
        >
          <span
            className="font-body drop-shadow-sm inline-flex items-center gap-1"
            style={{
              color: "hsla(0, 0%, 100%, 0.6)",
              fontSize: "9px",
              letterSpacing: "0.03em",
            }}
          >
            {photo.city} <CircleFlag flag={photo.flag} size={10} title={photo.country} />
          </span>
          {photo.highlight && photo.caption && (
            <span
              className="block font-body italic mt-0.5 drop-shadow-sm"
              style={{
                color: "hsla(0, 0%, 100%, 0.45)",
                fontSize: "8px",
              }}
            >
              {photo.caption}
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
};

export default GalleryGrid;

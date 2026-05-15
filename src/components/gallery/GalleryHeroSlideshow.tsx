import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";
import CircleFlag from "@/components/ui/CircleFlag";

interface Props {
  photos: GalleryPhoto[];
  onPhotoClick: (photo: GalleryPhoto) => void;
}

/**
 * Rotating hero collage — cycles through featured photos from different regions
 * to communicate global scale immediately.
 */
const GalleryHeroSlideshow = ({ photos, onPhotoClick }: Props) => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Pick ~5 photos from distinct regions for the rotation
  const heroPhotos = useMemo(() => {
    const byRegion = new Map<string, GalleryPhoto>();
    for (const p of photos) {
      if (!byRegion.has(p.region) && byRegion.size < 5) {
        byRegion.set(p.region, p);
      }
    }
    return Array.from(byRegion.values());
  }, [photos]);

  useEffect(() => {
    if (heroPhotos.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((i) => (i + 1) % heroPhotos.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [heroPhotos.length]);

  const current = heroPhotos[activeIndex];
  if (!current) return null;

  return (
    <div className="relative w-full overflow-hidden rounded-lg" style={{ aspectRatio: "2.4 / 1" }}>
      <AnimatePresence mode="wait">
        <motion.button
          key={current.src}
          onClick={() => onPhotoClick(current)}
          className="absolute inset-0 w-full h-full cursor-pointer focus:outline-none"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <img
            src={current.src}
            alt={`${current.city}, ${current.country}`}
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Bottom gradient */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, hsla(220, 20%, 8%, 0.6) 0%, hsla(220, 20%, 8%, 0.1) 40%, transparent 65%)",
            }}
          />
          {/* Caption */}
          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8 flex items-end justify-between">
            <div>
              <span
                className="font-hub text-[10px] sm:text-[11px] uppercase tracking-[0.25em] font-medium"
                style={{ color: "hsla(0, 0%, 100%, 0.5)" }}
              >
                Featured moment
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className="font-body text-sm sm:text-base font-medium"
                  style={{ color: "hsla(0, 0%, 100%, 0.92)" }}
                >
                  {current.city}, {current.country}
                </span>
                <CircleFlag flag={current.flag} size={16} title={current.country} style={{ opacity: 0.85 }} />
              </div>
            </div>
            {/* Progress dots */}
            <div className="flex items-center gap-1.5">
              {heroPhotos.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(i);
                  }}
                  className="relative w-2 h-2 rounded-full transition-all duration-300"
                  style={{
                    background:
                      i === activeIndex
                        ? "hsla(0, 0%, 100%, 0.9)"
                        : "hsla(0, 0%, 100%, 0.3)",
                    transform: i === activeIndex ? "scale(1.3)" : "scale(1)",
                  }}
                />
              ))}
            </div>
          </div>
        </motion.button>
      </AnimatePresence>
    </div>
  );
};

export default GalleryHeroSlideshow;

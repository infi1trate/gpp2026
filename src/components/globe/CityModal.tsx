import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, MapPin, Loader2 } from "lucide-react";
import { type CityEntry } from "@/data/cityManifest";

interface CityModalProps {
  city: CityEntry | null;
  open: boolean;
  onClose: () => void;
}

const PHOTO_BASE =
  "https://raw.githubusercontent.com/PizzaDAO/dow-pizza-party/main/public/photos";
const API_BASE =
  "https://api.github.com/repos/PizzaDAO/dow-pizza-party/contents/public/photos";

/** Fetch all image URLs from a city's GitHub folder */
async function fetchCityPhotos(slug: string): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/${slug}/2025`);
    if (!res.ok) return [];
    const files: { name: string; type: string }[] = await res.json();
    const exts = /\.(jpe?g|png|webp|gif|avif)$/i;
    return files
      .filter((f) => f.type === "file" && exts.test(f.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
      .map((f) => `${PHOTO_BASE}/${slug}/2025/${f.name}`);
  } catch {
    return [];
  }
}

const CityModal = ({ city, open, onClose }: CityModalProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const touchStart = useRef<number | null>(null);

  // Fetch photos when city changes
  useEffect(() => {
    if (!city || !open) return;
    setCurrentIndex(0);
    setDirection(0);

    // Start with manifest photos as instant preview
    const manifestUrls = city.photos.map((p) => p.src);
    setPhotos(manifestUrls);

    // Then fetch the full set from GitHub
    setLoading(true);
    fetchCityPhotos(city.slug).then((urls) => {
      if (urls.length > 0) {
        setPhotos(urls);
      }
      // If fetch fails, keep manifest photos
      setLoading(false);
    });
  }, [city?.slug, open]);

  // Lock body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  const photoCount = photos.length;
  const safeIndex = photoCount > 0 ? Math.min(currentIndex, photoCount - 1) : 0;
  const hasImages = photoCount > 0;

  const goNext = useCallback(() => {
    if (photoCount <= 1) return;
    setDirection(1);
    setCurrentIndex((i) => (i + 1) % photoCount);
  }, [photoCount]);

  const goPrev = useCallback(() => {
    if (photoCount <= 1) return;
    setDirection(-1);
    setCurrentIndex((i) => (i - 1 + photoCount) % photoCount);
  }, [photoCount]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose, goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goPrev();
      else goNext();
    }
    touchStart.current = null;
  };

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
  };

  if (!city) return null;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            onClick={onClose}
            style={{
              background: "hsla(199, 78%, 82%, 0.65)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          />

          {/* Modal panel */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-lg pointer-events-auto rounded-3xl overflow-hidden"
              initial={{ scale: 0.94, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 32, stiffness: 380 }}
              style={{
                background: "hsla(0, 0%, 100%, 0.92)",
                backdropFilter: "blur(24px)",
                boxShadow:
                  "0 24px 80px -12px hsla(220, 30%, 15%, 0.18), 0 8px 24px -8px hsla(220, 30%, 15%, 0.08)",
              }}
            >
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                style={{
                  background: "hsla(0, 0%, 100%, 0.8)",
                  boxShadow: "0 2px 8px hsla(220, 30%, 15%, 0.1)",
                }}
                aria-label="Close"
              >
                <X className="w-4 h-4 text-foreground" />
              </button>

              {/* Gallery area */}
              <div
                className="relative w-full aspect-[4/3] overflow-hidden"
                style={{ background: "hsl(var(--muted))" }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {/* Loading state */}
                {loading && !hasImages && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                  </div>
                )}

                {/* Photos */}
                {hasImages && (
                  <AnimatePresence custom={direction} mode="popLayout">
                    <motion.img
                      key={`${city.slug}-${safeIndex}`}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ type: "spring", damping: 30, stiffness: 300 }}
                      src={photos[safeIndex]}
                      alt={`${city.name} pizza party photo ${safeIndex + 1}`}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </AnimatePresence>
                )}

                {/* Empty state */}
                {!loading && !hasImages && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <div className="relative">
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center"
                        style={{ background: "hsla(199, 78%, 82%, 0.4)" }}
                      >
                        <span className="text-4xl">🍕</span>
                      </div>
                      <div
                        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ background: "hsl(var(--accent))" }}
                      >
                        <span className="text-base">📸</span>
                      </div>
                    </div>
                    <p className="text-sm font-display font-bold text-foreground/60">
                      Photos coming soon
                    </p>
                    <p className="text-xs text-muted-foreground max-w-[200px] text-center leading-relaxed">
                      Be the first to share moments from the {city.name} pizza party!
                    </p>
                  </div>
                )}

                {/* Navigation arrows */}
                {hasImages && photoCount > 1 && (
                  <>
                    <button
                      onClick={goPrev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{
                        background: "hsla(0, 0%, 100%, 0.85)",
                        boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.12)",
                      }}
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-5 h-5 text-foreground" />
                    </button>
                    <button
                      onClick={goNext}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{
                        background: "hsla(0, 0%, 100%, 0.85)",
                        boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.12)",
                      }}
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-5 h-5 text-foreground" />
                    </button>
                  </>
                )}

                {/* Dot indicators (≤8 photos) */}
                {hasImages && photoCount > 1 && photoCount <= 8 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setDirection(i > safeIndex ? 1 : -1);
                          setCurrentIndex(i);
                        }}
                        className="w-2 h-2 rounded-full transition-all duration-300"
                        style={{
                          background:
                            i === safeIndex
                              ? "hsl(0, 0%, 100%)"
                              : "hsla(0, 0%, 100%, 0.45)",
                          transform: i === safeIndex ? "scale(1.3)" : "scale(1)",
                          boxShadow:
                            i === safeIndex
                              ? "0 1px 4px hsla(0,0%,0%,0.2)"
                              : "none",
                        }}
                        aria-label={`Go to photo ${i + 1}`}
                      />
                    ))}
                  </div>
                )}

                {/* Thumbnail strip (9+ photos) */}
                {hasImages && photoCount > 8 && (
                  <div className="absolute bottom-2 left-2 right-2 z-10">
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                      {photos.map((url, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setDirection(i > safeIndex ? 1 : -1);
                            setCurrentIndex(i);
                          }}
                          className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 transition-all duration-200"
                          style={{
                            borderColor: i === safeIndex ? "white" : "transparent",
                            opacity: i === safeIndex ? 1 : 0.6,
                          }}
                        >
                          <img
                            src={url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Loading indicator overlay when refreshing */}
                {loading && hasImages && (
                  <div className="absolute top-3 left-3 z-10">
                    <div
                      className="flex items-center gap-1.5 rounded-full px-2.5 py-1"
                      style={{ background: "hsla(0, 0%, 100%, 0.8)" }}
                    >
                      <Loader2 className="w-3 h-3 text-muted-foreground animate-spin" />
                      <span className="text-[10px] text-muted-foreground font-medium">
                        Loading all photos…
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Info section */}
              <div className="px-6 py-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
                      <span className="text-2xl">{city.flag}</span>
                      {city.name}
                    </h2>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {city.country}
                      {city.year && (
                        <span
                          className="ml-1.5 text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ background: "hsl(var(--muted))" }}
                        >
                          Since {city.year}
                        </span>
                      )}
                    </p>
                  </div>
                  {hasImages && photoCount > 1 && (
                    <span className="text-xs font-display text-muted-foreground tabular-nums mt-1">
                      {safeIndex + 1} / {photoCount}
                    </span>
                  )}
                </div>

                <a
                  href={`https://www.rsv.pizza/gpp?city=${city.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: "hsl(var(--primary))",
                    color: "hsl(var(--primary-foreground))",
                    boxShadow: "0 4px 16px hsla(5, 85%, 50%, 0.25)",
                  }}
                >
                  RSVP for {city.name}
                  <span>🎉</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CityModal;

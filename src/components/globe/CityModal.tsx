import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { type CityEntry, hasPhotos } from "@/data/cityManifest";

interface CityModalProps {
  city: CityEntry | null;
  open: boolean;
  onClose: () => void;
}

const CityModal = ({ city, open, onClose }: CityModalProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const touchStart = useRef<number | null>(null);
  const cityHasPhotos = city ? hasPhotos(city) : false;
  const photoCount = city?.photos.length ?? 0;
  const safeIndex = photoCount > 0 ? Math.min(currentIndex, photoCount - 1) : 0;

  // Reset index when city changes
  useEffect(() => {
    setCurrentIndex(0);
    setDirection(0);
  }, [city?.slug]);

  // Lock body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
    }
  }, [open]);

  // Keyboard navigation
  const goNext = useCallback(() => {
    if (!cityHasPhotos || photoCount <= 1) return;
    setDirection(1);
    setCurrentIndex((i) => (i + 1) % photoCount);
  }, [cityHasPhotos, photoCount]);

  const goPrev = useCallback(() => {
    if (!cityHasPhotos || photoCount <= 1) return;
    setDirection(-1);
    setCurrentIndex((i) => (i - 1 + photoCount) % photoCount);
  }, [cityHasPhotos, photoCount]);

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

  // Touch / swipe handlers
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
          {/* Backdrop — soft frosted overlay */}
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
                boxShadow: "0 24px 80px -12px hsla(220, 30%, 15%, 0.18), 0 8px 24px -8px hsla(220, 30%, 15%, 0.08)",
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

              {/* ── Gallery area ── */}
              <div
                className="relative w-full aspect-[4/3] overflow-hidden"
                style={{ background: "hsl(var(--muted))" }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {cityHasPhotos ? (
                  <AnimatePresence custom={direction} mode="popLayout">
                    <motion.img
                      key={`${city.slug}-${currentIndex}`}
                      custom={direction}
                      variants={slideVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ type: "spring", damping: 30, stiffness: 300 }}
                      src={city.photos[currentIndex].src}
                      alt={city.photos[currentIndex].alt || `${city.name} pizza party`}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "";
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </AnimatePresence>
                ) : (
                  /* ── Empty state ── */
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
                {cityHasPhotos && photoCount > 1 && (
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

                {/* Dot indicators — use scrollable thumbnails for many photos */}
                {cityHasPhotos && photoCount > 1 && photoCount <= 8 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
                    {city.photos.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => { setDirection(i > currentIndex ? 1 : -1); setCurrentIndex(i); }}
                        className="w-2 h-2 rounded-full transition-all duration-300"
                        style={{
                          background: i === currentIndex
                            ? "hsl(0, 0%, 100%)"
                            : "hsla(0, 0%, 100%, 0.45)",
                          transform: i === currentIndex ? "scale(1.3)" : "scale(1)",
                          boxShadow: i === currentIndex ? "0 1px 4px hsla(0,0%,0%,0.2)" : "none",
                        }}
                        aria-label={`Go to photo ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
                {/* Scrollable thumbnail strip for 9+ photos */}
                {cityHasPhotos && photoCount > 8 && (
                  <div className="absolute bottom-2 left-2 right-2 z-10">
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                      {city.photos.map((photo, i) => (
                        <button
                          key={i}
                          onClick={() => { setDirection(i > currentIndex ? 1 : -1); setCurrentIndex(i); }}
                          className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 transition-all duration-200"
                          style={{
                            borderColor: i === currentIndex ? "white" : "transparent",
                            opacity: i === currentIndex ? 1 : 0.6,
                          }}
                        >
                          <img src={photo.src} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ── Info section ── */}
              <div className="px-6 py-5 space-y-4">
                {/* City header */}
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
                        <span className="ml-1.5 text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "hsl(var(--muted))" }}>
                          Since {city.year}
                        </span>
                      )}
                    </p>
                  </div>
                  {cityHasPhotos && photoCount > 1 && (
                    <span className="text-xs font-display text-muted-foreground tabular-nums mt-1">
                      {currentIndex + 1} / {photoCount}
                    </span>
                  )}
                </div>

                {/* CTA */}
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

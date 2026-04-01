import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, MapPin, Loader2, ExternalLink, Calendar } from "lucide-react";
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

  useEffect(() => {
    if (!city || !open) return;
    setCurrentIndex(0);
    setDirection(0);
    const manifestUrls = city.photos.map((p) => p.src);
    setPhotos(manifestUrls);
    setLoading(true);
    fetchCityPhotos(city.slug).then((urls) => {
      if (urls.length > 0) setPhotos(urls);
      setLoading(false);
    });
  }, [city?.slug, open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = ""; };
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

  const handleTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(diff) > 50) { diff > 0 ? goPrev() : goNext(); }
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
            transition={{ duration: 0.3 }}
            onClick={onClose}
            style={{
              background: "hsla(220, 30%, 8%, 0.6)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full max-w-lg pointer-events-auto rounded-3xl overflow-hidden"
              initial={{ scale: 0.92, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 350 }}
              style={{
                background: "hsla(0, 0%, 100%, 0.95)",
                backdropFilter: "blur(24px)",
                boxShadow: "0 32px 80px -16px hsla(220, 30%, 10%, 0.25), 0 8px 24px -8px hsla(220, 30%, 10%, 0.1)",
              }}
            >
              {/* Close */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                style={{
                  background: "hsla(0, 0%, 100%, 0.85)",
                  boxShadow: "0 2px 8px hsla(220, 30%, 15%, 0.1)",
                }}
                aria-label="Close"
              >
                <X className="w-4 h-4 text-foreground" />
              </button>

              {/* Gallery */}
              <div
                className="relative w-full aspect-[16/10] overflow-hidden"
                style={{ background: "hsl(var(--muted))" }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {loading && !hasImages && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                  </div>
                )}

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
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  </AnimatePresence>
                )}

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
                    <p className="text-sm font-display font-bold text-foreground/60">Photos coming soon</p>
                    <p className="text-xs text-muted-foreground max-w-[200px] text-center leading-relaxed">
                      Be the first to share moments from the {city.name} pizza party!
                    </p>
                  </div>
                )}

                {/* Nav arrows */}
                {hasImages && photoCount > 1 && (
                  <>
                    <button
                      onClick={goPrev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: "hsla(0, 0%, 100%, 0.85)", boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.12)" }}
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-5 h-5 text-foreground" />
                    </button>
                    <button
                      onClick={goNext}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: "hsla(0, 0%, 100%, 0.85)", boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.12)" }}
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-5 h-5 text-foreground" />
                    </button>
                  </>
                )}

                {/* Dots (≤8) */}
                {hasImages && photoCount > 1 && photoCount <= 8 && (
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => { setDirection(i > safeIndex ? 1 : -1); setCurrentIndex(i); }}
                        className="w-2 h-2 rounded-full transition-all duration-300"
                        style={{
                          background: i === safeIndex ? "hsl(0, 0%, 100%)" : "hsla(0, 0%, 100%, 0.45)",
                          transform: i === safeIndex ? "scale(1.3)" : "scale(1)",
                          boxShadow: i === safeIndex ? "0 1px 4px hsla(0,0%,0%,0.2)" : "none",
                        }}
                        aria-label={`Go to photo ${i + 1}`}
                      />
                    ))}
                  </div>
                )}

                {/* Thumbnail strip (9+) */}
                {hasImages && photoCount > 8 && (
                  <div className="absolute bottom-2 left-2 right-2 z-10">
                    <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                      {photos.map((url, i) => (
                        <button
                          key={i}
                          onClick={() => { setDirection(i > safeIndex ? 1 : -1); setCurrentIndex(i); }}
                          className="flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 transition-all duration-200"
                          style={{
                            borderColor: i === safeIndex ? "white" : "transparent",
                            opacity: i === safeIndex ? 1 : 0.6,
                          }}
                        >
                          <img src={url} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Loading overlay */}
                {loading && hasImages && (
                  <div className="absolute top-3 left-3 z-10">
                    <div className="flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ background: "hsla(0, 0%, 100%, 0.8)" }}>
                      <Loader2 className="w-3 h-3 text-muted-foreground animate-spin" />
                      <span className="text-[10px] text-muted-foreground font-medium">Loading…</span>
                    </div>
                  </div>
                )}

                {/* Photo counter badge */}
                {hasImages && photoCount > 1 && (
                  <div className="absolute top-4 left-4 z-10">
                    <span
                      className="text-[11px] font-display font-bold tabular-nums px-2.5 py-1 rounded-full"
                      style={{ background: "hsla(0, 0%, 0%, 0.4)", color: "white" }}
                    >
                      {safeIndex + 1} / {photoCount}
                    </span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="px-6 py-5 space-y-4">
                <div>
                  <h2 className="font-hub-display text-2xl text-foreground flex items-center gap-2.5">
                    <span className="text-2xl">{city.flag}</span>
                    {city.name}
                  </h2>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {city.country}
                    </span>
                    {city.region && (
                      <span className="text-[10px] font-hub tracking-wider uppercase text-muted-foreground/60">
                        {city.region}
                      </span>
                    )}
                    {city.year && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Since {city.year}
                      </span>
                    )}
                  </div>
                </div>

                {/* Event info */}
                <div
                  className="flex items-center gap-3 rounded-xl px-4 py-3"
                  style={{ background: "hsl(var(--muted) / 0.5)" }}
                >
                  <span className="text-2xl">🍕</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm text-foreground">
                      Global Pizza Party 2026
                    </p>
                    <p className="text-xs text-muted-foreground">
                      May 22, 2026 · Free pizza, live music & community vibes
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <a
                    href={`https://www.rsv.pizza/gpp?city=${city.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 font-display font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98]"
                    style={{
                      background: "hsl(var(--primary))",
                      color: "hsl(var(--primary-foreground))",
                      boxShadow: "0 4px 16px hsla(5, 85%, 50%, 0.25)",
                    }}
                  >
                    RSVP for {city.name}
                    <span>🎉</span>
                  </a>
                  <a
                    href={`https://map.pizzadao.xyz/?city=${city.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center w-12 rounded-2xl transition-all hover:scale-[1.05] active:scale-[0.97]"
                    style={{
                      background: "hsl(var(--muted) / 0.5)",
                      border: "1px solid hsl(var(--border) / 0.4)",
                    }}
                    aria-label="View on map"
                  >
                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CityModal;

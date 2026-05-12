import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface PhotoSlideshowProps {
  photos: string[];
  initialIndex: number;
  cityName: string;
  cityNames?: string[];
  open: boolean;
  onClose: () => void;
}

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
};

const PhotoSlideshow = ({ photos, initialIndex, cityName, cityNames, open, onClose }: PhotoSlideshowProps) => {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (open) setIndex(initialIndex);
  }, [open, initialIndex]);

  // Lock body scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Keyboard
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") { setDirection(1); setIndex((i) => (i + 1) % photos.length); }
      if (e.key === "ArrowLeft") { setDirection(-1); setIndex((i) => (i - 1 + photos.length) % photos.length); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, photos.length, onClose]);

  const goNext = useCallback(() => { setDirection(1); setIndex((i) => (i + 1) % photos.length); }, [photos.length]);
  const goPrev = useCallback(() => { setDirection(-1); setIndex((i) => (i - 1 + photos.length) % photos.length); }, [photos.length]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) {
      if (dx < 0) goNext(); else goPrev();
    }
    touchStartX.current = null;
  }, [goNext, goPrev]);

  if (!open || photos.length === 0) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ background: "hsla(0, 0%, 0%, 0.92)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
            style={{ background: "hsla(0,0%,100%,0.15)" }}
          >
            <X className="w-5 h-5" style={{ color: "white" }} />
          </button>

          {/* Counter */}
          <div className="absolute top-4 left-4 z-10">
            <span
              className="text-xs font-display font-bold tabular-nums px-3 py-1 rounded-full"
              style={{ background: "hsla(0,0%,100%,0.15)", color: "white" }}
            >
              {index + 1} / {photos.length}
            </span>
          </div>

          {/* City name */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
            <span
              className="text-xs font-display font-medium px-3 py-1.5 rounded-full"
              style={{ background: "hsla(0,0%,100%,0.1)", color: "hsla(0,0%,100%,0.7)" }}
            >
              {cityNames?.[index] ?? cityName}
            </span>
          </div>

          {/* Arrows */}
          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); goPrev(); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full hidden sm:flex items-center justify-center transition-transform hover:scale-110"
                style={{ background: "hsla(0,0%,100%,0.15)" }}
              >
                <ChevronLeft className="w-5 h-5" style={{ color: "white" }} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); goNext(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full hidden sm:flex items-center justify-center transition-transform hover:scale-110"
                style={{ background: "hsla(0,0%,100%,0.15)" }}
              >
                <ChevronRight className="w-5 h-5" style={{ color: "white" }} />
              </button>
            </>
          )}

          {/* Image */}
          <div className="relative w-full h-full flex items-center justify-center px-4 sm:px-16" onClick={(e) => e.stopPropagation()}>
            <AnimatePresence custom={direction} mode="popLayout">
              <motion.img
                key={index}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", damping: 30, stiffness: 250 }}
                src={photos[index]}
                alt={`${cityName} photo ${index + 1}`}
                className="max-w-full max-h-[85vh] object-contain rounded-lg select-none"
                draggable={false}
              />
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoSlideshow;

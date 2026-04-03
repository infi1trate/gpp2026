import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronUp, ChevronLeft, ChevronRight, MapPin, Camera, Users, ExternalLink, Loader2, Calendar, Clock } from "lucide-react";
import { type CityEntry } from "@/data/cityManifest";
import { getCityPizzas } from "@/lib/cityPizzas";
import { useIsMobile } from "@/hooks/use-mobile";

interface CityCardProps {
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

function getAttendeeCount(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  return 18 + Math.abs(hash % 120);
}

function getEnergyLevel(name: string): number {
  const count = getAttendeeCount(name);
  if (count > 90) return 3;
  if (count > 50) return 2;
  return 1;
}

const CityCard = ({ city, open, onClose }: CityCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pizzaCount, setPizzaCount] = useState(0);
  const isMobile = useIsMobile();
  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Load photos when city changes
  useEffect(() => {
    if (!city || !open) return;
    setPhotoIndex(0);
    setDirection(0);
    setExpanded(false);
    const manifestUrls = city.photos.map((p) => p.src);
    setPhotos(manifestUrls);
    setLoading(true);
    fetchCityPhotos(city.slug).then((urls) => {
      if (urls.length > 0) setPhotos(urls);
      setLoading(false);
    });
  }, [city?.slug, open]);

  // Poll pizza count
  useEffect(() => {
    if (!city || !open) return;
    setPizzaCount(getCityPizzas(city.slug));
    const interval = setInterval(() => setPizzaCount(getCityPizzas(city.slug)), 500);
    return () => clearInterval(interval);
  }, [city?.slug, open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const timeout = setTimeout(() => document.addEventListener("click", handler, true), 100);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("click", handler, true);
    };
  }, [open, onClose]);

  // Keyboard
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (expanded && photos.length > 1) {
        if (e.key === "ArrowRight") { setDirection(1); setPhotoIndex((i) => (i + 1) % photos.length); }
        if (e.key === "ArrowLeft") { setDirection(-1); setPhotoIndex((i) => (i - 1 + photos.length) % photos.length); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, expanded, photos.length, onClose]);

  // Touch gestures for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartY.current === null || touchStartX.current === null) return;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 40) {
      if (dy < 0) setExpanded(true);  // swipe up
      else { // swipe down
        if (expanded) setExpanded(false);
        else onClose();
      }
    } else if (Math.abs(dx) > 40 && expanded && photos.length > 1) {
      if (dx < 0) { setDirection(1); setPhotoIndex((i) => (i + 1) % photos.length); }
      else { setDirection(-1); setPhotoIndex((i) => (i - 1 + photos.length) % photos.length); }
    }
    touchStartY.current = null;
    touchStartX.current = null;
  }, [expanded, photos.length, onClose]);

  if (!city) return null;

  const hasPhotos = photos.length > 0;
  const safeIndex = hasPhotos ? Math.min(photoIndex, photos.length - 1) : 0;
  const attendees = getAttendeeCount(city.name);
  const energy = getEnergyLevel(city.name);
  const flames = energy >= 3 ? "🔥🔥🔥" : energy >= 2 ? "🔥🔥" : "🔥";

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 200 : -200, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -200 : 200, opacity: 0 }),
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={cardRef}
          className="fixed z-[55] pointer-events-auto"
          style={{
            bottom: isMobile ? 0 : "1.5rem",
            left: isMobile ? 0 : "50%",
            right: isMobile ? 0 : "auto",
            x: isMobile ? 0 : "-50%",
          }}
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30, mass: 0.8 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <motion.div
            className="overflow-hidden"
            style={{
              borderRadius: isMobile ? "20px 20px 0 0" : "20px",
              background: "hsla(0, 0%, 100%, 0.96)",
              border: isMobile ? "none" : "1px solid hsl(var(--border) / 0.2)",
              boxShadow: "0 -4px 40px hsla(220, 30%, 10%, 0.14), 0 2px 12px hsla(220, 30%, 10%, 0.06)",
              width: isMobile ? "100%" : "380px",
              maxHeight: isMobile ? "85dvh" : "80vh",
              paddingBottom: isMobile ? "env(safe-area-inset-bottom)" : 0,
            }}
            animate={{ height: expanded ? (isMobile ? "85dvh" : "auto") : "auto" }}
            transition={{ type: "spring", stiffness: 350, damping: 32 }}
          >
            {/* Drag handle (mobile) */}
            {isMobile && (
              <div className="flex justify-center pt-2 pb-1">
                <div className="w-10 h-1 rounded-full" style={{ background: "hsl(var(--border))" }} />
              </div>
            )}

            {/* ===== COMPACT STATE ===== */}
            {!expanded && (
              <div className="flex items-stretch gap-0">
                {/* Image — left side, hero priority */}
                <div
                  className="relative shrink-0 overflow-hidden"
                  style={{ width: isMobile ? 100 : 110, minHeight: isMobile ? 100 : 110 }}
                >
                  {hasPhotos ? (
                    <img
                      src={photos[safeIndex]}
                      alt={city.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  ) : loading ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl" style={{ background: "hsl(var(--muted))" }}>
                      🍕
                    </div>
                  )}
                  {/* Photo count badge */}
                  {hasPhotos && photos.length > 1 && (
                    <div
                      className="absolute bottom-1 left-1 flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-bold text-white"
                      style={{ background: "hsla(0, 0%, 0%, 0.5)" }}
                    >
                      <Camera className="w-2 h-2" />
                      {photos.length}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base leading-none">{city.flag}</span>
                      <span className="font-display font-bold text-sm text-foreground truncate">{city.name}</span>
                      <span className="text-xs ml-auto shrink-0">{flames}</span>
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                      <MapPin className="w-2.5 h-2.5" />
                      {city.country}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-medium text-primary tracking-wide">May 22</span>
                      <span className="w-px h-2.5" style={{ background: "hsl(var(--border) / 0.5)" }} />
                      <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                        <Users className="w-2.5 h-2.5" />
                        {attendees} going
                      </span>
                    </div>
                    {pizzaCount > 0 && (
                      <span className="text-[9px] font-medium text-primary/70 mt-0.5 block">
                        🍕 +{pizzaCount.toLocaleString()} dropped here
                      </span>
                    )}
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center gap-2 mt-2">
                    <a
                      href={`https://www.rsv.pizza/gpp?city=${city.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center justify-center gap-1 rounded-xl px-3.5 py-2 font-display font-bold text-[11px] transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                      style={{
                        background: "hsl(var(--primary))",
                        color: "hsl(var(--primary-foreground))",
                        boxShadow: "0 3px 10px hsla(5, 85%, 50%, 0.2)",
                      }}
                    >
                      RSVP 🍕
                    </a>
                    <button
                      onClick={(e) => { e.stopPropagation(); setExpanded(true); }}
                      className="inline-flex items-center gap-0.5 text-[10px] font-display font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      More
                      <ChevronUp className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ===== EXPANDED STATE ===== */}
            {expanded && (
              <div className="overflow-y-auto" style={{ maxHeight: isMobile ? "calc(85dvh - 24px)" : "70vh" }}>
                {/* Full image carousel */}
                <div
                  className="relative w-full overflow-hidden"
                  style={{ aspectRatio: "16/10", background: "hsl(var(--muted))" }}
                >
                  {loading && !hasPhotos && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
                    </div>
                  )}

                  {hasPhotos && (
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
                        alt={`${city.name} photo ${safeIndex + 1}`}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </AnimatePresence>
                  )}

                  {!loading && !hasPhotos && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                      <span className="text-4xl">🍕</span>
                      <p className="text-sm font-display font-bold text-foreground/60">Photos coming soon</p>
                    </div>
                  )}

                  {/* Nav arrows (desktop) */}
                  {hasPhotos && photos.length > 1 && (
                    <>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDirection(-1); setPhotoIndex((i) => (i - 1 + photos.length) % photos.length); }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full hidden sm:flex items-center justify-center transition-all hover:scale-110"
                        style={{ background: "hsla(0,0%,100%,0.85)" }}
                      >
                        <ChevronLeft className="w-4 h-4 text-foreground" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDirection(1); setPhotoIndex((i) => (i + 1) % photos.length); }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full hidden sm:flex items-center justify-center transition-all hover:scale-110"
                        style={{ background: "hsla(0,0%,100%,0.85)" }}
                      >
                        <ChevronRight className="w-4 h-4 text-foreground" />
                      </button>
                    </>
                  )}

                  {/* Dots */}
                  {hasPhotos && photos.length > 1 && photos.length <= 10 && (
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1">
                      {photos.map((_, i) => (
                        <button
                          key={i}
                          onClick={(e) => { e.stopPropagation(); setDirection(i > safeIndex ? 1 : -1); setPhotoIndex(i); }}
                          className="w-2 h-2 rounded-full transition-all duration-200"
                          style={{
                            background: i === safeIndex ? "white" : "hsla(0,0%,100%,0.4)",
                            transform: i === safeIndex ? "scale(1.3)" : "scale(1)",
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {/* Photo counter */}
                  {hasPhotos && photos.length > 1 && (
                    <div className="absolute top-2 left-2 z-10">
                      <span
                        className="text-[10px] font-display font-bold tabular-nums px-2 py-0.5 rounded-full"
                        style={{ background: "hsla(0,0%,0%,0.4)", color: "white" }}
                      >
                        {safeIndex + 1}/{photos.length}
                      </span>
                    </div>
                  )}

                  {/* Collapse button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    style={{ background: "hsla(0,0%,100%,0.85)" }}
                  >
                    <ChevronUp className="w-4 h-4 text-foreground rotate-180" />
                  </button>
                </div>

                {/* Content body */}
                <div className="px-4 pt-4 pb-4 space-y-3">
                  {/* City header */}
                  <div>
                    <h2 className="font-hub-display text-xl leading-tight text-foreground flex items-center gap-2">
                      <span className="text-xl">{city.flag}</span>
                      {city.name}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {city.country}
                      {city.region && <span className="text-muted-foreground/50 ml-1">· {city.region}</span>}
                    </p>
                  </div>

                  {/* Event metadata */}
                  <div
                    className="flex flex-wrap items-center gap-2.5 rounded-xl px-3 py-2.5"
                    style={{
                      background: "hsl(var(--muted) / 0.4)",
                      border: "1px solid hsl(var(--border) / 0.3)",
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span className="font-medium">May 22, 2026</span>
                    </div>
                    <div className="w-px h-3" style={{ background: "hsl(var(--border) / 0.5)" }} />
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      <span className="font-medium">Evening</span>
                    </div>
                    <div className="w-px h-3" style={{ background: "hsl(var(--border) / 0.5)" }} />
                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Users className="w-3 h-3" />
                      <span className="font-medium">+{attendees} going</span>
                    </div>
                  </div>

                  {/* Pizza drops */}
                  {pizzaCount > 0 && (
                    <div
                      className="px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-primary/80 flex items-center gap-1"
                      style={{ background: "hsl(var(--primary) / 0.06)" }}
                    >
                      🍕 +{pizzaCount.toLocaleString()} pizzas dropped here
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Join the community for free pizza, live music, and good vibes at the {city.name} Global Pizza Party.
                  </p>

                  {/* CTAs */}
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <a
                      href={`https://www.rsv.pizza/gpp?city=${city.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-display font-bold text-[12px] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] min-h-[44px]"
                      style={{
                        background: "hsl(var(--primary))",
                        color: "hsl(var(--primary-foreground))",
                        boxShadow: "0 4px 16px hsla(5, 85%, 50%, 0.25)",
                      }}
                    >
                      RSVP for {city.name} 🍕
                    </a>
                    <a
                      href={`https://map.pizzadao.xyz/?city=${city.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-[11px] font-medium text-muted-foreground transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] min-h-[44px]"
                      style={{
                        background: "hsl(var(--muted) / 0.4)",
                        border: "1px solid hsl(var(--border) / 0.3)",
                      }}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View on Map
                    </a>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CityCard;

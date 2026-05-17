import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin, Users, ExternalLink, Loader2, Calendar, Clock, X } from "lucide-react";
import { type CityEntry } from "@/data/cityManifest";
import { getCityPizzas } from "@/lib/cityPizzas";
import { getRsvpEvent, getRsvpEventSync, normalizeKey, preloadRsvpEvents, getRsvpCacheAgeMs, type RsvpEvent } from "@/lib/rsvpEvents";
import { useIsMobile } from "@/hooks/use-mobile";
import PhotoSlideshow from "./PhotoSlideshow";
import NotifyModal from "./NotifyModal";
import { PixelButton } from "./ui/pixel-button";
import CircleFlag from "@/components/ui/CircleFlag";

interface CityCardProps {
  city: CityEntry | null;
  open: boolean;
  onClose: () => void;
}

const PHOTO_BASE =
  "https://raw.githubusercontent.com/PizzaDAO/dow-pizza-party/main/public/photos";
const API_BASE =
  "https://api.github.com/repos/PizzaDAO/dow-pizza-party/contents/public/photos";

// Module-level photo cache so reopening the same city is instant and we don't
// re-hit the GitHub API while it's still in flight.
const photoCache = new Map<string, string[]>();
const photoInflight = new Map<string, Promise<string[]>>();

function fetchCityPhotos(slug: string): Promise<string[]> {
  const cached = photoCache.get(slug);
  if (cached) return Promise.resolve(cached);
  const existing = photoInflight.get(slug);
  if (existing) return existing;
  const p = (async () => {
    try {
      const res = await fetch(`${API_BASE}/${slug}/2025`);
      if (!res.ok) return [];
      const files: { name: string; type: string }[] = await res.json();
      const exts = /\.(jpe?g|png|webp|gif|avif)$/i;
      const urls = files
        .filter((f) => f.type === "file" && exts.test(f.name))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
        .map((f) => `${PHOTO_BASE}/${slug}/2025/${f.name}`);
      photoCache.set(slug, urls);
      return urls;
    } catch {
      return [];
    } finally {
      photoInflight.delete(slug);
    }
  })();
  photoInflight.set(slug, p);
  return p;
}


function formatEventDate(iso: string | null, tz: string | null): { date: string; time: string } | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  try {
    const dateFmt = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: tz ?? undefined,
    });
    const timeFmt = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: tz ?? undefined,
    });
    return { date: dateFmt.format(d), time: timeFmt.format(d) };
  } catch {
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
    };
  }
}

const CityCard = ({ city, open, onClose }: CityCardProps) => {
  // Seed photos synchronously from the manifest + module cache so the card's
  // image area paints on first render instead of after a useEffect tick.
  const initialPhotos = useCallback((c: CityEntry | null): string[] => {
    if (!c) return [];
    const cached = photoCache.get(c.slug);
    if (cached && cached.length > 0) return cached;
    return c.photos.map((p) => p.src);
  }, []);
  const [photos, setPhotos] = useState<string[]>(() => initialPhotos(city));
  const [photoIndex, setPhotoIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pizzaCount, setPizzaCount] = useState(0);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  // Seed RSVP from sync cache to avoid a flash of "Coming Soon" while the
  // async lookup resolves on cards opened after the cache is warm.
  const [rsvpEvent, setRsvpEvent] = useState<RsvpEvent | null>(() =>
    city ? getRsvpEventSync(city.slug, { country: city.country, region: city.region }) : null,
  );
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const isMobile = useIsMobile();
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Load photos when city changes — start from cache/manifest immediately and
  // only flip the loading spinner if we have nothing to show at all.
  useEffect(() => {
    if (!city || !open) return;
    setPhotoIndex(0);
    setDirection(0);
    const cached = photoCache.get(city.slug);
    if (cached && cached.length > 0) {
      setPhotos(cached);
      setLoading(false);
    } else {
      const manifestUrls = city.photos.map((p) => p.src);
      setPhotos(manifestUrls);
      setLoading(manifestUrls.length === 0);
    }
    let cancelled = false;
    fetchCityPhotos(city.slug).then((urls) => {
      if (cancelled) return;
      if (urls.length > 0) setPhotos(urls);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [city?.slug, open]);

  // Poll pizza count
  useEffect(() => {
    if (!city || !open) return;
    setPizzaCount(getCityPizzas(city.slug));
    const interval = setInterval(() => setPizzaCount(getCityPizzas(city.slug)), 500);
    return () => clearInterval(interval);
  }, [city?.slug, open]);

  // Fetch live RSVP event metadata when card opens. Use the sync cache first
  // so a warm cache hit paints with no delay; only show "loading" when we
  // truly have nothing.
  useEffect(() => {
    if (!city || !open) return;
    let cancelled = false;
    const sync = getRsvpEventSync(city.slug, { country: city.country, region: city.region });
    setRsvpEvent(sync);
    setRsvpLoading(!sync);
    if (getRsvpCacheAgeMs() > 60_000) {
      preloadRsvpEvents({ force: true });
    }
    getRsvpEvent(city.slug, { country: city.country, region: city.region }).then((evt) => {
      if (cancelled) return;
      setRsvpEvent(evt);
      setRsvpLoading(false);
    });
    return () => { cancelled = true; };
  }, [city?.slug, open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) onClose();
    };
    const timeout = setTimeout(() => document.addEventListener("click", handler, true), 100);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("click", handler, true);
    };
  }, [open, onClose]);

  // Keyboard nav
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (photos.length > 1) {
        if (e.key === "ArrowRight") { setDirection(1); setPhotoIndex((i) => (i + 1) % photos.length); }
        if (e.key === "ArrowLeft") { setDirection(-1); setPhotoIndex((i) => (i - 1 + photos.length) % photos.length); }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, photos.length, onClose]);

  // Touch: swipe left/right for photos, swipe down to dismiss
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dy) > Math.abs(dx) && dy > 60) {
      onClose();
    } else if (Math.abs(dx) > 40 && photos.length > 1) {
      if (dx < 0) { setDirection(1); setPhotoIndex((i) => (i + 1) % photos.length); }
      else { setDirection(-1); setPhotoIndex((i) => (i - 1 + photos.length) % photos.length); }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  }, [photos.length, onClose]);

  if (!city) return null;

  const hasPhotos = photos.length > 0;
  const safeIndex = hasPhotos ? Math.min(photoIndex, photos.length - 1) : 0;
  const hasEvent = !!rsvpEvent;
  const eventDateInfo = hasEvent ? formatEventDate(rsvpEvent!.date, rsvpEvent!.timezone) : null;
  const eventEndInfo = hasEvent ? formatEventDate(rsvpEvent!.endTime, rsvpEvent!.timezone) : null;
  const hasGuestCount = hasEvent && typeof rsvpEvent!.guestCount === "number" && rsvpEvent!.guestCount > 0;
  const attendees = hasGuestCount ? rsvpEvent!.guestCount! : 0;
  const venue = hasEvent ? (rsvpEvent!.venueName || rsvpEvent!.address) : null;
  // Deterministic fallback: every manifest city has a landing page at rsv.pizza/{slug}.
  // Used when API metadata isn't available so we still surface an RSVP CTA instead
  // of a misleading "Get Notified".
  const fallbackEventUrl = `https://rsv.pizza/${normalizeKey(city.slug)}`;
  const eventUrl = hasEvent && rsvpEvent!.url ? rsvpEvent!.url : fallbackEventUrl;
  const rsvpOpen = !!(hasEvent && rsvpEvent!.rsvpOpen);
  // With a deterministic fallback, every manifest city gets an RSVP link.
  // "view" is reserved for cities the API explicitly says are closed.
  const ctaMode: "rsvp" | "view" | "notify" = hasEvent
    ? rsvpOpen ? "rsvp" : "view"
    : "rsvp";
  const showDateRow = !!eventDateInfo?.date || !hasEvent;
  const showTimeRow = !!eventDateInfo?.time || !hasEvent;
  // Only show attendee count when it's a real number from the rsv.pizza API.
  // Never show a fabricated/hash-derived count.
  const showAttendeeRow = hasGuestCount;

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 200 : -200, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -200 : 200, opacity: 0 }),
  };

  return (
    <AnimatePresence>{/* No mode="wait": don't block new card mount on the previous card's exit. */}
      {open && (
        <motion.div
          key={city.slug}
          ref={cardRef}
          data-city-card
          className="fixed z-[55] pointer-events-auto"
          style={{
            bottom: isMobile ? 0 : "1.5rem",
            left: isMobile ? 0 : "50%",
            right: isMobile ? 0 : "auto",
            x: isMobile ? 0 : "-50%",
          }}
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.8 }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="pixel-modal overflow-hidden border-2"
            style={{
              borderRadius: isMobile ? "24px 24px 0 0" : "var(--radius-card)",
              background: "hsla(0, 0%, 100%, 0.97)",
              borderColor: isMobile ? "transparent" : "hsl(220 18% 70%)",
              width: isMobile ? "100%" : "380px",
              maxHeight: isMobile ? "80dvh" : "75vh",
              paddingBottom: isMobile ? "env(safe-area-inset-bottom)" : 0,
            }}
          >
            {/* Drag handle (mobile) */}
            {isMobile && (
              <div className="flex justify-center pt-2 pb-1">
                <div className="w-10 h-1 rounded-full" style={{ background: "hsl(var(--border))" }} />
              </div>
            )}

            <div className="overflow-y-auto" style={{ maxHeight: isMobile ? "calc(80dvh - 20px)" : "75vh" }}>
              {/* Image carousel — hidden entirely when there are no photos */}
              {(loading || hasPhotos) && (
                <div
                  className="relative w-full overflow-hidden"
                  style={{ aspectRatio: "16/10", background: "hsl(var(--muted))" }}
                >
                  {loading && !hasPhotos && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-7 h-7 text-muted-foreground animate-spin" />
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
                        // decoding=async + lazy loading keeps image work off the main
                        // thread so the card shell paints immediately even on
                        // mobile Safari where image decode can stall the UI thread.
                        decoding="async"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover cursor-pointer"
                        onClick={(e) => { e.stopPropagation(); setSlideshowOpen(true); }}
                      />
                    </AnimatePresence>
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

                  {/* Close button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); onClose(); }}
                    className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    style={{ background: "hsla(0,0%,100%,0.85)" }}
                  >
                    <X className="w-4 h-4 text-foreground" />
                  </button>
                </div>
              )}

              {/* Floating close button when no image area is rendered */}
              {!loading && !hasPhotos && (
                <button
                  onClick={(e) => { e.stopPropagation(); onClose(); }}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  style={{ background: "hsla(0,0%,100%,0.92)", boxShadow: "0 2px 8px hsla(220,30%,15%,0.18)" }}
                  aria-label="Close"
                >
                  <X className="w-4 h-4 text-foreground" />
                </button>
              )}

              {/* Content */}
              <div className="px-4 pt-3.5 pb-4 space-y-3">
                {/* City header */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-hub-display text-lg leading-tight text-foreground flex items-center gap-2">
                      <CircleFlag flag={city.flag} size={20} title={city.country} />
                      {city.name}
                    </h2>
                    {!rsvpLoading && (!hasEvent || !rsvpEvent?.approved) && (
                      <span
                        className="shrink-0 text-[9px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full"
                        style={{
                          background: "hsl(var(--muted))",
                          color: "hsl(var(--muted-foreground))",
                          border: "1px solid hsl(var(--border) / 0.5)",
                        }}
                      >
                        Coming Soon
                      </span>
                    )}
                  </div>
                  {(city.country || city.region) && (
                    <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {city.country}
                      {city.region && (
                        <span className="text-muted-foreground/50 ml-1">
                          {city.country ? "· " : ""}{city.region}
                        </span>
                      )}
                    </p>
                  )}
                  {venue && (
                    <p className="text-[11px] text-foreground/75 mt-1 font-medium truncate">
                      📍 {venue}
                    </p>
                  )}
                </div>

                {/* Event metadata — render only available rows */}
                {(showDateRow || showTimeRow || showAttendeeRow) && (
                  <div
                    className="pixel-chip flex flex-wrap items-center gap-2.5 px-3 py-2 border-2"
                    style={{
                      borderRadius: "var(--radius-control)",
                      background: "hsl(var(--muted) / 0.55)",
                      borderColor: "hsl(var(--border))",
                    }}
                  >
                    {showDateRow && (
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span className="font-medium">
                          {eventDateInfo?.date ?? "May 22, 2026"}
                        </span>
                      </div>
                    )}
                    {showDateRow && showTimeRow && (
                      <div className="w-px h-3" style={{ background: "hsl(var(--border) / 0.5)" }} />
                    )}
                    {showTimeRow && (
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span className="font-medium">
                          {eventDateInfo?.time ?? "Evening"}
                          {hasEvent && eventEndInfo?.time && eventEndInfo.time !== eventDateInfo?.time && (
                            <> – {eventEndInfo.time}</>
                          )}
                        </span>
                      </div>
                    )}
                    {(showDateRow || showTimeRow) && showAttendeeRow && (
                      <div className="w-px h-3" style={{ background: "hsl(var(--border) / 0.5)" }} />
                    )}
                    {showAttendeeRow && (
                      <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Users className="w-3 h-3" />
                        <span className="font-medium">
                          {hasGuestCount
                            ? `+${attendees.toLocaleString()} going`
                            : `+${attendees} going`}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Pizza drops */}
                {pizzaCount > 0 && (
                  <div
                    className="pixel-chip self-start px-2.5 py-1 rounded-[8px] text-[10px] font-bold uppercase tracking-[0.06em] text-primary flex items-center gap-1 border-2"
                    style={{ background: "hsl(var(--primary) / 0.1)", borderColor: "hsl(var(--primary) / 0.25)" }}
                  >
                    +{pizzaCount.toLocaleString()} pizzas dropped
                  </div>
                )}

                {/* Description */}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {hasEvent
                    ? `Join ${rsvpEvent!.hostName ?? "the community"} for free pizza, live music, and good vibes at the ${city.name} Global Pizza Party.`
                    : `An event for ${city.name} hasn't been announced yet — get notified the moment a host steps up.`}
                </p>

                {/* CTAs */}
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  {hasEvent && rsvpEvent?.approved ? (
                    <PixelButton asChild variant="primary" size="md" className="flex-1">
                      <a
                        href={eventUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink />
                        {ctaMode === "rsvp" ? "RSVP" : "View Party"}
                      </a>
                    </PixelButton>
                  ) : (
                    <PixelButton
                      variant="primary"
                      size="md"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        setNotifyOpen(true);
                      }}
                    >
                      Get Notified
                    </PixelButton>
                  )}
                  <PixelButton asChild variant="outline" size="md">
                    <a
                      href={`https://map.pizzadao.xyz/?city=${city.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink />
                      View Map
                    </a>
                  </PixelButton>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <PhotoSlideshow
        photos={photos}
        initialIndex={safeIndex}
        cityName={city.name}
        open={slideshowOpen}
        onClose={() => setSlideshowOpen(false)}
      />

      <NotifyModal
        open={notifyOpen}
        onClose={() => setNotifyOpen(false)}
        citySlug={city.slug}
        cityName={city.name}
      />
    </AnimatePresence>
  );
};

export default CityCard;

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cityManifest, type CityEntry } from "@/data/cityManifest";
import { useIsMobile } from "@/hooks/use-mobile";

interface LivePhotoPinProps {
  /** Suppress pins when true (blast round, modal open, share card, etc.) */
  suppressed?: boolean;
  onCityClick?: (city: CityEntry) => void;
}

const LABELS = ["Live from", "New from", "Just dropped in", "Party update from"];

// Cities that actually have photos
const PHOTO_CITIES = cityManifest.filter((c) => c.photos.length > 0);

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const LivePhotoPin = ({ suppressed = false, onCityClick }: LivePhotoPinProps) => {
  const isMobile = useIsMobile();
  const [activeCity, setActiveCity] = useState<CityEntry | null>(null);
  const [label, setLabel] = useState("");
  const [photoSrc, setPhotoSrc] = useState("");
  const [visible, setVisible] = useState(false);
  const lastSlugRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const cycleRef = useRef<ReturnType<typeof setTimeout>>();

  const getInterval = useCallback(() => {
    const base = isMobile ? 16000 : 12000;
    const jitter = isMobile ? 8000 : 8000;
    return base + Math.random() * jitter;
  }, [isMobile]);

  const showPin = useCallback(() => {
    if (PHOTO_CITIES.length === 0) return;

    // Pick a city different from the last one
    let city = pickRandom(PHOTO_CITIES);
    let attempts = 0;
    while (city.slug === lastSlugRef.current && attempts < 5) {
      city = pickRandom(PHOTO_CITIES);
      attempts++;
    }
    lastSlugRef.current = city.slug;

    const photo = pickRandom(city.photos);
    setActiveCity(city);
    setLabel(pickRandom(LABELS));
    setPhotoSrc(photo.src);
    setVisible(true);

    // Auto-hide after display duration
    timerRef.current = setTimeout(() => {
      setVisible(false);
    }, isMobile ? 5000 : 6000);
  }, [isMobile]);

  const scheduleCycle = useCallback(() => {
    cycleRef.current = setTimeout(() => {
      if (!suppressed) {
        showPin();
      }
      scheduleCycle();
    }, getInterval());
  }, [suppressed, showPin, getInterval]);

  // Start cycle
  useEffect(() => {
    // Initial delay before first pin
    const initial = setTimeout(() => {
      if (!suppressed) showPin();
      scheduleCycle();
    }, isMobile ? 10000 : 6000);

    return () => {
      clearTimeout(initial);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (cycleRef.current) clearTimeout(cycleRef.current);
    };
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  // Hide immediately when suppressed
  useEffect(() => {
    if (suppressed && visible) {
      setVisible(false);
    }
  }, [suppressed, visible]);

  const handleClick = useCallback(() => {
    if (activeCity && onCityClick) {
      setVisible(false);
      onCityClick(activeCity);
    }
  }, [activeCity, onCityClick]);

  // Position: random quadrant near globe edge
  const [position] = useState(() => {
    const side = Math.random() > 0.5 ? "right" : "left";
    const vOffset = 20 + Math.random() * 30; // 20-50% from top
    return { side, vOffset };
  });

  return (
    <AnimatePresence>
      {visible && activeCity && (
        <motion.div
          className="absolute z-[25] pointer-events-auto cursor-pointer"
          style={{
            top: `${position.vOffset}%`,
            [position.side]: isMobile ? "0.5rem" : "1.5rem",
          }}
          initial={{ opacity: 0, scale: 0.85, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -6 }}
          transition={{ type: "spring", stiffness: 420, damping: 28, mass: 0.7 }}
          onClick={handleClick}
        >
          {/* Pulse ring behind */}
          <motion.div
            className="absolute -inset-2 rounded-2xl pointer-events-none"
            style={{ border: "1.5px solid hsla(45, 90%, 55%, 0.3)" }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: [0, 0.6, 0],
              scale: [0.92, 1.08, 1.12],
            }}
            transition={{ duration: 2, ease: "easeOut" }}
          />

          <div
            className="rounded-2xl overflow-hidden flex items-center gap-2.5 pr-3 transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background: "hsla(0, 0%, 100%, 0.94)",
              backdropFilter: "blur(16px)",
              border: "1px solid hsl(var(--border) / 0.25)",
              boxShadow:
                "0 8px 28px hsla(220, 30%, 10%, 0.12), 0 2px 8px hsla(220, 30%, 10%, 0.06)",
              maxWidth: isMobile ? "200px" : "220px",
            }}
          >
            {/* Thumbnail */}
            <div
              className="relative shrink-0 overflow-hidden"
              style={{
                width: isMobile ? 44 : 50,
                height: isMobile ? 44 : 50,
              }}
            >
              <img
                src={photoSrc}
                alt={activeCity.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              {/* Subtle warm glow on image */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(135deg, hsla(45, 90%, 55%, 0.12) 0%, transparent 60%)",
                }}
              />
            </div>

            {/* Text */}
            <div className="min-w-0 py-2">
              <span
                className="block text-[8px] font-display font-medium tracking-wider uppercase truncate"
                style={{ color: "hsl(var(--primary))" }}
              >
                {label}
              </span>
              <span className="flex items-center gap-1 mt-0.5">
                <span className="text-xs leading-none">{activeCity.flag}</span>
                <span
                  className="font-display font-bold text-[11px] text-foreground truncate"
                >
                  {activeCity.name}
                </span>
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LivePhotoPin;

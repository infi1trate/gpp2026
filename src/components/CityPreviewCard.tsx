import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ChevronRight, Camera, Users, Flame, ExternalLink } from "lucide-react";
import { type CityEntry } from "@/data/cityManifest";

interface CityPreviewCardProps {
  city: CityEntry | null;
  open: boolean;
  onClose: () => void;
  onViewEvent: (city: CityEntry) => void;
}

// Deterministic "attendees" from city name
function getAttendeeCount(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  return 18 + Math.abs(hash % 120);
}

// Deterministic energy level 1-3
function getEnergyLevel(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
  const count = 18 + Math.abs(hash % 120);
  if (count > 90) return 3;
  if (count > 50) return 2;
  return 1;
}

// Session-based pizza tracker per city
const cityPizzaDrops: Record<string, number> = {};

export function addCityPizzas(slug: string, amount: number) {
  cityPizzaDrops[slug] = (cityPizzaDrops[slug] || 0) + amount;
}

export function getCityPizzas(slug: string): number {
  return cityPizzaDrops[slug] || 0;
}

const CityPreviewCard = ({ city, open, onClose, onViewEvent }: CityPreviewCardProps) => {
  const [pizzaCount, setPizzaCount] = useState(0);
  const [hovered, setHovered] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  // Poll for pizza updates while open
  useEffect(() => {
    if (!city || !open) return;
    setPizzaCount(getCityPizzas(city.slug));
    pollRef.current = setInterval(() => {
      setPizzaCount(getCityPizzas(city.slug));
    }, 500);
    return () => clearInterval(pollRef.current);
  }, [city?.slug, open]);

  // Close on outside click — listen for clicks not on the card
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const card = document.getElementById("city-preview-card");
      if (card && !card.contains(e.target as Node)) {
        onClose();
      }
    };
    // Delay so the click that opened the card doesn't immediately close it
    const timeout = setTimeout(() => {
      document.addEventListener("click", handler, true);
    }, 100);
    return () => {
      clearTimeout(timeout);
      document.removeEventListener("click", handler, true);
    };
  }, [open, onClose]);

  if (!city) return null;

  const thumbSrc = city.photos[0]?.src;
  const photoCount = city.photos.length;
  const attendees = getAttendeeCount(city.name);
  const energy = getEnergyLevel(city.name);
  const flames = energy >= 3 ? "🔥🔥🔥" : energy >= 2 ? "🔥🔥" : "🔥";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="city-preview-card"
          className="fixed z-[55] left-1/2"
          style={{ bottom: "5.5rem", x: "-50%" }}
          initial={{ y: 20, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 14, opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 460, damping: 30, mass: 0.8 }}
        >
          <div
            className="rounded-2xl overflow-hidden transition-all duration-200"
            style={{
              background: "hsla(0, 0%, 100%, 0.96)",
              backdropFilter: hovered ? "blur(24px)" : "blur(16px)",
              border: "1px solid hsl(var(--border) / 0.3)",
              boxShadow: hovered
                ? "0 12px 40px hsla(220, 30%, 10%, 0.16), 0 4px 12px hsla(220, 30%, 10%, 0.08)"
                : "0 8px 32px hsla(220, 30%, 10%, 0.12), 0 2px 8px hsla(220, 30%, 10%, 0.06)",
              minWidth: "280px",
              maxWidth: "380px",
              transform: hovered ? "translateY(-2px)" : "translateY(0)",
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            {/* Top row: thumbnail + info */}
            <div className="flex items-center gap-3 p-3">
              {/* Thumbnail */}
              <div
                className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 transition-all duration-300"
                style={{
                  background: "hsl(var(--muted))",
                  boxShadow: hovered ? "0 0 12px hsla(45, 90%, 55%, 0.2)" : "none",
                }}
              >
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={city.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🍕</div>
                )}
                {photoCount > 1 && (
                  <div
                    className="absolute bottom-0.5 right-0.5 flex items-center gap-0.5 px-1 py-0.5 rounded text-[8px] font-bold text-white"
                    style={{ background: "hsla(0, 0%, 0%, 0.5)" }}
                  >
                    <Camera className="w-2 h-2" />
                    {photoCount}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base leading-none">{city.flag}</span>
                  <span className="font-display font-bold text-sm text-foreground truncate">{city.name}</span>
                  <span className="text-xs ml-auto shrink-0" title="Energy">{flames}</span>
                </div>
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                  <MapPin className="w-2.5 h-2.5" />
                  {city.country}
                </span>
                {/* Event timing + social proof */}
                <div className="flex items-center gap-2.5 mt-1">
                  <span className="text-[10px] font-medium text-primary tracking-wide">May 22</span>
                  <span className="w-px h-2.5" style={{ background: "hsl(var(--border) / 0.5)" }} />
                  <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                    <Users className="w-2.5 h-2.5" />
                    {attendees} going
                  </span>
                </div>
              </div>
            </div>

            {/* Pizza drops line */}
            {pizzaCount > 0 && (
              <div
                className="mx-3 -mt-1 mb-2 px-2.5 py-1 rounded-lg text-[10px] font-medium text-primary/80 flex items-center gap-1"
                style={{ background: "hsl(var(--primary) / 0.06)" }}
              >
                <span>🍕</span>
                +{pizzaCount.toLocaleString()} pizzas dropped here
              </div>
            )}

            {/* CTAs */}
            <div className="flex items-center gap-2 px-3 pb-3">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(`https://www.rsv.pizza/gpp?city=${city.slug}`, "_blank");
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-display font-bold text-[12px] transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                style={{
                  background: "hsl(var(--primary))",
                  color: "hsl(var(--primary-foreground))",
                  boxShadow: "0 4px 14px hsla(5, 85%, 50%, 0.25)",
                }}
              >
                RSVP 🍕
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewEvent(city);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2.5 font-display font-medium text-[11px] text-muted-foreground transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]"
                style={{
                  background: "hsl(var(--muted) / 0.5)",
                  border: "1px solid hsl(var(--border) / 0.3)",
                }}
              >
                View event
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CityPreviewCard;

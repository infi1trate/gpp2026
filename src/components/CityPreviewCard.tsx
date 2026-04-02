import { motion, AnimatePresence } from "framer-motion";
import { MapPin, ChevronRight, Camera } from "lucide-react";
import { type CityEntry } from "@/data/cityManifest";

interface CityPreviewCardProps {
  city: CityEntry | null;
  open: boolean;
  onClose: () => void;
  onViewEvent: (city: CityEntry) => void;
}

const CityPreviewCard = ({ city, open, onClose, onViewEvent }: CityPreviewCardProps) => {
  if (!city) return null;

  const thumbSrc = city.photos[0]?.src;
  const photoCount = city.photos.length;

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Transparent dismiss layer */}
          <motion.div
            className="fixed inset-0 z-[60]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Card */}
          <motion.div
            className="fixed z-[61] left-1/2"
            style={{ bottom: "6rem", x: "-50%" }}
            initial={{ y: 30, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <div
              className="flex items-center gap-3 pl-1.5 pr-3 py-1.5 rounded-2xl cursor-pointer group"
              style={{
                background: "hsla(0, 0%, 100%, 0.95)",
                backdropFilter: "blur(16px)",
                border: "1px solid hsl(var(--border) / 0.35)",
                boxShadow:
                  "0 8px 32px hsla(220, 30%, 10%, 0.12), 0 2px 8px hsla(220, 30%, 10%, 0.06)",
                minWidth: "260px",
                maxWidth: "360px",
              }}
              onClick={() => onViewEvent(city)}
            >
              {/* Thumbnail */}
              <div
                className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0"
                style={{ background: "hsl(var(--muted))" }}
              >
                {thumbSrc ? (
                  <img
                    src={thumbSrc}
                    alt={city.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">
                    🍕
                  </div>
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
                  <span className="font-display font-bold text-sm text-foreground truncate">
                    {city.name}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
                  <MapPin className="w-2.5 h-2.5" />
                  {city.country}
                </span>
              </div>

              {/* CTA arrow */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-110"
                style={{
                  background: "hsl(var(--primary))",
                }}
              >
                <ChevronRight className="w-4 h-4" style={{ color: "hsl(var(--primary-foreground))" }} />
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CityPreviewCard;

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { type CityEntry, hasPhotos } from "@/data/cityManifest";

interface CityModalProps {
  city: CityEntry | null;
  open: boolean;
  onClose: () => void;
}

const CityModal = ({ city, open, onClose }: CityModalProps) => {
  if (!city) return null;

  const cityHasPhotos = hasPhotos(city);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl flex items-center gap-2">
            <span className="text-3xl">{city.flag}</span>
            {city.name}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {city.country} · Global Pizza Party {city.year ? `since ${city.year}` : "2026"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {/* Photo gallery or placeholder grid */}
          <div className="grid grid-cols-2 gap-2">
            {cityHasPhotos ? (
              city.photos.map((photo, i) => (
                <img
                  key={i}
                  src={photo.src}
                  alt={photo.alt || `${city.name} pizza party`}
                  className="aspect-square rounded-xl object-cover bg-muted"
                  onError={(e) => {
                    // Graceful fallback for broken images
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ))
            ) : (
              [1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="aspect-square rounded-xl bg-muted flex items-center justify-center text-3xl"
                >
                  🍕
                </div>
              ))
            )}
          </div>
          <div className="flex gap-3">
            <a
              href={`https://www.rsv.pizza/gpp?city=${city.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 font-display font-bold text-primary-foreground text-sm hover:scale-105 transition-transform shadow-lg"
            >
              RSVP for {city.name} 🎉
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CityModal;

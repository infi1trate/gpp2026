import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { GlobeCity } from "./globeData";

interface CityModalProps {
  city: GlobeCity | null;
  open: boolean;
  onClose: () => void;
}

const CityModal = ({ city, open, onClose }: CityModalProps) => {
  if (!city) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl flex items-center gap-2">
            <span className="text-3xl">{city.flag}</span>
            {city.name}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {city.country} · Global Pizza Party 2026
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {/* Placeholder party image grid */}
          <div className="grid grid-cols-2 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="aspect-square rounded-xl bg-muted flex items-center justify-center text-3xl"
              >
                🍕
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <a
              href="https://www.rsv.pizza/gpp"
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

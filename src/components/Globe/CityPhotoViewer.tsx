import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import type { City } from "./globe-data";

interface CityPhotoViewerProps {
  city: City | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CityPhotoViewer = ({ city, open, onOpenChange }: CityPhotoViewerProps) => {
  if (!city) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-2xl font-hub-display">
            {city.flag} {city.name}
          </DialogTitle>
          <DialogDescription>
            Global Pizza Party — {city.name}
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-2">
          <Carousel opts={{ loop: true }}>
            <CarouselContent>
              {city.photos.map((photo, idx) => (
                <CarouselItem key={idx}>
                  <div className="aspect-[4/3] overflow-hidden rounded-lg">
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-3 sm:-left-5" />
            <CarouselNext className="-right-3 sm:-right-5" />
          </Carousel>
        </div>

        <div className="px-6 pb-6 pt-2">
          <a
            href="#cities"
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 font-display font-bold text-primary-foreground text-sm hover:scale-105 transition-transform shadow-lg w-full"
          >
            Find Your Party in {city.name} 🍕
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CityPhotoViewer;

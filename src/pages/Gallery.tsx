import { useState, useMemo } from "react";
import { ArrowLeft, Shuffle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import GalleryGrid from "@/components/GalleryGrid";
import { getGalleryFeed, getRegions, type GalleryPhoto } from "@/lib/galleryData";

const Gallery = () => {
  const allPhotos = useMemo(() => getGalleryFeed(), []);
  const regions = useMemo(() => getRegions(), []);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const [shuffleKey, setShuffleKey] = useState(0);

  const filtered = useMemo(() => {
    let list = activeRegion
      ? allPhotos.filter((p) => p.region === activeRegion)
      : allPhotos;
    if (shuffleKey > 0) {
      list = [...list].sort(() => Math.random() - 0.5);
    }
    return list;
  }, [allPhotos, activeRegion, shuffleKey]);

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal header */}
      <div className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{
          background: "hsla(var(--background) / 0.88)",
          borderColor: "hsl(var(--border) / 0.3)",
        }}>
        <div className="container mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground/60 hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-body font-medium">Back</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShuffleKey((k) => k + 1)}
              className="flex items-center gap-1.5 text-xs font-body font-medium text-foreground/50 hover:text-foreground transition-colors px-2 py-1.5 rounded-full hover:bg-muted"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 pt-10 pb-4">
        {/* Title */}
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">
          The global pizza archive
        </h1>
        <p className="text-sm text-muted-foreground font-body mb-6 max-w-md">
          Moments from pizza parties around the world.
        </p>

        {/* Region filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveRegion(null)}
            className={`text-xs font-body font-medium px-3 py-1.5 rounded-full transition-colors ${
              !activeRegion
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>
          {regions.map((r) => (
            <button
              key={r}
              onClick={() => setActiveRegion(r === activeRegion ? null : r)}
              className={`text-xs font-body font-medium px-3 py-1.5 rounded-full transition-colors ${
                activeRegion === r
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground font-body py-20 text-center">
            No photos in this region yet.
          </p>
        ) : (
          <GalleryGrid photos={filtered} />
        )}

        <div className="py-12 text-center">
          <span className="text-xs text-muted-foreground/40 font-body">
            {filtered.length} photos from {new Set(filtered.map((p) => p.city)).size} cities
          </span>
        </div>
      </div>
    </div>
  );
};

export default Gallery;

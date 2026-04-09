import { useState, useMemo } from "react";
import { ArrowLeft, Shuffle } from "lucide-react";
import { Link } from "react-router-dom";
import GalleryGrid from "@/components/GalleryGrid";
import { getGalleryFeed, getRegions } from "@/lib/galleryData";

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
      {/* Minimal sticky header */}
      <div
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{
          background: "hsla(var(--background) / 0.88)",
          borderColor: "hsl(var(--border) / 0.2)",
        }}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-body font-medium">Back</span>
          </Link>
          <button
            onClick={() => setShuffleKey((k) => k + 1)}
            className="flex items-center gap-1.5 text-xs font-body font-medium text-foreground/40 hover:text-foreground transition-colors px-2.5 py-1.5 rounded-full hover:bg-muted"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
        </div>
      </div>

      {/* Editorial header */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-16 pb-6 sm:pb-8">
        <h1
          className="font-hub-display text-4xl sm:text-5xl lg:text-6xl leading-[0.9] tracking-[-0.02em]"
          style={{ color: "hsl(var(--foreground))" }}
        >
          The Global
          <br />
          Pizza Archive
        </h1>
        <p
          className="text-sm sm:text-base font-body mt-3 sm:mt-4 max-w-lg leading-relaxed"
          style={{ color: "hsl(var(--muted-foreground))" }}
        >
          Moments captured from pizza parties across every continent.
          A living document of what happens when communities gather around a shared table.
        </p>

        {/* Region filters */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-6 sm:mt-8">
          <button
            onClick={() => setActiveRegion(null)}
            className={`text-[11px] sm:text-xs font-body font-medium px-3 py-1.5 rounded-full transition-all duration-200 ${
              !activeRegion
                ? "bg-foreground text-background"
                : "text-foreground/40 hover:text-foreground hover:bg-muted"
            }`}
          >
            All
          </button>
          {regions.map((r) => (
            <button
              key={r}
              onClick={() => setActiveRegion(r === activeRegion ? null : r)}
              className={`text-[11px] sm:text-xs font-body font-medium px-3 py-1.5 rounded-full transition-all duration-200 ${
                activeRegion === r
                  ? "bg-foreground text-background"
                  : "text-foreground/40 hover:text-foreground hover:bg-muted"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pb-8">
        {filtered.length === 0 ? (
          <p
            className="text-sm font-body py-20 text-center"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            No photos in this region yet.
          </p>
        ) : (
          <GalleryGrid photos={filtered} />
        )}

        <div className="py-16 text-center">
          <span
            className="text-[11px] font-body tracking-wide uppercase"
            style={{ color: "hsl(var(--muted-foreground) / 0.35)" }}
          >
            {filtered.length} photos · {new Set(filtered.map((p) => p.city)).size} cities
          </span>
        </div>
      </div>
    </div>
  );
};

export default Gallery;

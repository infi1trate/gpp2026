import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import type { GalleryPhoto } from "@/lib/galleryData";
import PhotoSlideshow from "./PhotoSlideshow";

const BATCH = 24;

interface GalleryGridProps {
  photos: GalleryPhoto[];
}

const GalleryGrid = ({ photos }: GalleryGridProps) => {
  const [visible, setVisible] = useState(BATCH);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);
  const sentinel = useRef<HTMLDivElement>(null);

  // Infinite scroll
  useEffect(() => {
    if (!sentinel.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && visible < photos.length) {
          setVisible((v) => Math.min(v + BATCH, photos.length));
        }
      },
      { rootMargin: "600px" }
    );
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [visible, photos.length]);

  const openSlideshow = useCallback((i: number) => {
    setSlideshowIndex(i);
    setSlideshowOpen(true);
  }, []);

  const displayed = photos.slice(0, visible);

  // Masonry column assignment
  const cols = 4;
  const columns: { photo: GalleryPhoto; idx: number }[][] = Array.from({ length: cols }, () => []);
  displayed.forEach((photo, idx) => {
    columns[idx % cols].push({ photo, idx });
  });

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
        {columns.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col gap-1 sm:gap-1.5">
            {col.map(({ photo, idx }) => (
              <GalleryImage
                key={photo.src}
                photo={photo}
                onClick={() => openSlideshow(idx)}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Load-more sentinel */}
      {visible < photos.length && (
        <div ref={sentinel} className="h-20 flex items-center justify-center">
          <span className="text-xs text-muted-foreground/50 font-body">loading more…</span>
        </div>
      )}

      <PhotoSlideshow
        photos={photos.map((p) => p.src)}
        initialIndex={slideshowIndex}
        cityName={photos[slideshowIndex]?.city
          ? `${photos[slideshowIndex].city} ${photos[slideshowIndex].flag}`
          : ""}
        open={slideshowOpen}
        onClose={() => setSlideshowOpen(false)}
      />
    </>
  );
};

/* Individual lazy-loaded image tile */
const GalleryImage = ({
  photo,
  onClick,
}: {
  photo: GalleryPhoto;
  onClick: () => void;
}) => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  return (
    <motion.button
      onClick={onClick}
      className="relative w-full overflow-hidden rounded-sm group cursor-pointer focus:outline-none"
      whileHover={{ scale: 1.015 }}
      transition={{ duration: 0.2 }}
    >
      {!loaded && (
        <div className="w-full aspect-[4/3] bg-muted animate-pulse rounded-sm" />
      )}
      <img
        ref={imgRef}
        src={photo.src}
        alt={`${photo.city}, ${photo.country}`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`w-full block transition-all duration-300 ${
          loaded ? "opacity-100" : "opacity-0 absolute inset-0"
        } group-hover:brightness-110`}
      />
      {/* Hover overlay */}
      <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors duration-200 flex items-end p-2">
        <span className="text-[11px] font-body font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 drop-shadow-md"
          style={{ color: "white" }}>
          {photo.city} {photo.flag}
        </span>
      </div>
    </motion.button>
  );
};

export default GalleryGrid;

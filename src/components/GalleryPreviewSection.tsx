import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { getGalleryPreview, type GalleryPhoto } from "@/lib/galleryData";
import PhotoSlideshow from "./PhotoSlideshow";
import { getGalleryFeed } from "@/lib/galleryData";

const GalleryPreviewSection = () => {
  const preview = useMemo(() => getGalleryPreview(16), []);
  const allPhotos = useMemo(() => getGalleryFeed(), []);
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);

  if (preview.length === 0) return null;

  // 4-column masonry for preview
  const columns: { photo: GalleryPhoto; globalIdx: number }[][] = Array.from({ length: 4 }, () => []);
  preview.forEach((photo, idx) => {
    columns[idx % 4].push({ photo, globalIdx: idx });
  });

  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-1">
              Pizza, everywhere
            </h2>
            <p className="text-sm text-muted-foreground font-body">
              Moments from around the world
            </p>
          </div>
          <Link
            to="/gallery"
            className="hidden sm:flex items-center gap-1.5 text-sm font-body font-medium text-primary hover:text-primary/80 transition-colors"
          >
            Explore all moments
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Masonry preview grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
          {columns.map((col, colIdx) => (
            <div key={colIdx} className={`flex flex-col gap-1 sm:gap-1.5 ${colIdx >= 3 ? "hidden lg:flex" : colIdx >= 2 ? "hidden md:flex" : ""}`}>
              {col.map(({ photo, globalIdx }) => (
                <motion.button
                  key={photo.src}
                  onClick={() => {
                    setSlideshowIndex(globalIdx);
                    setSlideshowOpen(true);
                  }}
                  className="relative w-full overflow-hidden rounded-sm group cursor-pointer focus:outline-none"
                  whileHover={{ scale: 1.015 }}
                  transition={{ duration: 0.2 }}
                >
                  <img
                    src={photo.src}
                    alt={`${photo.city}, ${photo.country}`}
                    loading="lazy"
                    className="w-full block transition-all duration-300 group-hover:brightness-110"
                  />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors duration-200 flex items-end p-2">
                    <span
                      className="text-[11px] font-body font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 drop-shadow-md"
                      style={{ color: "white" }}
                    >
                      {photo.city} {photo.flag}
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          ))}
        </div>

        {/* Mobile CTA */}
        <div className="mt-6 text-center sm:hidden">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-body font-medium text-primary hover:text-primary/80 transition-colors"
          >
            Explore all moments
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <PhotoSlideshow
        photos={preview.map((p) => p.src)}
        cityNames={preview.map((p) => `${p.city} ${p.flag}`)}
        initialIndex={slideshowIndex}
        cityName={preview[slideshowIndex]
          ? `${preview[slideshowIndex].city} ${preview[slideshowIndex].flag}`
          : ""}
        open={slideshowOpen}
        onClose={() => setSlideshowOpen(false)}
      />
    </section>
  );
};

export default GalleryPreviewSection;

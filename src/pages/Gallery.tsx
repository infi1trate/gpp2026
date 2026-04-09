import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getGalleryFeed, getRegionChapters, type GalleryPhoto } from "@/lib/galleryData";
import GalleryGrid from "@/components/GalleryGrid";
import PhotoSlideshow from "@/components/PhotoSlideshow";
import MiniGlobeNav from "@/components/gallery/MiniGlobeNav";

const Gallery = () => {
  const chapters = useMemo(() => getRegionChapters(), []);
  const allPhotos = useMemo(() => getGalleryFeed(), []);

  // Global featured photo — the very first in the feed
  const heroPhoto = allPhotos[0];

  // Slideshow state — flat list for navigation
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);

  // Region refs for scroll-to and active tracking
  const regionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [activeRegion, setActiveRegion] = useState<string | null>(null);

  const openSlideshow = useCallback((photo: GalleryPhoto) => {
    const idx = allPhotos.findIndex((p) => p.src === photo.src);
    setSlideshowIndex(idx >= 0 ? idx : 0);
    setSlideshowOpen(true);
  }, [allPhotos]);

  const scrollToRegion = useCallback((regionId: string) => {
    const el = regionRefs.current[regionId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  // Intersection observer for active region tracking
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const entries = Object.entries(regionRefs.current);

    for (const [region, el] of entries) {
      if (!el) continue;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveRegion(region);
        },
        { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, [chapters]);

  const globeRegions = useMemo(
    () =>
      chapters
        .filter((c) => c.photos.length > 1)
        .map((c) => ({
          id: c.region,
          label: c.region,
          photoCount: c.photos.length,
        })),
    [chapters]
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header */}
      <div
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{
          background: "hsla(var(--background) / 0.88)",
          borderColor: "hsl(var(--border) / 0.15)",
        }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center">
          <Link
            to="/"
            className="flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-body font-medium">Back</span>
          </Link>
        </div>
      </div>

      {/* Editorial header with mini globe */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 sm:pt-20 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <motion.h1
              className="font-hub-display text-4xl sm:text-5xl lg:text-[3.6rem] leading-[0.88] tracking-[-0.02em]"
              style={{ color: "hsl(var(--foreground))" }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              The Global
              <br />
              Pizza Archive
            </motion.h1>
            <motion.p
              className="text-sm sm:text-[15px] font-body mt-3 max-w-md leading-relaxed"
              style={{ color: "hsl(var(--muted-foreground))" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              Moments from pizza parties around the world.
            </motion.p>
          </div>

          {/* Mini globe — desktop only */}
          <motion.div
            className="hidden sm:block flex-shrink-0 mt-1"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <MiniGlobeNav
              regions={globeRegions}
              activeRegion={activeRegion}
              onRegionClick={scrollToRegion}
            />
          </motion.div>
        </div>
      </div>

      {/* Featured moment */}
      {heroPhoto && (
        <motion.div
          className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mt-6 sm:mt-8"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <button
            onClick={() => openSlideshow(heroPhoto)}
            className="relative w-full overflow-hidden rounded-lg group cursor-pointer focus:outline-none"
          >
            <div className="aspect-[21/9] sm:aspect-[2.4/1]">
              <img
                src={heroPhoto.src}
                alt={`${heroPhoto.city}, ${heroPhoto.country}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              {/* Bottom gradient */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "linear-gradient(to top, hsla(220, 20%, 8%, 0.55) 0%, hsla(220, 20%, 8%, 0.1) 35%, transparent 60%)",
                }}
              />
              {/* Caption */}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8">
                <span
                  className="font-hub text-xs sm:text-[11px] uppercase tracking-[0.25em] font-medium"
                  style={{ color: "hsla(0, 0%, 100%, 0.5)" }}
                >
                  Featured moment
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className="font-body text-sm sm:text-base font-medium"
                    style={{ color: "hsla(0, 0%, 100%, 0.92)" }}
                  >
                    {heroPhoto.city}, {heroPhoto.country}
                  </span>
                  <span style={{ color: "hsla(0, 0%, 100%, 0.5)" }}>
                    {heroPhoto.flag}
                  </span>
                </div>
              </div>
            </div>
          </button>
        </motion.div>
      )}

      {/* Region chapters */}
      <div className="mt-16 sm:mt-24">
        {chapters.map((chapter, chapterIdx) => (
          <RegionChapter
            key={chapter.region}
            chapter={chapter}
            index={chapterIdx}
            onPhotoClick={openSlideshow}
            sectionRef={(el) => { regionRefs.current[chapter.region] = el; }}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20 text-center">
        <span
          className="text-[11px] font-body tracking-[0.15em] uppercase"
          style={{ color: "hsl(var(--muted-foreground) / 0.3)" }}
        >
          {allPhotos.length} photos · {new Set(allPhotos.map((p) => p.city)).size} cities · {chapters.length} regions
        </span>
      </div>

      {/* Slideshow */}
      <PhotoSlideshow
        photos={allPhotos.map((p) => p.src)}
        initialIndex={slideshowIndex}
        cityName={
          allPhotos[slideshowIndex]
            ? `${allPhotos[slideshowIndex].city} ${allPhotos[slideshowIndex].flag}`
            : ""
        }
        open={slideshowOpen}
        onClose={() => setSlideshowOpen(false)}
      />
    </div>
  );
};

/* ── Region Chapter ── */
interface RegionChapterProps {
  chapter: ReturnType<typeof getRegionChapters>[number];
  index: number;
  onPhotoClick: (photo: GalleryPhoto) => void;
  sectionRef?: (el: HTMLDivElement | null) => void;
}

const RegionChapter = ({ chapter, index, onPhotoClick, sectionRef }: RegionChapterProps) => {
  // Skip the featured photo (already shown at top), show rest
  const chapterPhotos = chapter.photos.slice(1);

  if (chapterPhotos.length === 0) return null;

  return (
    <section ref={sectionRef} className="mb-16 sm:mb-24 scroll-mt-16">
      {/* Region header */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mb-6 sm:mb-8">
        {/* Thin accent rule */}
        <div
          className="w-8 h-[2px] mb-4 sm:mb-5 rounded-full"
          style={{ background: "hsl(var(--primary) / 0.3)" }}
        />
        <div className="flex items-baseline gap-3">
          <h2
            className="font-hub-display text-2xl sm:text-3xl lg:text-[2rem] tracking-[-0.01em]"
            style={{ color: "hsl(var(--foreground))" }}
          >
            {chapter.region}
          </h2>
          <span
            className="text-[11px] font-body tabular-nums"
            style={{ color: "hsl(var(--muted-foreground) / 0.4)" }}
          >
            {chapter.cityCount} {chapter.cityCount === 1 ? "city" : "cities"}
          </span>
        </div>
        <p
          className="text-sm font-body mt-1.5 max-w-lg leading-relaxed"
          style={{ color: "hsl(var(--muted-foreground) / 0.65)" }}
        >
          {chapter.subtitle}
        </p>
      </div>

      {/* Photo grid */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">
        <GalleryGrid
          photos={chapterPhotos}
          onPhotoClick={onPhotoClick}
          patternOffset={index * 3}
        />
      </div>
    </section>
  );
};

export default Gallery;

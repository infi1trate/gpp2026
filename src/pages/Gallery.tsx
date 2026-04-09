import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getGalleryFeed, getRegionChapters, type GalleryPhoto } from "@/lib/galleryData";
import PhotoSlideshow from "@/components/PhotoSlideshow";
import MiniGlobeNav from "@/components/gallery/MiniGlobeNav";
import GalleryHeroSlideshow from "@/components/gallery/GalleryHeroSlideshow";
import RegionNav from "@/components/gallery/RegionNav";
import CompactRegionBlock from "@/components/gallery/CompactRegionBlock";

const Gallery = () => {
  const chapters = useMemo(() => getRegionChapters(), []);
  const allPhotos = useMemo(() => getGalleryFeed(), []);

  // Slideshow state
  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideshowIndex, setSlideshowIndex] = useState(0);

  // Navigation state
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const [activeCountry, setActiveCountry] = useState<string | null>(null);
  const regionRefs = useRef<Record<string, HTMLElement | null>>({});

  const openSlideshow = useCallback(
    (photo: GalleryPhoto) => {
      const idx = allPhotos.findIndex((p) => p.src === photo.src);
      setSlideshowIndex(idx >= 0 ? idx : 0);
      setSlideshowOpen(true);
    },
    [allPhotos]
  );

  const scrollToRegion = useCallback((regionId: string) => {
    setActiveRegion(regionId);
    setActiveCountry(null);
    const el = regionRefs.current[regionId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleCountryClick = useCallback((country: string) => {
    setActiveCountry(country || null);
  }, []);

  // Intersection observer for active region tracking
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    for (const [region, el] of Object.entries(regionRefs.current)) {
      if (!el) continue;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveRegion(region);
        },
        { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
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
      {/* Sticky header with nav */}
      <div
        className="sticky top-0 z-50 backdrop-blur-md border-b"
        style={{
          background: "hsla(var(--background) / 0.88)",
          borderColor: "hsl(var(--border) / 0.15)",
        }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-14 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-foreground/50 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-body font-medium">Back</span>
          </Link>

          {/* Mini globe — desktop */}
          <div className="hidden sm:block">
            <MiniGlobeNav
              regions={globeRegions}
              activeRegion={activeRegion}
              onRegionClick={scrollToRegion}
            />
          </div>
        </div>
      </div>

      {/* Hero section */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-16">
        {/* Title */}
        <motion.div
          className="mb-6 sm:mb-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1
            className="font-hub-display text-3xl sm:text-4xl lg:text-[3rem] leading-[0.92] tracking-[-0.02em]"
            style={{ color: "hsl(var(--foreground))" }}
          >
            The Global
            <br />
            Pizza Archive
          </h1>
          <p
            className="text-sm font-body mt-2 max-w-md leading-relaxed"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            Moments from pizza parties around the world.
          </p>
        </motion.div>

        {/* Rotating hero collage */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <GalleryHeroSlideshow photos={allPhotos} onPhotoClick={openSlideshow} />
        </motion.div>

        {/* Region + country navigation */}
        <motion.div
          className="mt-6 sm:mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <RegionNav
            regions={globeRegions}
            activeRegion={activeRegion}
            onRegionClick={scrollToRegion}
            photos={allPhotos}
            onCountryClick={handleCountryClick}
            activeCountry={activeCountry}
          />
        </motion.div>
      </div>

      {/* Region blocks */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mt-10 sm:mt-14 space-y-12 sm:space-y-16">
        {chapters.map((chapter) => (
          <CompactRegionBlock
            key={chapter.region}
            region={chapter.region}
            subtitle={chapter.subtitle}
            photos={chapter.photos}
            cityCount={chapter.cityCount}
            onPhotoClick={openSlideshow}
            sectionRef={(el) => {
              regionRefs.current[chapter.region] = el;
            }}
            countryFilter={activeRegion === chapter.region ? activeCountry : null}
          />
        ))}
      </div>

      {/* Footer stats */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-18 text-center">
        <span
          className="text-[11px] font-body tracking-[0.15em] uppercase"
          style={{ color: "hsl(var(--muted-foreground) / 0.3)" }}
        >
          {allPhotos.length} photos · {new Set(allPhotos.map((p) => p.city)).size} cities ·{" "}
          {chapters.length} regions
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

export default Gallery;

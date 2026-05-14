import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { getGalleryFeed, getRegionChapters, type GalleryPhoto } from "@/lib/galleryData";
import PhotoSlideshow from "@/components/PhotoSlideshow";
import GalleryHeroSlideshow from "@/components/gallery/GalleryHeroSlideshow";
import RegionNav from "@/components/gallery/RegionNav";
import CompactRegionBlock from "@/components/gallery/CompactRegionBlock";
import { track } from "@/lib/analytics";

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
  // Track manual clicks to avoid the observer immediately overwriting the active region
  const lockUntilRef = useRef<number>(0);

  const openSlideshow = useCallback(
    (photo: GalleryPhoto) => {
      const idx = allPhotos.findIndex((p) => p.src === photo.src);
      track("gallery_photo_open", { city: photo.city, country: photo.country, index: idx });
      setSlideshowIndex(idx >= 0 ? idx : 0);
      setSlideshowOpen(true);
    },
    [allPhotos]
  );

  const scrollToRegion = useCallback((regionId: string) => {
    setActiveRegion(regionId);
    setActiveCountry(null);
    lockUntilRef.current = Date.now() + 900;
    const el = regionRefs.current[regionId];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleCountryClick = useCallback((country: string) => {
    setActiveCountry(country || null);
  }, []);

  // Active region tracking via intersection observer (skips during manual scroll lock)
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const visibleSet = new Set<string>();

    for (const [region, el] of Object.entries(regionRefs.current)) {
      if (!el) continue;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) visibleSet.add(region);
          else visibleSet.delete(region);

          if (Date.now() < lockUntilRef.current) return;

          // Pick the topmost visible region in chapter order
          const ordered = chapters.map((c) => c.region).filter((r) => visibleSet.has(r));
          if (ordered.length > 0) {
            setActiveRegion((prev) => (prev === ordered[0] ? prev : ordered[0]));
          }
        },
        { rootMargin: "-25% 0px -65% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, [chapters]);

  const navRegions = useMemo(
    () =>
      chapters
        .filter((c) => c.photos.length > 0)
        .map((c) => ({
          id: c.region,
          label: c.region,
          photoCount: c.photos.length,
        })),
    [chapters]
  );

  return (
    <div className="min-h-screen bg-background relative">
      <Helmet>
        <title>Global Pizza Archive — photos from 460+ cities | Global Pizza Party</title>
        <meta name="description" content="Browse the Global Pizza Archive: photos from past Global Pizza Party events across 460+ cities and every continent, organized by region." />
        <link rel="canonical" href="https://globalpizza.party/gallery" />
        <meta property="og:title" content="Global Pizza Archive — photos from 460+ cities" />
        <meta property="og:description" content="A curated photo archive from past Global Pizza Party events across 460+ cities worldwide." />
        <meta property="og:url" content="https://globalpizza.party/gallery" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "name": "Global Pizza Archive",
          "description": "Photo archive from past Global Pizza Party events across 460+ cities.",
          "url": "https://globalpizza.party/gallery",
          "isPartOf": { "@type": "WebSite", "name": "Global Pizza Party", "url": "https://globalpizza.party/" }
        })}</script>
      </Helmet>
      {/* Atmospheric background wash */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            "radial-gradient(80% 50% at 50% 0%, hsl(var(--primary) / 0.05) 0%, transparent 60%), radial-gradient(60% 40% at 80% 100%, hsl(var(--primary) / 0.03) 0%, transparent 70%)",
        }}
      />

      {/* Sticky top bar — back link only (clean) */}
      <div
        className="sticky top-0 z-50 backdrop-blur-xl border-b"
        style={{
          background: "hsla(var(--background) / 0.85)",
          borderColor: "hsl(var(--border) / 0.18)",
        }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-12 sm:h-14 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-foreground/60 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-body font-medium">Back</span>
          </Link>
          <span
            className="hidden sm:block font-body tracking-[0.22em] uppercase"
            style={{
              fontSize: "10px",
              color: "hsl(var(--muted-foreground) / 0.55)",
            }}
          >
            The Global Pizza Archive
          </span>
          <span
            className="hidden sm:block font-body tabular-nums"
            style={{
              fontSize: "11px",
              color: "hsl(var(--muted-foreground) / 0.5)",
            }}
          >
            {allPhotos.length} moments
          </span>
        </div>
      </div>

      {/* Hero section */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-16 lg:pt-20">
        {/* Title */}
        <motion.div
          className="mb-7 sm:mb-10 max-w-3xl"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span
            className="font-body tracking-[0.25em] uppercase block mb-3 sm:mb-4"
            style={{
              fontSize: "10px",
              color: "hsl(var(--primary) / 0.85)",
            }}
          >
            Volume One · 2010 — 2026
          </span>
          <h1
            className="font-hub-display text-[2.2rem] sm:text-5xl lg:text-[4rem] leading-[0.92] tracking-[-0.025em]"
            style={{ color: "hsl(var(--foreground))" }}
          >
            The Global
            <br />
            Pizza Archive
          </h1>
          <p
            className="text-sm sm:text-base font-body mt-4 sm:mt-5 max-w-xl leading-relaxed"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            A curated record of moments from pizza parties around the world —
            captured city by city, region by region, year after year.
          </p>
        </motion.div>

        {/* Rotating hero collage */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        >
          <GalleryHeroSlideshow photos={allPhotos} onPhotoClick={openSlideshow} />
        </motion.div>
      </div>

      {/* STICKY filter bar — sits below the topbar after the hero scrolls past */}
      <div
        className="sticky z-40 mt-8 sm:mt-10 backdrop-blur-xl border-b"
        style={{
          top: "var(--gallery-topbar, 48px)",
          background: "hsla(var(--background) / 0.9)",
          borderColor: "hsl(var(--border) / 0.18)",
        }}
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 sm:py-3">
          <RegionNav
            regions={navRegions}
            activeRegion={activeRegion}
            onRegionClick={scrollToRegion}
            photos={allPhotos}
            onCountryClick={handleCountryClick}
            activeCountry={activeCountry}
          />
        </div>
      </div>

      {/* Region blocks */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mt-12 sm:mt-20 space-y-16 sm:space-y-24 lg:space-y-28">
        {chapters.map((chapter, i) => (
          <div key={chapter.region}>
            <CompactRegionBlock
              region={chapter.region}
              subtitle={chapter.subtitle}
              photos={chapter.photos}
              cityCount={chapter.cityCount}
              onPhotoClick={openSlideshow}
              sectionRef={(el) => {
                regionRefs.current[chapter.region] = el;
              }}
              countryFilter={activeRegion === chapter.region ? activeCountry : null}
              index={i}
            />
            {/* Divider between regions */}
            {i < chapters.length - 1 && (
              <div className="mt-16 sm:mt-24 lg:mt-28 flex items-center justify-center">
                <div
                  className="h-px w-16 sm:w-24"
                  style={{ background: "hsl(var(--border) / 0.5)" }}
                />
                <div
                  className="mx-3 w-1 h-1 rounded-full"
                  style={{ background: "hsl(var(--primary) / 0.4)" }}
                />
                <div
                  className="h-px w-16 sm:w-24"
                  style={{ background: "hsl(var(--border) / 0.5)" }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer stats */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24 text-center">
        <span
          className="text-[10px] font-body tracking-[0.25em] uppercase block"
          style={{ color: "hsl(var(--muted-foreground) / 0.45)" }}
        >
          End of archive
        </span>
        <span
          className="text-xs font-body tabular-nums mt-2 block"
          style={{ color: "hsl(var(--muted-foreground) / 0.65)" }}
        >
          {allPhotos.length} photos · {new Set(allPhotos.map((p) => p.city)).size} cities ·{" "}
          {chapters.length} regions
        </span>
      </div>

      {/* Slideshow */}
      <PhotoSlideshow
        photos={allPhotos.map((p) => p.src)}
        cityNames={allPhotos.map((p) => `${p.city} ${p.flag}`)}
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

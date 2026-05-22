import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Radio, Globe2, Clock } from "lucide-react";
import { PixelButton } from "@/components/ui/pixel-button";

/**
 * Live broadcast module for the 24-hour Global Pizza Party stream.
 * Lives between StatsSection and StorySection — designed as a cinematic
 * broadcast window, not a generic YouTube embed.
 */
const VIDEO_ID = "H5JlCnxBVqQ";
const EMBED_URL = `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1`;
const POSTER_URL = `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`;

const LiveBroadcastSection = () => {
  const [playing, setPlaying] = useState(false);

  return (
    <section
      id="live-broadcast"
      aria-labelledby="live-broadcast-heading"
      className="relative py-14 sm:py-20 md:py-24 px-5 sm:px-8 md:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Editorial header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 100, damping: 18 }}
          className="text-center mb-7 sm:mb-10"
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_3px_0_0_hsl(5_85%_30%)]">
              <span className="relative inline-flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-white/90 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              Live
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-foreground/60">
              Live Broadcast
            </span>
          </div>

          <h2
            id="live-broadcast-heading"
            className="font-display font-bold text-foreground text-[clamp(2rem,5vw,3.5rem)] leading-[1.05] tracking-tight"
          >
            Live from the Global Pizza Party
          </h2>
          <p className="mt-4 text-foreground/70 text-base sm:text-lg max-w-2xl mx-auto">
            24 hours of pizza parties around the world. Drop in anytime as the
            planet celebrates Bitcoin Pizza Day.
          </p>
        </motion.div>

        {/* Broadcast window */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 90, damping: 18, delay: 0.05 }}
          className="relative"
        >
          {/* Outer broadcast frame — cloud-white with soft pixel shadow */}
          <div className="relative rounded-[28px] sm:rounded-[36px] bg-white p-3 sm:p-5 shadow-[0_24px_60px_-20px_hsla(220,40%,20%,0.35),0_8px_0_0_hsla(220,30%,75%,0.6)] ring-1 ring-white/60">
            {/* Top broadcast strip */}
            <div className="flex items-center justify-between gap-3 px-2 sm:px-3 pt-1 pb-3 sm:pb-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-2 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_2px_0_0_hsl(5_85%_30%)]">
                  <span className="relative inline-flex h-1.5 w-1.5">
                    <span className="absolute inset-0 rounded-full bg-white/90 animate-ping" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                  Live
                </span>
                <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-[0.16em] text-foreground/60">
                  GPP · 24H Worldwide
                </span>
              </div>
              <div className="flex items-center gap-3 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/55">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Streaming May 22
                </span>
                <span className="hidden md:inline-flex items-center gap-1.5">
                  <Globe2 className="h-3.5 w-3.5" /> Around the world
                </span>
              </div>
            </div>

            {/* 16:9 video window */}
            <div className="relative w-full aspect-video overflow-hidden rounded-[18px] sm:rounded-[24px] bg-[hsl(220_35%_10%)] ring-1 ring-black/10">
              {playing ? (
                <iframe
                  src={EMBED_URL}
                  title="Global Pizza Party 24 Hour Live Stream"
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  className="group absolute inset-0 h-full w-full overflow-hidden"
                  aria-label="Play the Global Pizza Party live stream"
                >
                  <img
                    src={POSTER_URL}
                    alt="Global Pizza Party live stream preview"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = `https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`;
                    }}
                  />
                  {/* Cinematic gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30" />

                  {/* LIVE pill top-left */}
                  <div className="absolute top-4 left-4 sm:top-5 sm:left-5 inline-flex items-center gap-1.5 rounded-md bg-primary text-primary-foreground px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_3px_0_0_hsl(5_85%_30%)]">
                    <span className="relative inline-flex h-2 w-2">
                      <span className="absolute inset-0 rounded-full bg-white/90 animate-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                    </span>
                    Live Now
                  </div>

                  {/* Center play */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="relative inline-flex items-center justify-center h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-white text-primary shadow-[0_6px_0_0_hsl(220_14%_70%),0_18px_40px_-8px_hsla(0,0%,0%,0.45)] transition-transform duration-200 group-hover:-translate-y-[2px] group-active:translate-y-[2px]">
                      <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-current ml-1" />
                    </span>
                  </div>

                  {/* Bottom caption */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 text-left">
                    <p className="font-display font-bold text-white text-lg sm:text-2xl leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                      24 hours around the world
                    </p>
                    <p className="mt-1 text-white/85 text-xs sm:text-sm max-w-xl">
                      Watch parties, hosts, pizza drops, and global moments as they happen.
                    </p>
                  </div>
                </button>
              )}
            </div>

            {/* Bottom row — meta + CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-2 sm:px-3 pt-4 sm:pt-5">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-foreground/60">
                <Radio className="h-4 w-4 text-primary" />
                Official PizzaDAO broadcast · No signup required
              </div>
              {!playing && (
                <PixelButton
                  size="md"
                  variant="primary"
                  onClick={() => setPlaying(true)}
                >
                  <Play className="fill-current" /> Watch Live
                </PixelButton>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LiveBroadcastSection;

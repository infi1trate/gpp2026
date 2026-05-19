import { useParams, Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ExternalLink, PartyPopper, BookOpen } from "lucide-react";
import { PixelButton } from "@/components/ui/pixel-button";
import { getPartnerBySlug } from "@/data/partnerPages";
import { usePartnerEvents } from "@/lib/partnerEvents";
import { useRef, useMemo, useEffect, type ReactNode } from "react";
import { trackButtonClick, trackSponsorClick } from "@/lib/analytics";
import NotFound from "./NotFound";

/* ── Inline markdown: **bold** and *italic* ── */
function renderInlineMarkdown(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(text.slice(last, match.index));
    }
    if (match[1]) {
      parts.push(
        <strong key={match.index} className="font-semibold" style={{ color: "hsl(var(--foreground))" }}>
          {match[1]}
        </strong>
      );
    } else if (match[2]) {
      parts.push(
        <em key={match.index} className="not-italic text-xs sm:text-sm tracking-wide uppercase font-hub" style={{ color: "hsl(var(--muted-foreground) / 0.7)" }}>
          {match[2]}
        </em>
      );
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    parts.push(text.slice(last));
  }
  return parts;
}

function renderParagraphs(content: string) {
  return content.split("\n\n").map((p, i) => (
    <p key={i}>{renderInlineMarkdown(p)}</p>
  ));
}

/* ── Animations ── */
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
};

/* ── Per-partner visual config ── */
interface PartnerVisuals {
  glowIntensity: number;       // 0-1 multiplier for halo/glow strength
  pulseSpeed: number;          // seconds for halo breathing cycle
  particleCount: number;       // number of floating particles
  particleStyle: "round" | "spark" | "geometric" | "glow" | "pixel";
  gradientSpread: number;      // 0-1 how wide the hero gradient spreads
  motifPattern?: string;       // SVG data URI for micro-detail overlay
  motifOpacity: number;        // opacity for the motif layer
  logoShadowIntensity: number; // 0-1 for logo drop shadow
}

const PARTNER_VISUALS: Record<string, PartnerVisuals> = {
  brave: {
    glowIntensity: 0.9,
    pulseSpeed: 4,
    particleCount: 16,
    particleStyle: "spark",
    gradientSpread: 0.85,
    motifOpacity: 0.025,
    logoShadowIntensity: 0.7,
  },
  base: {
    glowIntensity: 0.6,
    pulseSpeed: 6,
    particleCount: 12,
    particleStyle: "round",
    gradientSpread: 0.7,
    motifPattern: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='20' cy='20' r='1' fill='%23336' opacity='0.15'/%3E%3C/svg%3E")`,
    motifOpacity: 0.03,
    logoShadowIntensity: 0.5,
  },
  optimism: {
    glowIntensity: 0.85,
    pulseSpeed: 3.5,
    particleCount: 18,
    particleStyle: "glow",
    gradientSpread: 0.9,
    motifOpacity: 0.02,
    logoShadowIntensity: 0.65,
  },
  polygon: {
    glowIntensity: 0.75,
    pulseSpeed: 5,
    particleCount: 15,
    particleStyle: "geometric",
    gradientSpread: 0.8,
    motifPattern: `url("data:image/svg+xml,%3Csvg width='60' height='52' viewBox='0 0 60 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolygon points='30,2 58,50 2,50' fill='none' stroke='%23639' stroke-width='0.5' opacity='0.12'/%3E%3C/svg%3E")`,
    motifOpacity: 0.025,
    logoShadowIntensity: 0.6,
  },
  ethereum: {
    glowIntensity: 0.4,
    pulseSpeed: 7,
    particleCount: 6,
    particleStyle: "round",
    gradientSpread: 0.5,
    motifPattern: `url("data:image/svg+xml,%3Csvg width='30' height='52' viewBox='0 0 30 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M15 0 L30 26 L15 52 L0 26Z' fill='none' stroke='%23669' stroke-width='0.3' opacity='0.08'/%3E%3C/svg%3E")`,
    motifOpacity: 0.02,
    logoShadowIntensity: 0.35,
  },
  aavegotchi: {
    glowIntensity: 0.7,
    pulseSpeed: 3,
    particleCount: 20,
    particleStyle: "pixel",
    gradientSpread: 0.85,
    motifPattern: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='6' y='6' width='4' height='4' fill='%23966' opacity='0.1'/%3E%3C/svg%3E")`,
    motifOpacity: 0.03,
    logoShadowIntensity: 0.55,
  },
  chainlink: {
    glowIntensity: 0.7,
    pulseSpeed: 5,
    particleCount: 14,
    particleStyle: "spark",
    gradientSpread: 0.75,
    motifPattern: `url("data:image/svg+xml,%3Csvg width='24' height='24' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M12 2L22 12L12 22L2 12Z' fill='none' stroke='%23369' stroke-width='0.4' opacity='0.1'/%3E%3C/svg%3E")`,
    motifOpacity: 0.025,
    logoShadowIntensity: 0.6,
  },
  "stand-with-crypto": {
    glowIntensity: 0.65,
    pulseSpeed: 5.5,
    particleCount: 12,
    particleStyle: "round",
    gradientSpread: 0.7,
    motifOpacity: 0.02,
    logoShadowIntensity: 0.5,
  },
  coinbase: {
    glowIntensity: 0.6,
    pulseSpeed: 6,
    particleCount: 10,
    particleStyle: "round",
    gradientSpread: 0.65,
    motifPattern: `url("data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='16' cy='16' r='6' fill='none' stroke='%23369' stroke-width='0.4' opacity='0.08'/%3E%3C/svg%3E")`,
    motifOpacity: 0.025,
    logoShadowIntensity: 0.45,
  },
};

const DEFAULT_VISUALS: PartnerVisuals = {
  glowIntensity: 0.6,
  pulseSpeed: 5,
  particleCount: 12,
  particleStyle: "round",
  gradientSpread: 0.7,
  motifOpacity: 0.02,
  logoShadowIntensity: 0.5,
};

/* ── Floating Particles ── */
const FloatingParticles = ({
  brandColor,
  count,
  style,
}: {
  brandColor: string;
  count: number;
  style: PartnerVisuals["particleStyle"];
}) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: style === "pixel" ? (2 + Math.floor(Math.random() * 2) * 2) : (2 + Math.random() * 3),
        delay: Math.random() * 8,
        duration: 12 + Math.random() * 10,
        opacity: 0.06 + Math.random() * 0.1,
        rotation: Math.random() * 360,
      })),
    [count, style]
  );

  const getParticleStyle = (p: typeof particles[0]) => {
    const base = {
      left: `${p.x}%`,
      top: `${p.y}%`,
      width: p.size,
      height: p.size,
    };

    switch (style) {
      case "spark":
        return {
          ...base,
          width: p.size * 0.5,
          height: p.size * 2,
          borderRadius: "50%",
          background: `hsla(${brandColor}, ${p.opacity * 1.2})`,
          filter: "blur(0.5px)",
          transform: `rotate(${p.rotation}deg)`,
        };
      case "geometric":
        return {
          ...base,
          borderRadius: "2px",
          background: "transparent",
          border: `0.5px solid hsla(${brandColor}, ${p.opacity * 0.8})`,
          transform: `rotate(${p.rotation}deg)`,
        };
      case "glow":
        return {
          ...base,
          width: p.size * 1.5,
          height: p.size * 1.5,
          borderRadius: "50%",
          background: `radial-gradient(circle, hsla(${brandColor}, ${p.opacity * 1.5}) 0%, transparent 70%)`,
          filter: "blur(1px)",
        };
      case "pixel":
        return {
          ...base,
          borderRadius: "1px",
          background: `hsla(${brandColor}, ${p.opacity})`,
        };
      default: // round
        return {
          ...base,
          borderRadius: "50%",
          background: `hsla(${brandColor}, ${p.opacity})`,
        };
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={getParticleStyle(p)}
          animate={{
            y: [-10, 10, -10],
            x: style === "spark" ? [-2, 8, -2] : [-5, 5, -5],
            opacity: [p.opacity, p.opacity * 1.6, p.opacity],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

/* ── Global Impact Layer ── */
const IMPACT_STATS = [
  "420+ cities activated",
  "1M+ pizzas shared",
  "Global participation",
  "100+ countries",
  "Thousands of hosts",
  "One shared table",
];

const GlobalImpactLayer = () => {
  const items = useMemo(
    () =>
      IMPACT_STATS.map((text, i) => ({
        text,
        x: 8 + Math.random() * 80,
        y: 15 + Math.random() * 65,
        delay: i * 6 + Math.random() * 4,
        duration: 8 + Math.random() * 4,
      })),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-[2]">
      {items.map((item, i) => (
        <motion.span
          key={i}
          className="absolute font-hub-display text-[11px] sm:text-xs tracking-widest uppercase whitespace-nowrap select-none"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            color: "hsl(var(--foreground) / 0.045)",
          }}
          animate={{
            opacity: [0, 0.06, 0.06, 0],
            y: [-4, 0, 0, 4],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            repeatDelay: 14 + i * 3,
            ease: "easeInOut",
          }}
        >
          {item.text}
        </motion.span>
      ))}
    </div>
  );
};

/* ── Editorial Section ── */
const SectionCard = ({
  title,
  children,
  delay = 0,
  brandColor,
  index = 0,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
  brandColor: string;
  index?: number;
}) => {
  const isEven = index % 2 === 0;

  return (
    <motion.section
      {...fadeUp}
      transition={{ delay, type: "spring", stiffness: 100, damping: 20 }}
      className="relative"
    >
      {/* Top divider — alternates between brand-tinted and neutral */}
      <div className="flex items-center gap-3 mb-6">
        <div
          className="h-[2px] rounded-full"
          style={{
            width: isEven ? "2.5rem" : "3.5rem",
            background: isEven
              ? `hsla(${brandColor}, 0.35)`
              : `hsl(var(--border) / 0.4)`,
          }}
        />
        {/* Small brand dot accent */}
        <div
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: `hsla(${brandColor}, ${isEven ? 0.3 : 0.15})`,
          }}
        />
      </div>

      <h2
        className="font-hub-display text-xl sm:text-2xl mb-4"
        style={{
          color: "hsl(var(--foreground))",
          letterSpacing: "-0.01em",
        }}
      >
        {title}
      </h2>

      {/* Content with subtle brand left-border on alternating sections */}
      <div
        className="font-body text-base sm:text-lg leading-[1.8] space-y-5"
        style={{
          color: "hsl(var(--muted-foreground))",
          ...(isEven
            ? {}
            : {
                borderLeft: `2px solid hsla(${brandColor}, 0.1)`,
                paddingLeft: "1.25rem",
              }),
        }}
      >
        {children}
      </div>
    </motion.section>
  );
};

/* ── Main Page ── */
const PartnerPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const partner = slug ? getPartnerBySlug(slug) : undefined;
  const { events: partnerEvents } = usePartnerEvents(slug);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.6], [1, 0.96]);

  const visuals = slug ? (PARTNER_VISUALS[slug] || DEFAULT_VISUALS) : DEFAULT_VISUALS;

  if (!partner) return <NotFound />;

  const bc = partner.brandColor;
  const gi = visuals.glowIntensity;
  const spread = visuals.gradientSpread;

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "hsl(var(--background))" }}>
      <Helmet>
        <title>{`${partner.name} — Global Pizza Party 2026 partner`}</title>
        <meta name="description" content={`${partner.name} is a partner of the Global Pizza Party 2026. ${partner.heroSubhead}`} />
        <link rel="canonical" href={`https://globalpizza.party/partners/${partner.slug}`} />
        <meta property="og:title" content={`${partner.name} — Global Pizza Party 2026 partner`} />
        <meta property="og:description" content={partner.heroSubhead} />
        <meta property="og:url" content={`https://globalpizza.party/partners/${partner.slug}`} />
        <meta property="og:type" content="article" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": partner.name,
          "url": partner.url,
          "description": partner.heroSubhead,
          "subjectOf": {
            "@type": "Event",
            "name": "Global Pizza Party 2026",
            "url": "https://globalpizza.party/",
            "startDate": "2026-05-22"
          }
        })}</script>
      </Helmet>
      {/* Background gradient — per-partner spread */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `
            radial-gradient(ellipse ${Math.round(spread * 100)}% ${Math.round(spread * 75)}% at 50% 20%, hsla(${bc}, ${0.06 * gi}) 0%, transparent 70%),
            radial-gradient(ellipse 60% 40% at 30% 70%, hsla(36, 40%, 90%, 0.12) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 80% 50%, hsla(${bc}, ${0.03 * gi}) 0%, transparent 50%)
          `,
        }}
      />

      {/* Atmospheric grain */}
      <div
        className="fixed inset-0 pointer-events-none z-[1] opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />

      {/* Per-partner micro-motif */}
      {visuals.motifPattern && (
        <div
          className="fixed inset-0 pointer-events-none z-[1]"
          style={{
            backgroundImage: visuals.motifPattern,
            opacity: visuals.motifOpacity,
          }}
        />
      )}

      <FloatingParticles brandColor={bc} count={visuals.particleCount} style={visuals.particleStyle} />
      <GlobalImpactLayer />
      <div className="relative z-10">
        {/* Back nav */}
        <div className="w-full max-w-3xl mx-auto px-5 pt-6 sm:pt-8">
          <Link
            to="/#partners"
            className="inline-flex items-center gap-1.5 font-hub text-xs hover:text-foreground transition-colors"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to partners
          </Link>
        </div>

        {/* Hero */}
        <motion.section
          ref={heroRef}
          style={{ opacity: heroOpacity, scale: heroScale }}
          className="w-full max-w-3xl mx-auto px-5 pt-12 sm:pt-20 pb-10 sm:pb-16 text-center relative"
        >
          {/* Logo with per-partner halo */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 }}
          >
            <div className="relative">
              {/* Halo glow — intensity + speed per partner */}
              <motion.div
                className="absolute inset-0 rounded-[32px]"
                style={{
                  background: `radial-gradient(circle, hsla(${bc}, ${0.2 * gi}) 0%, transparent 70%)`,
                  filter: `blur(${20 + gi * 8}px)`,
                  transform: "scale(1.8)",
                }}
                animate={{
                  opacity: [0.4 * gi, 0.8 * gi, 0.4 * gi],
                  scale: [1.6, 1.95, 1.6],
                }}
                transition={{ duration: visuals.pulseSpeed, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Logo container with shadow */}
              <motion.div
                className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-[28px] flex items-center justify-center p-5"
                style={{
                  background: "hsla(0, 0%, 100%, 0.75)",
                  border: `1px solid hsla(${bc}, 0.12)`,
                  boxShadow: `
                    0 ${8 + visuals.logoShadowIntensity * 8}px ${24 + visuals.logoShadowIntensity * 16}px hsla(220, 30%, 15%, ${0.04 + visuals.logoShadowIntensity * 0.06}),
                    0 0 0 1px hsla(0, 0%, 100%, 0.5) inset,
                    0 0 ${20 + gi * 20}px hsla(${bc}, ${0.04 * gi})
                  `,
                }}
                animate={{ y: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
                  decoding="async"
                 
                  className="w-full h-full object-contain"
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Label */}
          <motion.span
            {...fadeUp}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="font-hub text-[10px] uppercase tracking-[0.3em] block mb-3"
            style={{ color: `hsla(${bc}, 0.55)` }}
          >
            Partnership
          </motion.span>

          {/* Title */}
          <motion.h1
            {...fadeUp}
            transition={{ delay: 0.2, type: "spring", stiffness: 100, damping: 18 }}
            className="font-hub-display text-3xl sm:text-4xl md:text-5xl leading-tight mb-5"
            style={{
              letterSpacing: "-0.025em",
              background: `linear-gradient(135deg, hsl(var(--foreground)) 45%, hsla(${bc}, 0.65))`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            PizzaDAO × {partner.name}
          </motion.h1>

          {/* Subhead */}
          <motion.p
            {...fadeUp}
            transition={{ delay: 0.25, duration: 0.6 }}
            className="font-hub text-base sm:text-lg max-w-xl mx-auto"
            style={{ color: "hsl(var(--muted-foreground))" }}
          >
            {partner.heroSubhead}
          </motion.p>

          {/* Energy field */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{
              width: `min(${500 + spread * 200}px, 85vw)`,
              height: `min(${350 + spread * 100}px, 55vw)`,
              background: `radial-gradient(ellipse, hsla(${bc}, ${0.035 * gi}) 0%, transparent 60%)`,
              filter: "blur(40px)",
              zIndex: -1,
            }}
          />
        </motion.section>

        {/* CTAs — placed up top, right under the hero */}
        <div className="w-full max-w-2xl mx-auto px-5 pb-10 sm:pb-14">
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.32, type: "spring", stiffness: 100, damping: 20 }}
            className="flex flex-col sm:flex-row gap-3 sm:gap-4"
          >
            <PixelButton asChild variant="primary" size="lg" className="flex-1">
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackSponsorClick(partner.slug, { source: "partner_page_visit", name: partner.name, href: partner.url })}
              >
                Visit {partner.name}
                <ExternalLink />
              </a>
            </PixelButton>
            <PixelButton asChild variant="secondary" size="lg" className="flex-1">
              <Link
                to="/#host"
                onClick={() => trackButtonClick("host_a_party", { location: "partner_page", partner: partner.slug })}
              >
                <PartyPopper />
                Host a Party
              </Link>
            </PixelButton>
            <PixelButton asChild variant="outline" size="lg" className="flex-1">
              <Link
                to="/#about"
                onClick={() => trackButtonClick("learn_more", { location: "partner_page", partner: partner.slug })}
              >
                <BookOpen />
                Learn More
              </Link>
            </PixelButton>
          </motion.div>
        </div>

        {/* Content sections */}
        <div className="w-full max-w-2xl mx-auto px-5 space-y-16 sm:space-y-24 pb-16 sm:pb-24">
          <SectionCard title="Why This Partner" delay={0.05} brandColor={bc} index={0}>
            {renderParagraphs(partner.whyThisPartner)}
          </SectionCard>

          {/* Mid-page brand accent divider */}
          <div className="flex items-center justify-center gap-2 py-2">
            <div className="h-[1px] w-12 rounded-full" style={{ background: `hsla(${bc}, 0.15)` }} />
            <div className="w-2 h-2 rounded-full" style={{ background: `hsla(${bc}, 0.12)` }} />
            <div className="h-[1px] w-12 rounded-full" style={{ background: `hsla(${bc}, 0.15)` }} />
          </div>

          <SectionCard title="Partner Story" delay={0.15} brandColor={bc} index={1}>
            {renderParagraphs(partner.partnerStory)}
          </SectionCard>

          <SectionCard title="Why It Matters to PizzaDAO" delay={0.25} brandColor={bc} index={2}>
            {renderParagraphs(partner.whyItMatters)}
          </SectionCard>

          {partnerEvents.length > 0 && (
            <motion.section
              {...fadeUp}
              transition={{ delay: 0.3, type: "spring", stiffness: 100, damping: 20 }}
              className="relative"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="h-[2px] rounded-full" style={{ width: "2.5rem", background: `hsla(${bc}, 0.35)` }} />
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: `hsla(${bc}, 0.3)` }} />
              </div>
              <h2 className="font-hub-display text-xl sm:text-2xl mb-2" style={{ color: "hsl(var(--foreground))", letterSpacing: "-0.01em" }}>
                Events {partner.name} is supporting
              </h2>
              <p className="font-hub text-xs sm:text-sm uppercase tracking-[0.18em] mb-5" style={{ color: `hsla(${bc}, 0.7)` }}>
                {partnerEvents.length} {partnerEvents.length === 1 ? "city" : "cities"} · Global Pizza Party 2026
              </p>
              <div className="flex flex-wrap gap-2">
                {partnerEvents.slice(0, 60).map(({ event, displayName, flag }) => (
                  <a
                    key={event.id}
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackSponsorClick(partner.slug, { source: "partner_page_events", event_id: event.id, city: displayName })}
                    className="pixel-chip inline-flex items-center gap-1.5 rounded-[10px] border-2 px-2.5 py-1.5 font-hub text-xs sm:text-sm transition-all hover:-translate-y-0.5"
                    style={{
                      background: "hsla(0, 0%, 100%, 0.85)",
                      borderColor: `hsla(${bc}, 0.2)`,
                      color: "hsl(var(--foreground) / 0.85)",
                    }}
                    title={`${displayName} — open RSVP`}
                  >
                    {flag && <span className="text-base leading-none">{flag}</span>}
                    <span className="truncate max-w-[14ch]">{displayName}</span>
                  </a>
                ))}
              </div>
              {partnerEvents.length > 60 && (
                <p className="mt-4 font-hub text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  + {partnerEvents.length - 60} more
                </p>
              )}
            </motion.section>
          )}

          {/* Second accent divider */}
          <div className="flex items-center justify-center gap-2 py-2">
            <div className="h-[1px] w-8 rounded-full" style={{ background: `hsla(${bc}, 0.12)` }} />
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: `hsla(${bc}, 0.1)` }} />
            <div className="h-[1px] w-8 rounded-full" style={{ background: `hsla(${bc}, 0.12)` }} />
          </div>

          <SectionCard title="Cultural Alignment" delay={0.35} brandColor={bc} index={3}>
            {renderParagraphs(partner.culturalAlignment)}
          </SectionCard>
        </div>
      </div>
    </div>
  );
};

export default PartnerPage;

import { useParams, Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ExternalLink, PartyPopper, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPartnerBySlug, type PartnerPageData } from "@/data/partnerPages";
import { useRef, useMemo } from "react";
import NotFound from "./NotFound";

/* ── Animations ── */
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
};

/* ── Floating Particles ── */
const FloatingParticles = ({ brandColor }: { brandColor: string }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 2 + Math.random() * 3,
        delay: Math.random() * 8,
        duration: 12 + Math.random() * 10,
        opacity: 0.08 + Math.random() * 0.12,
      })),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: `hsla(${brandColor}, ${p.opacity})`,
          }}
          animate={{
            y: [-10, 10, -10],
            x: [-5, 5, -5],
            opacity: [p.opacity, p.opacity * 1.5, p.opacity],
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

/* ── Section Card ── */
const SectionCard = ({
  title,
  children,
  delay = 0,
  brandColor,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
  brandColor: string;
}) => (
  <motion.div
    {...fadeUp}
    transition={{ delay, type: "spring", stiffness: 100, damping: 20 }}
    className="rounded-[28px] p-6 sm:p-8 md:p-10 relative group"
    style={{
      background: "hsla(36, 40%, 96%, 0.7)",
      border: "1px solid hsla(36, 30%, 85%, 0.5)",
      boxShadow:
        "inset 0 2px 4px hsla(36, 30%, 80%, 0.3), 0 4px 20px hsla(220, 30%, 15%, 0.04)",
    }}
  >
    {/* Hover glow */}
    <div
      className="absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
      style={{
        boxShadow: `0 0 40px hsla(${brandColor}, 0.06)`,
      }}
    />
    <h2
      className="font-hub-display text-xl sm:text-2xl mb-5 relative"
      style={{
        color: "hsl(var(--foreground))",
        letterSpacing: "-0.01em",
      }}
    >
      <span
        className="inline-block w-1 h-5 rounded-full mr-3 align-middle"
        style={{ background: `hsla(${brandColor}, 0.5)` }}
      />
      {title}
    </h2>
    <div className="font-hub text-sm sm:text-base leading-relaxed space-y-4" style={{ color: "hsl(var(--muted-foreground))" }}>
      {children}
    </div>
  </motion.div>
);

/* ── Main Page ── */
const PartnerPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const partner = slug ? getPartnerBySlug(slug) : undefined;
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.6], [1, 0.96]);

  if (!partner) return <NotFound />;

  const bc = partner.brandColor;

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "hsl(var(--background))" }}>
      {/* Background gradient */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 20%, hsla(${bc}, 0.06) 0%, transparent 70%),
            radial-gradient(ellipse 60% 40% at 30% 70%, hsla(36, 40%, 90%, 0.15) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 80% 50%, hsla(${bc}, 0.03) 0%, transparent 50%)
          `,
        }}
      />

      {/* Atmospheric grain overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-[1] opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />

      <FloatingParticles brandColor={bc} />

      {/* Content layer */}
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
          className="w-full max-w-3xl mx-auto px-5 pt-12 sm:pt-20 pb-10 sm:pb-16 text-center"
        >
          {/* Logo with halo */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 }}
          >
            <div className="relative">
              {/* Halo glow */}
              <motion.div
                className="absolute inset-0 rounded-[32px]"
                style={{
                  background: `radial-gradient(circle, hsla(${bc}, 0.2) 0%, transparent 70%)`,
                  filter: "blur(24px)",
                  transform: "scale(1.8)",
                }}
                animate={{ opacity: [0.5, 0.8, 0.5], scale: [1.7, 1.9, 1.7] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Logo container */}
              <motion.div
                className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-[28px] flex items-center justify-center p-5"
                style={{
                  background: "hsla(0, 0%, 100%, 0.7)",
                  border: `1px solid hsla(${bc}, 0.15)`,
                  boxShadow: `0 8px 32px hsla(220, 30%, 15%, 0.06), 0 0 0 1px hsla(0, 0%, 100%, 0.5) inset`,
                }}
                animate={{ y: [-1, 1, -1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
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
            style={{ color: `hsla(${bc}, 0.6)` }}
          >
            Partnership
          </motion.span>

          {/* Title */}
          <motion.h1
            {...fadeUp}
            transition={{ delay: 0.2, type: "spring", stiffness: 100, damping: 18 }}
            className="font-hub-display text-3xl sm:text-4xl md:text-5xl leading-tight mb-5"
            style={{
              letterSpacing: "-0.02em",
              background: `linear-gradient(135deg, hsl(var(--foreground)) 40%, hsla(${bc}, 0.7))`,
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
              width: "min(600px, 80vw)",
              height: "min(400px, 50vw)",
              background: `radial-gradient(ellipse, hsla(${bc}, 0.04) 0%, transparent 60%)`,
              filter: "blur(40px)",
              zIndex: -1,
            }}
          />
        </motion.section>

        {/* Content sections */}
        <div className="w-full max-w-3xl mx-auto px-5 space-y-8 sm:space-y-12 pb-16 sm:pb-24">
          <SectionCard title="Why This Partner" delay={0.05} brandColor={bc}>
            {partner.whyThisPartner.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </SectionCard>

          <SectionCard title="Partner Story" delay={0.12} brandColor={bc}>
            {partner.partnerStory.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </SectionCard>

          <SectionCard title="Why It Matters to PizzaDAO" delay={0.19} brandColor={bc}>
            {partner.whyItMatters.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </SectionCard>

          <SectionCard title="Cultural Alignment" delay={0.26} brandColor={bc}>
            {partner.culturalAlignment.split("\n\n").map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </SectionCard>

          {/* CTAs */}
          <motion.div
            {...fadeUp}
            transition={{ delay: 0.32, type: "spring", stiffness: 100, damping: 20 }}
            className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6"
          >
            <Button
              asChild
              className="rounded-2xl font-hub text-sm gap-2 flex-1 relative overflow-hidden group"
              style={{
                background: `hsla(${bc}, 0.85)`,
                color: "white",
              }}
            >
              <a href={partner.url} target="_blank" rel="noopener noreferrer">
                <span className="relative z-10 flex items-center gap-2">
                  Visit {partner.name} <ExternalLink className="w-3.5 h-3.5" />
                </span>
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: `hsla(${bc}, 1)`, boxShadow: `0 0 20px hsla(${bc}, 0.3)` }}
                />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-2xl font-hub text-sm gap-2 flex-1 transition-all duration-200 hover:scale-[1.02]"
              style={{
                borderColor: `hsla(${bc}, 0.2)`,
              }}
            >
              <Link to="/#host">
                <PartyPopper className="w-3.5 h-3.5" /> Host a Party
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="rounded-2xl font-hub text-sm gap-2 flex-1 transition-all duration-200 hover:scale-[1.02]"
            >
              <Link to="/#about">
                <BookOpen className="w-3.5 h-3.5" /> Learn More
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PartnerPage;

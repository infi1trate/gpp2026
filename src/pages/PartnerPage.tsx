import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, PartyPopper, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPartnerBySlug } from "@/data/partnerPages";
import NotFound from "./NotFound";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const SectionCard = ({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: React.ReactNode;
  delay?: number;
}) => (
  <motion.div
    {...fadeUp}
    transition={{ delay, type: "spring", stiffness: 120, damping: 18 }}
    className="rounded-3xl p-6 sm:p-8 md:p-10"
    style={{
      background: "hsla(0, 0%, 100%, 0.55)",
      border: "1px solid hsl(var(--border) / 0.15)",
      boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.04)",
    }}
  >
    <h2 className="font-hub-display text-xl sm:text-2xl text-foreground mb-4">
      {title}
    </h2>
    <div className="font-hub text-sm sm:text-base text-muted-foreground leading-relaxed space-y-4">
      {children}
    </div>
  </motion.div>
);

const PartnerPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const partner = slug ? getPartnerBySlug(slug) : undefined;

  if (!partner) return <NotFound />;

  return (
    <div className="min-h-screen bg-background">
      {/* Back nav */}
      <div className="w-full max-w-3xl mx-auto px-5 pt-6 sm:pt-8">
        <Link
          to="/#partners"
          className="inline-flex items-center gap-1.5 font-hub text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to partners
        </Link>
      </div>

      {/* Hero */}
      <motion.section
        {...fadeUp}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
        className="w-full max-w-3xl mx-auto px-5 pt-10 sm:pt-14 pb-8 sm:pb-12 text-center"
      >
        <div className="flex justify-center mb-6">
          <div
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl flex items-center justify-center p-4"
            style={{
              background: "hsla(0, 0%, 100%, 0.6)",
              border: "1px solid hsl(var(--border) / 0.15)",
              boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.06)",
            }}
          >
            <img
              src={partner.logo}
              alt={partner.name}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
        <span className="font-hub text-[10px] uppercase tracking-[0.3em] text-muted-foreground/60 block mb-3">
          Partnership
        </span>
        <h1 className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight mb-4">
          PizzaDAO × {partner.name}
        </h1>
        <p className="font-hub text-base sm:text-lg text-muted-foreground max-w-xl mx-auto">
          {partner.heroSubhead}
        </p>
      </motion.section>

      {/* Content sections */}
      <div className="w-full max-w-3xl mx-auto px-5 space-y-6 sm:space-y-8 pb-16 sm:pb-24">
        <SectionCard title="Why This Partner" delay={0.05}>
          {partner.whyThisPartner.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </SectionCard>

        <SectionCard title="Partner Story" delay={0.1}>
          {partner.partnerStory.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </SectionCard>

        <SectionCard title="Why It Matters to PizzaDAO" delay={0.15}>
          {partner.whyItMatters.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </SectionCard>

        <SectionCard title="Cultural Alignment" delay={0.2}>
          {partner.culturalAlignment.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </SectionCard>

        {/* CTAs */}
        <motion.div
          {...fadeUp}
          transition={{ delay: 0.25, type: "spring", stiffness: 120, damping: 18 }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4"
        >
          <Button asChild className="rounded-2xl font-hub text-sm gap-2 flex-1">
            <a href={partner.url} target="_blank" rel="noopener noreferrer">
              Visit {partner.name} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-2xl font-hub text-sm gap-2 flex-1"
          >
            <Link to="/#host">
              <PartyPopper className="w-3.5 h-3.5" /> Host a Party
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="rounded-2xl font-hub text-sm gap-2 flex-1"
          >
            <Link to="/#about">
              <BookOpen className="w-3.5 h-3.5" /> Learn More
            </Link>
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default PartnerPage;

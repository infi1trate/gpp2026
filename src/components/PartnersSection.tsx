import { useState } from "react";
import { motion } from "framer-motion";
import { Link as RouterLink } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { Globe, Heart, Users, ArrowRight } from "lucide-react";
import { PixelButton } from "@/components/ui/pixel-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { partnerPages } from "@/data/partnerPages";
import { allRsvPartners } from "@/data/allPartners";
import { trackButtonClick, trackSponsorClick, useImpression } from "@/lib/analytics";
import AllPartnersModal from "@/components/AllPartnersModal";
import EventsByPartnerModal from "@/components/EventsByPartnerModal";
import { getPartnerEventsSync } from "@/lib/partnerEvents";
import { preloadRsvpEvents, subscribeRsvpEvents } from "@/lib/rsvpEvents";
import { useEffect } from "react";

const allPartners = partnerPages.map((p) => ({
  name: p.name,
  logo: p.logo,
  slug: p.slug,
  featured: p.featured,
  externalUrl: p.externalUrl,
  url: p.url,
  brandColor: p.brandColor,
}));
const featuredPartners = allPartners.filter((p) => p.featured);
const otherPartners = allPartners.filter((p) => !p.featured);

// Count of partners in the full directory that are NOT already shown in the grid above.
const shownNames = new Set(allPartners.map((p) => p.name.toLowerCase().replace(/\s+/g, "")));
const moreCount = allRsvPartners.filter(
  (p) => !shownNames.has(p.name.toLowerCase().replace(/\s+/g, ""))
).length;

// Optical sizing per logo. Brave (icon-led, square) reads at full height;
// wordmarks shrink so the visual x-height matches across all marks.
const LOGO_SCALE: Record<string, number> = {
  "brave": 1.875,
  "stand-with-crypto": 0.39,
  "own-the-doge": 0.42,
  "world-pizza-champions": 0.85,
  "ethconf": 0.6,
  "digital-spenders-club": 0.7,
  "onchain-media": 0.85,
  "rootstock": 0.65,
  "team1": 0.45,
  "bitvavo": 0.55,
  "tangem": 0.6,
  "ubitel": 0.6,
  "conflux": 0.7,
};
const scaleFor = (slug: string) => LOGO_SCALE[slug] ?? 0.8;

const impactStats = [
  { icon: Globe, value: "420+", label: "Cities activated" },
  { icon: Users, value: "20,000+", label: "People fed" },
  { icon: Heart, value: "6th", label: "Annual global event" },
];

const PartnersSection = () => {
  const isMobile = useIsMobile();
  const [formOpen, setFormOpen] = useState(false);
  const [allPartnersOpen, setAllPartnersOpen] = useState(false);
  const [eventsPartner, setEventsPartner] = useState<null | {
    slug: string; name: string; logo: string; url?: string; hasDetailPage?: boolean; brandColor?: string;
  }>(null);
  // Force a re-render when the rsvp cache hydrates so event-count badges appear.
  const [, setRsvpTick] = useState(0);
  useEffect(() => {
    preloadRsvpEvents();
    const unsub = subscribeRsvpEvents(() => setRsvpTick((n) => n + 1));
    return unsub;
  }, []);
  const { toast } = useToast();
  const sectionRef = useImpression("partners_section");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: ((formData.get("name") as string) ?? "").trim(),
      email: ((formData.get("email") as string) ?? "").trim(),
      company: ((formData.get("company") as string) ?? "").trim() || null,
      type: ((formData.get("type") as string) ?? "").trim() || null,
      message: ((formData.get("message") as string) ?? "").trim() || null,
    };
    if (!payload.name || !payload.email) return;
    try {
      const { error } = await supabase.functions.invoke("partner-inquiry", { body: payload });
      if (error) throw error;
      toast({
        title: "Thank you!",
        description: "We'll be in touch soon about partnering with Global Pizza Party.",
      });
      setFormOpen(false);
    } catch (err) {
      console.error("partner inquiry failed", err);
      toast({
        title: "Something went wrong",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    }
  };

  return (
    <section ref={sectionRef} id="partners" className="py-24 md:py-32 overflow-hidden">
      <div className="w-full px-5 sm:px-6 max-w-5xl mx-auto">
        {/* Story header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16 max-w-2xl mx-auto"
        >
          <span className="font-hub text-xs tracking-[0.25em] text-foreground/50 mb-4 block font-medium">
            In collaboration with
          </span>
          <h2 className="font-hub-display text-2xl sm:text-3xl md:text-[2.5rem] text-foreground leading-tight mb-5">
            Powered by the people feeding the world
          </h2>
          <p className="font-body text-base sm:text-lg text-muted-foreground leading-[1.8] max-w-xl mx-auto">
            These partners help make Global Pizza Party possible — supporting local hosts, funding events, and feeding communities across 400+ cities.
          </p>
        </motion.div>

        {/* Impact stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="flex justify-center gap-6 sm:gap-10 mb-12 sm:mb-14"
        >
          {impactStats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center text-center">
              <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary/60 mb-2" />
              <span className="font-hub-display text-2xl sm:text-3xl text-foreground">{stat.value}</span>
              <span className="font-hub text-xs sm:text-sm text-muted-foreground/70 uppercase tracking-wider mt-0.5">{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Two-column layout on desktop: logos + CTA */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Logo grid */}
          <div className="flex-1 w-full space-y-4 sm:space-y-5">
            {/* Featured partners — larger, 2-up */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
              {featuredPartners.map((partner, i) => {
                const eventCount = getPartnerEventsSync(partner.slug).length;
                return (
                <motion.div
                  key={partner.name}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, type: "spring", stiffness: 140, damping: 18 }}
                  whileHover={!isMobile ? { y: -4, scale: 1.02 } : undefined}
                >
                  <RouterLink
                    to={`/partners/${partner.slug}`}
                    onClick={(e) => {
                      trackSponsorClick(partner.slug, { source: "partners_grid_featured", name: partner.name });
                      if (eventCount > 0) {
                        e.preventDefault();
                        setEventsPartner({
                          slug: partner.slug,
                          name: partner.name,
                          logo: partner.logo,
                          url: partner.url,
                          hasDetailPage: !partner.externalUrl,
                          brandColor: partner.brandColor,
                        });
                      }
                    }}
                    className="pixel-card relative flex items-center justify-center rounded-[18px] p-6 sm:p-8 aspect-[16/10] transition-all duration-300 group cursor-pointer border-2"
                    style={{
                      background: "hsla(0, 0%, 100%, 0.85)",
                      borderColor: "hsl(var(--border) / 0.6)",
                    }}
                    title={partner.name}
                  >
                    <span className="pixel-chip absolute top-3 right-3 font-hub text-[8px] uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-[6px] border-2 border-primary/20">
                      Featured
                    </span>
                    {eventCount > 0 && (
                      <span
                        className="absolute top-3 left-3 font-hub text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-[6px] border-2"
                        style={{
                          color: `hsl(${partner.brandColor})`,
                          background: `hsla(${partner.brandColor}, 0.1)`,
                          borderColor: `hsla(${partner.brandColor}, 0.25)`,
                        }}
                      >
                        {eventCount} {eventCount === 1 ? "city" : "cities"}
                      </span>
                    )}
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      loading="lazy"
                      className="w-auto max-w-[80%] object-contain opacity-95 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
                      style={{ height: `${scaleFor(partner.slug) * 9}rem`, maxHeight: "62%" }}
                    />
                    <span className="absolute bottom-4 left-1/2 -translate-x-1/2 font-hub text-[11px] sm:text-xs uppercase tracking-[0.18em] text-muted-foreground/60 group-hover:text-muted-foreground transition-all duration-300 whitespace-nowrap">
                      {partner.name}
                    </span>
                  </RouterLink>
                </motion.div>
                );
              })}
            </div>

            {/* Other partners — standard grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {otherPartners.map((partner, i) => {
                const eventCount = getPartnerEventsSync(partner.slug).length;
                const cardClass = "pixel-card relative flex items-center justify-center rounded-[14px] p-4 sm:p-5 aspect-[4/3] transition-all duration-300 group cursor-pointer border-2";
                const cardStyle = {
                  background: "hsla(0, 0%, 100%, 0.75)",
                  borderColor: "hsl(var(--border) / 0.5)",
                };
                const inner = (
                  <>
                    {eventCount > 0 && (
                      <span
                        className="absolute top-2 left-2 font-hub text-[8px] uppercase tracking-widest px-1.5 py-0.5 rounded-[5px] border-2"
                        style={{
                          color: `hsl(${partner.brandColor})`,
                          background: `hsla(${partner.brandColor}, 0.1)`,
                          borderColor: `hsla(${partner.brandColor}, 0.25)`,
                        }}
                      >
                        {eventCount} {eventCount === 1 ? "city" : "cities"}
                      </span>
                    )}
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      loading="lazy"
                      className="w-auto max-w-[78%] object-contain opacity-85 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
                      style={{ height: `${scaleFor(partner.slug) * 5.5}rem`, maxHeight: "60%" }}
                    />
                    <span className="absolute bottom-4 left-1/2 -translate-x-1/2 font-hub text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-muted-foreground/40 group-hover:text-muted-foreground/70 transition-all duration-300 whitespace-nowrap">
                      {partner.name}
                    </span>
                  </>
                );
                const openEventsModal = () =>
                  setEventsPartner({
                    slug: partner.slug,
                    name: partner.name,
                    logo: partner.logo,
                    url: partner.url ?? partner.externalUrl,
                    hasDetailPage: !partner.externalUrl,
                    brandColor: partner.brandColor,
                  });
                return (
                  <motion.div
                    key={partner.name}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05, type: "spring", stiffness: 140, damping: 18 }}
                    whileHover={!isMobile ? { y: -4, scale: 1.03 } : undefined}
                  >
                    {partner.externalUrl ? (
                      <a
                        href={partner.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          trackSponsorClick(partner.slug, { source: "partners_grid", name: partner.name, external: true });
                          if (eventCount > 0) {
                            e.preventDefault();
                            openEventsModal();
                          }
                        }}
                        className={cardClass}
                        style={cardStyle}
                        title={partner.name}
                      >
                        {inner}
                      </a>
                    ) : (
                      <RouterLink
                        to={`/partners/${partner.slug}`}
                        onClick={(e) => {
                          trackSponsorClick(partner.slug, { source: "partners_grid", name: partner.name });
                          if (eventCount > 0) {
                            e.preventDefault();
                            openEventsModal();
                          }
                        }}
                        className={cardClass}
                        style={cardStyle}
                        title={partner.name}
                      >
                        {inner}
                      </RouterLink>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* "and more" link to full partner directory */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="pt-2 text-center sm:text-left"
            >
              <button
                type="button"
                onClick={() => {
                  trackButtonClick("all_partners_open", { location: "partners_section" });
                  setAllPartnersOpen(true);
                }}
                className="font-hub text-2xl sm:text-4xl text-muted-foreground/70 hover:text-foreground transition-colors underline-offset-4 hover:underline inline-flex items-center gap-1.5 group"
              >
                <span>
                  …and <span className="font-semibold text-foreground/80">{moreCount}+ more amazing partners</span>
                </span>
                <ArrowRight className="w-8 h-8 transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>
          </div>

          {/* Partner CTA card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="pixel-card w-full lg:w-72 xl:w-80 shrink-0 rounded-[18px] p-6 sm:p-7 flex flex-col border-2"
            style={{
              background: "hsla(0, 0%, 100%, 0.85)",
              borderColor: "hsl(var(--border) / 0.6)",
            }}
          >
            <h3 className="font-hub-display text-lg sm:text-xl text-foreground mb-2">
              Become a partner
            </h3>
            <p className="font-hub text-xs sm:text-sm text-muted-foreground leading-relaxed mb-5">
              Help fund events, support local hosts, and bring pizza to communities around the world.
            </p>
            <PixelButton
              variant="primary"
              size="lg"
              block
              onClick={() => {
                trackButtonClick("partner_with_us", { location: "partners_section" });
                setFormOpen(true);
              }}
            >
              Partner With Us
              <ArrowRight />
            </PixelButton>
            <a
              href="https://pizzadao.xyz/info"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackButtonClick("partners_learn_more", { href: "https://pizzadao.xyz/info" })}
              className="font-hub text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors mt-3 text-center"
            >
              Learn more
            </a>
          </motion.div>
        </div>
      </div>

      {/* Partner intake modal */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-hub-display text-xl">Partner with Global Pizza Party</DialogTitle>
            <DialogDescription className="font-hub text-sm text-muted-foreground">
              Tell us about yourself and we'll get back to you.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="partner-name" className="font-hub text-xs">Name</Label>
              <Input id="partner-name" name="name" required maxLength={100} placeholder="Your name" className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner-company" className="font-hub text-xs">Company</Label>
              <Input id="partner-company" name="company" maxLength={100} placeholder="Company or project" className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner-email" className="font-hub text-xs">Email</Label>
              <Input id="partner-email" name="email" type="email" required maxLength={255} placeholder="you@example.com" className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner-type" className="font-hub text-xs">Type</Label>
              <select
                id="partner-type"
                name="type"
                className="pixel-input flex h-10 w-full rounded-[10px] border-2 border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-primary/60"
              >
                <option value="brand">Brand / Company</option>
                <option value="local">Local Partner</option>
                <option value="sponsor">Sponsor</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="partner-message" className="font-hub text-xs">Message</Label>
              <Textarea id="partner-message" name="message" maxLength={1000} placeholder="How would you like to be involved?" className="rounded-xl min-h-[60px]" />
            </div>
            <PixelButton type="submit" variant="primary" size="lg" block>
              Submit Application
            </PixelButton>
          </form>
        </DialogContent>
      </Dialog>

      <AllPartnersModal
        open={allPartnersOpen}
        onOpenChange={setAllPartnersOpen}
        onOpenEvents={(p) => {
          setAllPartnersOpen(false);
          setEventsPartner(p);
        }}
      />

      {eventsPartner && (
        <EventsByPartnerModal
          open={!!eventsPartner}
          onOpenChange={(o) => { if (!o) setEventsPartner(null); }}
          partner={eventsPartner}
        />
      )}
    </section>
  );
};

export default PartnersSection;

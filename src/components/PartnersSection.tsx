import { useState } from "react";
import { motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import { Globe, Heart, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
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

import baseLogo from "@/assets/partners/base-logo.png";
import braveLogo from "@/assets/partners/brave-logo.png";
import aavegotchiLogo from "@/assets/partners/aavegotchi-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ethereumLogo from "@/assets/partners/ethereum-logo.png";
import chainlinkLogo from "@/assets/partners/chainlink-logo.png";
import polygonLogo from "@/assets/partners/polygon-logo.png";
import optimismLogo from "@/assets/partners/optimism-logo.png";
import coinbaseLogo from "@/assets/partners/coinbase-logo.png";

const partners = [
  { name: "Base", logo: baseLogo, url: "https://www.base.org/", featured: true },
  { name: "Brave", logo: braveLogo, url: "https://www.brave.com/" },
  { name: "Aavegotchi", logo: aavegotchiLogo, url: "https://www.aavegotchi.com/" },
  { name: "Stand With Crypto", logo: standwithcryptoLogo, url: "https://www.standwithcrypto.org/", featured: true },
  { name: "Ethereum", logo: ethereumLogo, url: "https://ethereum.org/" },
  { name: "Chainlink", logo: chainlinkLogo, url: "https://chain.link/" },
  { name: "Polygon", logo: polygonLogo, url: "https://polygon.technology/" },
  { name: "Optimism", logo: optimismLogo, url: "https://www.optimism.io/" },
  { name: "Coinbase", logo: coinbaseLogo, url: "https://www.coinbase.com/" },
];

const impactStats = [
  { icon: Globe, value: "420+", label: "Cities activated" },
  { icon: Users, value: "50,000+", label: "People fed" },
  { icon: Heart, value: "6th", label: "Annual global event" },
];

const PartnersSection = () => {
  const isMobile = useIsMobile();
  const [formOpen, setFormOpen] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = (formData.get("name") as string)?.trim();
    const email = (formData.get("email") as string)?.trim();
    if (!name || !email) return;
    toast({
      title: "Thank you!",
      description: "We'll be in touch soon about partnering with Global Pizza Party.",
    });
    setFormOpen(false);
  };

  return (
    <section id="partners" className="py-20 md:py-24 overflow-hidden">
      <div className="w-full px-5 sm:px-6 max-w-5xl mx-auto">
        {/* Story header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16 max-w-2xl mx-auto"
        >
          <span className="font-hub text-xs uppercase tracking-[0.25em] text-foreground/50 mb-3 block font-medium">
            In collaboration with
          </span>
          <h2 className="font-hub-display text-2xl sm:text-3xl md:text-[2.5rem] text-foreground leading-tight mb-4">
            Powered by the people feeding the world
          </h2>
          <p className="font-hub text-sm sm:text-base text-muted-foreground leading-relaxed">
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
              <stat.icon className="w-4 h-4 text-primary/60 mb-1.5" />
              <span className="font-hub-display text-lg sm:text-xl text-foreground">{stat.value}</span>
              <span className="font-hub text-[10px] sm:text-xs text-muted-foreground/70 uppercase tracking-wider">{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Two-column layout on desktop: logos + CTA */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Logo grid */}
          <div className="flex-1 w-full">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {partners.map((partner, i) => (
                <motion.a
                  key={partner.name}
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, type: "spring", stiffness: 140, damping: 18 }}
                  whileHover={!isMobile ? { y: -4, scale: 1.03 } : undefined}
                  className="relative flex flex-col items-center justify-center rounded-2xl p-4 sm:p-5 aspect-[4/3] transition-all duration-300 group cursor-pointer"
                  style={{
                    background: "hsla(0, 0%, 100%, 0.55)",
                    border: "1px solid hsl(var(--border) / 0.15)",
                    boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.04)",
                  }}
                  title={partner.name}
                >
                  {partner.featured && (
                    <span className="absolute top-2 right-2 font-hub text-[7px] uppercase tracking-widest text-primary/50 bg-primary/5 px-1.5 py-0.5 rounded-full">
                      Featured
                    </span>
                  )}
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    loading="lazy"
                    className="h-20 sm:h-24 md:h-28 w-auto max-w-full object-contain opacity-85 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
                  />
                  <span className="font-hub text-[9px] sm:text-[10px] uppercase tracking-[0.15em] text-muted-foreground/40 group-hover:text-muted-foreground/70 transition-all duration-300 mt-2">
                    {partner.name}
                  </span>
                </motion.a>
              ))}
            </div>
          </div>

          {/* Partner CTA card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="w-full lg:w-72 xl:w-80 shrink-0 rounded-2xl p-6 sm:p-7 flex flex-col"
            style={{
              background: "hsla(0, 0%, 100%, 0.55)",
              border: "1px solid hsl(var(--border) / 0.15)",
              boxShadow: "0 2px 12px hsla(220, 30%, 15%, 0.04)",
            }}
          >
            <h3 className="font-hub-display text-lg sm:text-xl text-foreground mb-2">
              Become a partner
            </h3>
            <p className="font-hub text-xs sm:text-sm text-muted-foreground leading-relaxed mb-5">
              Help fund events, support local hosts, and bring pizza to communities around the world.
            </p>
            <Button
              onClick={() => setFormOpen(true)}
              className="w-full rounded-xl font-hub text-sm gap-2"
            >
              Partner with us <ArrowRight className="w-3.5 h-3.5" />
            </Button>
            <button
              onClick={() => setFormOpen(true)}
              className="font-hub text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors mt-3 text-center"
            >
              Learn more
            </button>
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
                className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
            <Button type="submit" className="w-full rounded-xl font-hub">
              Submit
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default PartnersSection;

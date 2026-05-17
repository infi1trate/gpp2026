import { motion } from "framer-motion";
import { ArrowRight, Globe, Users, Calendar } from "lucide-react";
import { PixelButton } from "@/components/ui/pixel-button";
import { getGalleryPreview } from "@/lib/galleryData";
import { trackButtonClick } from "@/lib/analytics";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";

const PIZZADAO_URL = "https://pizzadao.org";
const DISCORD_URL = "https://discord.gg/pizzadao";

const stats = [
  { icon: Globe, value: "500+", label: "Cities" },
  { icon: Users, value: "100+", label: "Countries" },
  { icon: Calendar, value: "6", label: "Years Running" },
];

const linkCards = [
  {
    emoji: "🍕",
    title: "Community",
    copy: "Meet pizza lovers around the world.",
    href: PIZZADAO_URL,
    trackId: "pizzadao_card_community",
  },
  {
    emoji: "🌎",
    title: "Projects",
    copy: "Explore PizzaDAO experiments and events.",
    href: PIZZADAO_URL,
    trackId: "pizzadao_card_projects",
  },
  {
    emoji: "🛸",
    title: "Pizza Mafia",
    copy: "Get your Pizza Mafia name.",
    href: PIZZADAO_URL,
    trackId: "pizzadao_card_mafia",
  },
];

const AboutPizzaDaoSection = () => {
  // Pick 3 deterministic photos from the global feed
  const previews = getGalleryPreview(24);
  const photos = [previews[0], previews[7], previews[14]].filter(Boolean);

  return (
    <section id="about-pizzadao" className="py-20 sm:py-28 md:py-32 overflow-hidden">
      <div className="w-full px-5 sm:px-6 max-w-5xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center">
          {/* LEFT — copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 100, damping: 18 }}
            className="flex-1 w-full"
          >
            <div className="inline-flex items-center gap-2 mb-5">
              <img src={pizzadaoLogo} alt="" className="w-5 h-5 object-contain" />
              <span className="font-hub text-[10px] sm:text-xs tracking-[0.25em] text-primary/70 font-medium uppercase">
                The community behind the party
              </span>
            </div>

            <h2 className="font-hub-display text-3xl sm:text-4xl md:text-[2.5rem] text-foreground leading-[1.15] mb-5">
              PizzaDAO helps bring pizza parties to the world.
            </h2>

            <p className="prose-editorial text-muted-foreground max-w-xl mb-7">
              PizzaDAO throws the Global Pizza Party every year. We're a worldwide
              community that organizes pizza events, creative experiments, and internet
              culture projects centered around one simple idea: pizza brings people together.
            </p>

            {/* Stats row */}
            <div className="flex items-center gap-5 sm:gap-8 mb-8">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col items-start">
                  <s.icon className="w-4 h-4 text-primary/60 mb-1.5" />
                  <span className="font-hub-display text-lg sm:text-xl text-foreground leading-none">{s.value}</span>
                  <span className="font-hub text-[10px] sm:text-xs text-muted-foreground/70 uppercase tracking-wider mt-1">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <PixelButton
                asChild
                variant="primary"
                size="lg"
                onClick={() => trackButtonClick("pizzadao_visit", { href: PIZZADAO_URL })}
              >
                <a href={PIZZADAO_URL} target="_blank" rel="noopener noreferrer">
                  Visit PizzaDAO.org
                </a>
              </PixelButton>
              <PixelButton
                asChild
                variant="outline"
                size="lg"
                onClick={() => trackButtonClick("pizzadao_discord", { href: DISCORD_URL })}
              >
                <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer">
                  Join the Discord
                </a>
              </PixelButton>
            </div>
          </motion.div>

          {/* RIGHT — floating photo stack */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: 0.1, type: "spring", stiffness: 90, damping: 20 }}
            className="relative w-full max-w-[420px] lg:max-w-md aspect-square shrink-0"
          >
            {photos[0] && (
              <div
                className="pixel-card absolute top-0 left-[6%] w-[68%] aspect-[4/5] rounded-[18px] overflow-hidden border-2 -rotate-[3deg]"
                style={{ borderColor: "hsl(var(--border) / 0.6)" }}
              >
                <img
                  src={photos[0].src}
                  alt={`${photos[0].city}, ${photos[0].country}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2.5 left-2.5 font-hub text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-background/85 text-foreground/80">
                  {photos[0].flag} {photos[0].city}
                </span>
              </div>
            )}
            {photos[1] && (
              <div
                className="pixel-card absolute bottom-[4%] right-[4%] w-[56%] aspect-square rounded-[16px] overflow-hidden border-2 rotate-[4deg]"
                style={{ borderColor: "hsl(var(--border) / 0.6)" }}
              >
                <img
                  src={photos[1].src}
                  alt={`${photos[1].city}, ${photos[1].country}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 left-2 font-hub text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-background/85 text-foreground/80">
                  {photos[1].flag} {photos[1].city}
                </span>
              </div>
            )}
            {photos[2] && (
              <div
                className="pixel-card absolute top-[18%] right-0 w-[40%] aspect-square rounded-[14px] overflow-hidden border-2 rotate-[-6deg]"
                style={{ borderColor: "hsl(var(--border) / 0.6)" }}
              >
                <img
                  src={photos[2].src}
                  alt={`${photos[2].city}, ${photos[2].country}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </motion.div>
        </div>

        {/* Mini link cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ delay: 0.15 }}
          className="mt-14 sm:mt-20"
        >
          <div className="hidden sm:grid grid-cols-3 gap-4">
            {linkCards.map((card) => (
              <LinkCard key={card.trackId} {...card} />
            ))}
          </div>
          <div className="sm:hidden flex overflow-x-auto snap-x snap-mandatory -mx-5 px-5 gap-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {linkCards.map((card) => (
              <div key={card.trackId} className="snap-start shrink-0 w-[78%]">
                <LinkCard {...card} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

interface LinkCardProps {
  emoji: string;
  title: string;
  copy: string;
  href: string;
  trackId: string;
}

const LinkCard = ({ emoji, title, copy, href, trackId }: LinkCardProps) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => trackButtonClick(trackId, { href })}
    className="pixel-card group flex items-center gap-3 rounded-[14px] border-2 p-4 sm:p-5 transition-all duration-200 hover:-translate-y-[2px] h-full"
    style={{
      background: "hsla(0, 0%, 100%, 0.85)",
      borderColor: "hsl(var(--border) / 0.6)",
    }}
  >
    <span
      className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-lg"
      style={{ background: "hsl(var(--primary) / 0.08)" }}
      aria-hidden
    >
      {emoji}
    </span>
    <div className="flex-1 min-w-0">
      <div className="font-hub-display text-sm sm:text-base text-foreground leading-tight">
        {title}
      </div>
      <div className="font-hub text-xs text-muted-foreground leading-snug mt-0.5">
        {copy}
      </div>
    </div>
    <ArrowRight className="w-4 h-4 text-primary/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
  </a>
);

export default AboutPizzaDaoSection;

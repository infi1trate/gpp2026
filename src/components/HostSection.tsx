import { motion } from "framer-motion";
import { Globe, MapPin, Sparkles, Users, Pizza, Megaphone, BookOpen, Heart, MessageCircle } from "lucide-react";
import { PixelButton } from "./ui/pixel-button";
import { trackButtonClick, useImpression } from "@/lib/analytics";

const whatHostsDo = [
  { icon: Users, label: "Bring people together" },
  { icon: MapPin, label: "Pick a location" },
  { icon: Sparkles, label: "Create the vibe" },
  { icon: Globe, label: "Be part of a global event" },
];

const howWeSupport = [
  { icon: Pizza, label: "Pizza funding", sub: "when available" },
  { icon: Globe, label: "Promotion on global map" },
  { icon: BookOpen, label: "Hosting resources" },
  { icon: Heart, label: "Community support" },
];

const floatVariants = {
  animate: (i: number) => ({
    y: [0, -8, 0],
    transition: { duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" as const },
  }),
};

const HostSection = () => {
  const sectionRef = useImpression("host_section");
  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="host"
      className="relative py-24 md:py-36 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, hsl(var(--sky-light)) 0%, hsl(30 60% 96%) 40%, hsl(35 70% 94%) 100%)",
      }}
    >
      {/* Floating pizza boxes decorative */}
      {["🍕", "📦", "🎉", "🍕", "🌍"].map((emoji, i) => (
        <motion.div
          key={i}
          custom={i}
          variants={floatVariants}
          animate="animate"
          className="absolute text-2xl sm:text-3xl opacity-[0.12] pointer-events-none select-none"
          style={{
            top: `${12 + i * 18}%`,
            left: i % 2 === 0 ? `${4 + i * 3}%` : undefined,
            right: i % 2 !== 0 ? `${4 + i * 3}%` : undefined,
          }}
        >
          {emoji}
        </motion.div>
      ))}

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 100, damping: 18 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <h2 className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-foreground mb-6 sm:mb-8">
            Host a Pizza Party in Your City
          </h2>
          <p className="font-body text-lg sm:text-xl text-muted-foreground leading-[1.8] max-w-lg mx-auto">
            Bring people together. We help you make it happen.
          </p>
          <p className="font-body text-sm text-muted-foreground/70 mt-3">
            Join hundreds of hosts around the world celebrating Bitcoin Pizza Day.
          </p>
        </motion.div>

        {/* Two columns */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8 max-w-4xl mx-auto mb-12 md:mb-16">
          {/* What Hosts Do */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 18, delay: 0.1 }}
            className="pixel-card p-6 sm:p-8 border-2"
            style={{
              borderRadius: "var(--radius-card)",
              background: "hsla(0, 0%, 100%, 0.7)",
              borderColor: "hsl(30 30% 70%)",
            }}
          >
            <h3 className="font-hub-display text-xl sm:text-2xl text-foreground mb-5">
              What hosts do
            </h3>
            <div className="space-y-4">
              {whatHostsDo.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.07 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="pixel-chip w-10 h-10 flex items-center justify-center shrink-0 border-2"
                    style={{
                      borderRadius: "var(--radius-control)",
                      background: "linear-gradient(135deg, hsl(var(--accent) / 0.25), hsl(var(--pizza-yellow) / 0.18))",
                      borderColor: "hsl(var(--accent) / 0.5)",
                    }}
                  >
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-body text-base text-foreground/85">{item.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* How We Support */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 18, delay: 0.2 }}
            className="pixel-card p-6 sm:p-8 border-2"
            style={{
              borderRadius: "var(--radius-card)",
              background: "hsla(0, 0%, 100%, 0.7)",
              borderColor: "hsl(30 30% 70%)",
            }}
          >
            <h3 className="font-hub-display text-xl sm:text-2xl text-foreground mb-5">
              How we support you
            </h3>
            <div className="space-y-4">
              {howWeSupport.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.07 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="pixel-chip w-10 h-10 flex items-center justify-center shrink-0 border-2"
                    style={{
                      borderRadius: "var(--radius-control)",
                      background: "linear-gradient(135deg, hsl(var(--pizza-green) / 0.22), hsl(var(--accent) / 0.15))",
                      borderColor: "hsl(var(--pizza-green) / 0.45)",
                    }}
                  >
                    <item.icon className="w-5 h-5 text-pizza-green" />
                  </div>
                  <div>
                    <span className="font-body text-base text-foreground/85">{item.label}</span>
                    {item.sub && (
                      <span className="font-body text-xs text-muted-foreground ml-1.5">
                        ({item.sub})
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 100, damping: 18, delay: 0.3 }}
          className="text-center"
        >
          <PixelButton asChild variant="primary" size="xl">
            <a
              href="https://www.rsv.pizza/gpp"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackButtonClick("start_hosting", { location: "host_section" })}
            >
              <Megaphone />
              Start Hosting
            </a>
          </PixelButton>
          <p className="font-body text-sm text-muted-foreground mt-3">
            Takes ~2 minutes to create your event
          </p>

          {/* Secondary CTA */}
          <div className="mt-4">
            <PixelButton
              variant="ghost"
              size="sm"
              onClick={() => {
                trackButtonClick("talk_to_benny", { location: "host_section" });
                const bennyBtn = document.querySelector<HTMLButtonElement>("[data-benny-launcher]");
                if (bennyBtn) bennyBtn.click();
              }}
            >
              <MessageCircle />
              Talk to Benny about hosting
            </PixelButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HostSection;

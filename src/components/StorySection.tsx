import { motion } from "framer-motion";
import { Scroll, Rocket, PartyPopper } from "lucide-react";

const stories = [
  {
    icon: Scroll,
    title: "The Origin",
    year: "2010",
    body: "Laszlo Hanyecz bought two pizzas for 10,000 BTC — the first real-world Bitcoin transaction. Bitcoin Pizza Day was born.",
    iconTint: "hsla(5, 85%, 50%, 0.08)",
    iconColor: "text-primary",
    cardTint: "hsla(5, 85%, 50%, 0.04)",
    rotate: -1,
  },
  {
    icon: Rocket,
    title: "The Movement",
    year: "2021",
    body: "PizzaDAO rallied a global community around one mission: free pizza for everyone. From a handful of cities to 500+, the movement keeps growing.",
    iconTint: "hsla(45, 95%, 57%, 0.12)",
    iconColor: "text-accent-foreground",
    cardTint: "hsla(45, 95%, 57%, 0.05)",
    rotate: 0.8,
  },
  {
    icon: PartyPopper,
    title: "The Party",
    year: "2026",
    body: "Every May 22, thousands gather worldwide to celebrate with free pizza, live music, and community vibes. The biggest decentralized party on Earth.",
    iconTint: "hsla(145, 55%, 45%, 0.08)",
    iconColor: "text-pizza-green",
    cardTint: "hsla(145, 55%, 45%, 0.04)",
    rotate: 1.2,
  },
];

const StorySection = () => {
  return (
    <section id="about" className="relative py-14 sm:py-20 md:py-24 overflow-hidden">
      <div className="w-full max-w-4xl mx-auto px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8 sm:mb-14"
        >
          <span className="font-hub text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 sm:mb-3 block">
            How it started
          </span>
          <h2 className="font-hub-display text-2xl sm:text-3xl md:text-[2.5rem] text-foreground">
            The Story
          </h2>
        </motion.div>

        <div className="relative">
          {/* Dotted connector line — desktop only */}
          <div className="hidden md:block absolute top-1/2 left-[8%] right-[8%] -translate-y-1/2 z-0">
            <svg width="100%" height="2" className="overflow-visible">
              <line
                x1="0" y1="1" x2="100%" y2="1"
                stroke="hsl(var(--border))"
                strokeWidth="1.5"
                strokeDasharray="5 6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Vertical timeline connector — mobile only */}
          <div className="block md:hidden absolute top-4 bottom-4 left-3 z-0">
            <svg width="2" height="100%" className="overflow-visible">
              <line
                x1="1" y1="0" x2="1" y2="100%"
                stroke="hsl(var(--border))"
                strokeWidth="1.5"
                strokeDasharray="5 6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex flex-col gap-5 md:grid md:grid-cols-3 md:gap-7 relative z-10">
            {stories.map((story, i) => (
              <motion.div
                key={story.title}
                initial={{ opacity: 0, y: 28, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0, rotate: typeof window !== "undefined" && window.innerWidth >= 768 ? story.rotate : 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.14, type: "spring", stiffness: 120, damping: 16 }}
                whileHover={{
                  y: -4,
                  boxShadow: "0 12px 36px hsla(220, 30%, 15%, 0.10), 0 2px 8px hsla(220, 30%, 15%, 0.04)",
                }}
                className="relative flex items-start md:flex-col md:items-center md:text-center group cursor-default"
              >
                {/* Connector dot — desktop: above card, mobile: left side aligned with card */}
                <div className="hidden md:block w-2.5 h-2.5 rounded-full bg-primary border-2 border-card shadow-sm mb-4" />
                <div className="block md:hidden shrink-0 w-2.5 h-2.5 rounded-full bg-primary border-2 border-card shadow-sm mt-8 mr-3 relative z-10" style={{ marginLeft: "5px" }} />

                <div
                  className="rounded-2xl px-5 py-6 sm:px-7 sm:py-8 flex-1 min-w-0 transition-all duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${story.cardTint}, hsla(0, 0%, 100%, 0.5))`,
                    border: "1px solid hsl(var(--border) / 0.2)",
                    boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 4px hsla(220, 30%, 15%, 0.02)",
                  }}
                >
                  {/* Icon container */}
                  <div
                    className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl md:mx-auto mb-3 sm:mb-4 transition-transform duration-200 group-hover:scale-105"
                    style={{ background: story.iconTint }}
                  >
                    <story.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${story.iconColor}`} strokeWidth={1.8} />
                  </div>

                  <span className="font-hub text-[9px] text-muted-foreground/60 tracking-[0.2em] uppercase block">
                    {story.year}
                  </span>
                  <h3 className="font-hub-display text-lg sm:text-xl text-foreground mt-1.5 mb-2 sm:mb-3">
                    {story.title}
                  </h3>
                  <p className="font-body text-sm sm:text-[13px] text-muted-foreground leading-relaxed">
                    {story.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StorySection;

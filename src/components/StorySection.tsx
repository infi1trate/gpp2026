import { motion } from "framer-motion";
import { Scroll, Rocket, PartyPopper } from "lucide-react";

const stories = [
  {
    icon: Scroll,
    title: "The Origin",
    year: "2010",
    body: "Laszlo Hanyecz bought two pizzas for 10,000 BTC — the first real-world Bitcoin transaction. Bitcoin Pizza Day was born.",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
  {
    icon: Rocket,
    title: "The Movement",
    year: "2021",
    body: "PizzaDAO rallied a global community around one mission: free pizza for everyone. From a handful of cities to 500+, the movement keeps growing.",
    iconBg: "bg-accent/25",
    iconColor: "text-accent-foreground",
  },
  {
    icon: PartyPopper,
    title: "The Party",
    year: "2026",
    body: "Every May 22, thousands gather worldwide to celebrate with free pizza, live music, and community vibes. The biggest decentralized party on Earth.",
    iconBg: "bg-pizza-green/15",
    iconColor: "text-pizza-green",
  },
];

const StorySection = () => {
  return (
    <section id="about" className="relative py-24 overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-hub-display text-4xl md:text-5xl text-center text-foreground mb-16"
        >
          The Story
        </motion.h2>

        <div className="relative max-w-5xl mx-auto">
          {/* Dotted delivery route — horizontal on desktop, vertical on mobile */}
          <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] -translate-y-1/2">
            <svg width="100%" height="4" className="overflow-visible">
              <line
                x1="0" y1="2" x2="100%" y2="2"
                stroke="hsl(var(--border))"
                strokeWidth="2"
                strokeDasharray="8 6"
              />
            </svg>
          </div>
          <div className="md:hidden absolute left-1/2 -translate-x-1/2 top-[60px] bottom-[60px]">
            <svg width="4" height="100%">
              <line
                x1="2" y1="0" x2="2" y2="100%"
                stroke="hsl(var(--border))"
                strokeWidth="2"
                strokeDasharray="8 6"
              />
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 relative z-10">
            {stories.map((story, i) => (
              <motion.div
                key={story.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.18, type: "spring", stiffness: 100 }}
                whileHover={{ y: -8 }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Timeline dot */}
                <div className="w-3 h-3 rounded-full bg-primary border-2 border-card shadow-md mb-4 hidden md:block" />

                {/* Card */}
                <div className="bg-card/70 backdrop-blur-sm rounded-2xl px-6 py-7 border border-border/30 shadow-md hover:shadow-lg transition-shadow w-full">
                  <div className={`flex items-center justify-center w-14 h-14 rounded-2xl ${story.iconBg} mx-auto mb-4`}>
                    <story.icon className={`w-7 h-7 ${story.iconColor}`} strokeWidth={2} />
                  </div>
                  <span className="font-hub text-xs text-muted-foreground tracking-widest uppercase">
                    {story.year}
                  </span>
                  <h3 className="font-hub-display text-2xl text-foreground mt-1 mb-3">
                    {story.title}
                  </h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">
                    {story.body}
                  </p>
                </div>

                {/* Arrow connector between cards on desktop */}
                {i < stories.length - 1 && (
                  <div className="hidden md:block absolute -right-5 top-1/2 -translate-y-1/2 z-20">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M5 3L13 9L5 15" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StorySection;

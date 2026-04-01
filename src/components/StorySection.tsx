import { motion } from "framer-motion";
import { Scroll, Rocket, PartyPopper } from "lucide-react";

const stories = [
  {
    icon: Scroll,
    title: "The Origin",
    year: "2010",
    body: "Laszlo Hanyecz bought two pizzas for 10,000 BTC — the first real-world Bitcoin transaction. Bitcoin Pizza Day was born.",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    icon: Rocket,
    title: "The Movement",
    year: "2021",
    body: "PizzaDAO rallied a global community around one mission: free pizza for everyone. From a handful of cities to 500+, the movement keeps growing.",
    iconBg: "bg-accent/15",
    iconColor: "text-accent-foreground",
  },
  {
    icon: PartyPopper,
    title: "The Party",
    year: "2026",
    body: "Every May 22, thousands gather worldwide to celebrate with free pizza, live music, and community vibes. The biggest decentralized party on Earth.",
    iconBg: "bg-pizza-green/10",
    iconColor: "text-pizza-green",
  },
];

const StorySection = () => {
  return (
    <section id="about" className="relative py-16 md:py-20 overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="font-hub text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
            How it started
          </span>
          <h2 className="font-hub-display text-3xl md:text-4xl text-foreground">
            The Story
          </h2>
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          {/* Dotted route */}
          <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] -translate-y-1/2">
            <svg width="100%" height="2" className="overflow-visible">
              <line x1="0" y1="1" x2="100%" y2="1" stroke="hsl(var(--border))" strokeWidth="1.5" strokeDasharray="6 5" />
            </svg>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6 relative z-10">
            {stories.map((story, i) => (
              <motion.div
                key={story.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, type: "spring", stiffness: 120 }}
                whileHover={{ y: -5 }}
                className="relative flex flex-col items-center text-center"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-primary border-2 border-card shadow-sm mb-3 hidden md:block" />

                <div
                  className="rounded-2xl px-6 py-7 w-full transition-all duration-300"
                  style={{
                    background: "hsla(0, 0%, 100%, 0.5)",
                    border: "1px solid hsl(var(--border) / 0.25)",
                    boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 3px hsla(220, 30%, 15%, 0.03)",
                  }}
                >
                  <div className={`flex items-center justify-center w-14 h-14 rounded-2xl ${story.iconBg} mx-auto mb-4`}>
                    <story.icon className={`w-7 h-7 ${story.iconColor}`} strokeWidth={1.8} />
                  </div>
                  <span className="font-hub text-[10px] text-muted-foreground tracking-widest uppercase">
                    {story.year}
                  </span>
                  <h3 className="font-hub-display text-xl text-foreground mt-1 mb-2.5">
                    {story.title}
                  </h3>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">
                    {story.body}
                  </p>
                </div>

                {i < stories.length - 1 && (
                  <div className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 z-20">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M4 2L10 7L4 12" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

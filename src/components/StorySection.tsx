import { motion } from "framer-motion";
import { Scroll, Rocket, PartyPopper } from "lucide-react";

const stories = [
  {
    icon: Scroll,
    title: "The Origin",
    body: "On May 22, 2010, Laszlo Hanyecz bought two pizzas for 10,000 BTC — the first real-world Bitcoin transaction. Bitcoin Pizza Day was born.",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Rocket,
    title: "The Movement",
    body: "PizzaDAO rallied a global community around one mission: free pizza for everyone. From a handful of cities to 500+, the movement keeps growing.",
    color: "bg-accent/20 text-accent-foreground",
  },
  {
    icon: PartyPopper,
    title: "The Party",
    body: "Every May 22, thousands gather worldwide to celebrate with free pizza, live music, and community vibes. The biggest decentralized party on Earth.",
    color: "bg-[hsl(145,55%,45%)]/10 text-[hsl(145,55%,45%)]",
  },
];

const StorySection = () => {
  return (
    <section id="about" className="relative py-20 bg-background overflow-hidden">
      {/* Cloud separator top */}
      <div className="absolute top-0 left-0 right-0 -translate-y-[98%] pointer-events-none">
        <svg viewBox="0 0 1440 60" fill="none" className="w-full" preserveAspectRatio="none">
          <path
            d="M0,60 C240,20 480,0 720,30 C960,60 1200,10 1440,40 L1440,60 L0,60Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>

      <div className="container mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-hub-display text-4xl md:text-5xl text-center text-foreground mb-14"
        >
          The Story
        </motion.h2>

        {/* Narrative flow with connecting line */}
        <div className="relative max-w-4xl mx-auto">
          {/* Vertical connector */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-border/40 hidden md:block" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stories.map((story, i) => (
              <motion.div
                key={story.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="relative flex flex-col items-center text-center bg-card/60 backdrop-blur-sm rounded-2xl px-6 py-8 border border-border/30 hover:border-border/60 transition-colors"
              >
                <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${story.color} mb-4`}>
                  <story.icon className="w-6 h-6" strokeWidth={2} />
                </div>
                <h3 className="font-hub-display text-xl text-foreground mb-2">
                  {story.title}
                </h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed">
                  {story.body}
                </p>

                {/* Step connector arrow */}
                {i < stories.length - 1 && (
                  <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 text-border z-10">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M6 4L14 10L6 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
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

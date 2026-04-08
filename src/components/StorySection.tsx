import { motion } from "framer-motion";

const steps = [
  {
    year: "2010",
    title: "The Origin",
    body: "Laszlo Hanyecz bought two pizzas for 10,000 BTC — the first real-world Bitcoin transaction. Bitcoin Pizza Day was born.",
    accent: "hsla(5, 85%, 50%, 0.8)",
  },
  {
    year: "2021",
    title: "The Movement",
    body: "PizzaDAO rallied a global community around one mission: free pizza for everyone. From a handful of cities to 500+, the movement keeps growing.",
    accent: "hsla(45, 95%, 57%, 0.9)",
  },
  {
    year: "2026",
    title: "The Party",
    body: "Every May 22, thousands gather worldwide to celebrate with free pizza, live music, and community vibes. The biggest decentralized party on Earth.",
    accent: "hsla(145, 55%, 45%, 0.8)",
  },
];

const StorySection = () => {
  return (
    <section className="relative py-20 sm:py-28 md:py-36 overflow-hidden">
      <div className="max-w-2xl mx-auto px-5 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16 sm:mb-20"
        >
          <span className="font-hub text-[10px] tracking-[0.3em] text-muted-foreground mb-3 block">
            How it started
          </span>
          <h2 className="font-hub-display text-2xl sm:text-3xl md:text-[2.5rem] text-foreground">
            The Story
          </h2>
        </motion.div>

        {/* Vertical timeline */}
        <div className="relative">
          {/* Timeline spine */}
          <div
            className="absolute top-0 bottom-0 left-[19px] sm:left-[23px] w-px"
            style={{ background: "linear-gradient(to bottom, transparent, hsl(var(--border)), hsl(var(--border)), transparent)" }}
          />

          <div className="flex flex-col gap-14 sm:gap-20">
            {steps.map((step, i) => (
              <motion.div
                key={step.year}
                className="relative flex items-start gap-6 sm:gap-8"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.1, type: "spring", stiffness: 100, damping: 18 }}
              >
                {/* Node */}
                <div className="relative shrink-0 flex flex-col items-center z-10">
                  <div
                    className="w-[10px] h-[10px] sm:w-3 sm:h-3 rounded-full border-[2.5px] border-card"
                    style={{
                      background: step.accent,
                      boxShadow: `0 0 12px ${step.accent.replace(/[\d.]+\)$/, "0.4)")}`,
                    }}
                  />
                </div>

                {/* Content */}
                <div className="min-w-0 pb-1">
                  <span
                    className="font-data-lg text-xs sm:text-sm font-bold tabular-nums tracking-widest"
                    style={{ color: step.accent }}
                  >
                    {step.year}
                  </span>
                  <h3 className="font-hub-display text-xl sm:text-2xl text-foreground mt-1 mb-2.5">
                    {step.title}
                  </h3>
                  <p className="prose-editorial text-muted-foreground leading-[1.8]">
                    {step.body}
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

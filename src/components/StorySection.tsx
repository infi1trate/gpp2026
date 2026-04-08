import { motion } from "framer-motion";

const steps = [
  {
    year: "2010",
    title: "The Transaction",
    body: "Two pizzas. 10,000 BTC. The moment cryptocurrency left the screen and entered the real world.",
    accent: "hsla(5, 85%, 50%, 0.8)",
  },
  {
    year: "2021",
    title: "The Movement",
    body: "A handful of crypto believers launched PizzaDAO with one rule: free pizza for everyone. The first Global Pizza Party spanned dozens of cities overnight.",
    accent: "hsla(45, 95%, 57%, 0.9)",
  },
  {
    year: "2026",
    title: "The Party",
    body: "Six years in. 500+ cities. 25,000+ people. What started as homage became the biggest decentralized celebration on Earth.",
    accent: "hsla(145, 55%, 45%, 0.8)",
  },
];

const spring = { type: "spring" as const, stiffness: 100, damping: 18 };

const StorySection = () => {
  return (
    <section id="about" className="py-16 sm:py-20 md:py-28">
      <div className="max-w-2xl mx-auto px-5 sm:px-6">
        {/* ── Label ── */}
        <motion.span
          className="block text-center font-hub text-[9px] tracking-[0.35em] uppercase text-muted-foreground/60 mb-5"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring}
        >
          Calling All Earthlings 🌍
        </motion.span>

        {/* ── Central statement ── */}
        <motion.blockquote
          className="relative text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.05 }}
        >
          <span
            className="absolute -top-8 left-1/2 -translate-x-1/2 font-hub-display text-[6rem] sm:text-[8rem] leading-none text-primary/[0.04] select-none pointer-events-none"
            aria-hidden
          >
            "
          </span>
          <p className="font-hub-display text-[1.75rem] sm:text-[2.25rem] md:text-[2.75rem] text-foreground leading-[1.2] tracking-[-0.01em]">
            10,000 BTC for two pizzas. The most expensive meal in history became
            the most generous movement on Earth.
          </p>
        </motion.blockquote>

        {/* ── Supporting paragraph ── */}
        <motion.p
          className="prose-editorial text-muted-foreground text-center mt-5 max-w-lg mx-auto"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.1 }}
        >
          One day a year, the world throws a pizza party. No tickets. No borders.
          Just people, pizza, and the spirit of the most legendary transaction ever made.
        </motion.p>

        {/* ── Divider ── */}
        <div className="mx-auto my-10 sm:my-14 w-10 h-px bg-border" />

        {/* ── Timeline ── */}
        <div className="relative">
          {/* Spine */}
          <div
            className="absolute top-0 bottom-0 left-[19px] sm:left-[23px] w-px"
            style={{
              background:
                "linear-gradient(to bottom, transparent, hsl(var(--border)), hsl(var(--border)), transparent)",
            }}
          />

          <div className="flex flex-col gap-10 sm:gap-12">
            {steps.map((step, i) => (
              <motion.div
                key={step.year}
                className="relative flex items-start gap-6 sm:gap-8"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: 0.15 + i * 0.08, ...spring }}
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
                  <h3 className="font-hub-display text-xl sm:text-2xl text-foreground mt-0.5 mb-1.5">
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

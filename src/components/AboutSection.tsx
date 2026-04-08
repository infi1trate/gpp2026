import { motion } from "framer-motion";

const AboutSection = () => {
  return (
    <section id="about" className="py-20 sm:py-28 md:py-36">
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        {/* ── Headline ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 100, damping: 18 }}
          className="text-center"
        >
          <div className="mx-auto w-10 h-[2px] rounded-full bg-primary/30 mb-8" />
          <h2 className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1]">
            Calling All Earthlings 🌍
          </h2>
        </motion.div>

        {/* ── Short intro ── */}
        <motion.p
          className="prose-editorial text-muted-foreground text-center mt-8 sm:mt-10 max-w-xl mx-auto"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 100, damping: 18 }}
        >
          PizzaDAO's <strong className="text-foreground/90">6th annual Global Pizza Party</strong> lands
          on May 22, 2026 — Bitcoin Pizza Day. Over 25,000 people across 500+ cities,
          united by pizza and a legendary transaction.
        </motion.p>

        {/* ── Hero quote — cinematic typography moment ── */}
        <motion.blockquote
          className="relative text-center my-14 sm:my-20 md:my-24"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15, type: "spring", stiffness: 80, damping: 20 }}
        >
          <span
            className="absolute -top-8 left-1/2 -translate-x-1/2 font-hub-display text-[6rem] sm:text-[8rem] leading-none text-primary/[0.07] select-none pointer-events-none"
            aria-hidden
          >
            "
          </span>
          <p className="font-hub-display text-2xl sm:text-3xl md:text-4xl lg:text-[2.5rem] text-foreground leading-[1.35] sm:leading-[1.4]">
            10,000 BTC for two pizzas. The most expensive meal in history became
            the most generous movement on Earth.
          </p>
          <footer className="mt-6 sm:mt-8">
            <span className="font-body text-sm text-muted-foreground/60 tracking-wide">
              — The Bitcoin Pizza Legend
            </span>
          </footer>
        </motion.blockquote>

        {/* ── Supporting close ── */}
        <motion.p
          className="prose-editorial text-muted-foreground text-center max-w-lg mx-auto"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, type: "spring", stiffness: 100, damping: 18 }}
        >
          Sixteen years later, that spirit lives on. Come out and pizza party with us.
        </motion.p>

        <div className="mx-auto mt-10 sm:mt-14 w-12 h-[2px] rounded-full bg-primary/20" />
      </div>
    </section>
  );
};

export default AboutSection;

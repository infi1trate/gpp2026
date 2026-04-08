import { motion } from "framer-motion";
import { Megaphone } from "lucide-react";

const whatHostsDo = [
  "Bring people together",
  "Pick a location",
  "Create the vibe",
  "Be part of a global event",
];

const howWeSupport = [
  "Pizza funding (when available)",
  "Promotion on global map",
  "Hosting resources & guides",
  "Community support",
];

const HostSection = () => {
  return (
    <section
      id="host"
      className="relative py-28 sm:py-36 md:py-44 overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg, hsl(var(--sky-light)) 0%, hsl(30 60% 96%) 40%, hsl(35 70% 94%) 100%)",
      }}
    >
      <div className="max-w-3xl mx-auto px-5 sm:px-6 relative z-10">
        {/* Header — left-aligned */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 100, damping: 18 }}
          className="max-w-xl mb-16 sm:mb-20"
        >
          <div className="w-10 h-[2px] rounded-full bg-primary/30 mb-8" />
          <h2 className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-foreground mb-6">
            Host a Pizza Party in Your City
          </h2>
          <p className="prose-editorial text-muted-foreground">
            Bring people together. We help you make it happen. Join hundreds
            of hosts around the world celebrating Bitcoin Pizza Day.
          </p>
        </motion.div>

        {/* Two-column editorial list — no boxes */}
        <div className="grid sm:grid-cols-2 gap-12 sm:gap-16 mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, type: "spring", stiffness: 100, damping: 18 }}
          >
            <h3 className="font-hub-display text-lg sm:text-xl text-foreground mb-5">
              What hosts do
            </h3>
            <ul className="space-y-3">
              {whatHostsDo.map((item, i) => (
                <motion.li
                  key={item}
                  className="flex items-center gap-3 font-body text-base text-foreground/80"
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.06 }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0" />
                  {item}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, type: "spring", stiffness: 100, damping: 18 }}
          >
            <h3 className="font-hub-display text-lg sm:text-xl text-foreground mb-5">
              How we support you
            </h3>
            <ul className="space-y-3">
              {howWeSupport.map((item, i) => (
                <motion.li
                  key={item}
                  className="flex items-center gap-3 font-body text-base text-foreground/80"
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.25 + i * 0.06 }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-pizza-green/60 shrink-0" />
                  {item}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* CTA — centered */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, type: "spring", stiffness: 100, damping: 18 }}
          className="text-center"
        >
          <motion.a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 font-display text-lg font-bold px-8 py-4 rounded-full text-primary-foreground"
            style={{
              background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.85))",
              boxShadow: "0 6px 24px hsl(var(--primary) / 0.3), 0 2px 8px hsl(var(--primary) / 0.15)",
            }}
          >
            <Megaphone className="w-5 h-5" />
            Start Hosting
          </motion.a>
          <p className="font-body text-sm text-muted-foreground mt-3">
            Takes ~2 minutes to create your event
          </p>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              const bennyBtn = document.querySelector<HTMLButtonElement>("[data-benny-launcher]");
              if (bennyBtn) bennyBtn.click();
            }}
            className="mt-4 inline-flex items-center gap-2 font-body text-sm text-primary hover:text-primary/80 transition-colors underline underline-offset-4 decoration-primary/30"
          >
            💬 Talk to Benny about hosting
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default HostSection;

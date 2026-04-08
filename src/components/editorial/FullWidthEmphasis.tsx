import { motion } from "framer-motion";

interface FullWidthEmphasisProps {
  headline: string;
  body: string;
  accent?: string;
}

const FullWidthEmphasis = ({ headline, body, accent }: FullWidthEmphasisProps) => {
  return (
    <section
      className="relative py-20 sm:py-28 md:py-36 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, hsl(var(--primary) / 0.04) 0%, hsl(var(--accent) / 0.06) 50%, transparent 100%)",
      }}
    >
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 70% 50% at 50% 40%, hsl(var(--primary) / 0.05), transparent)",
        }}
      />

      <div className="relative max-w-4xl mx-auto px-5 sm:px-6 text-center">
        {accent && (
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-hub text-xs uppercase tracking-[0.3em] text-primary/60 mb-4 sm:mb-5 block"
          >
            {accent}
          </motion.span>
        )}

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
          className="font-hub-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] text-foreground leading-[1.15] mb-6 sm:mb-8"
        >
          {headline}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 80, damping: 18 }}
          className="font-body text-lg sm:text-xl text-muted-foreground leading-[1.8] max-w-2xl mx-auto"
        >
          {body}
        </motion.p>
      </div>
    </section>
  );
};

export default FullWidthEmphasis;

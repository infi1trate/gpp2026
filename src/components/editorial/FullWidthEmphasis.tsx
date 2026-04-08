import { motion } from "framer-motion";

interface FullWidthEmphasisProps {
  headline: string;
  body: string;
  accent?: string;
}

const FullWidthEmphasis = ({ headline, body, accent }: FullWidthEmphasisProps) => {
  return (
    <section
      className="relative py-16 sm:py-24 md:py-32 overflow-hidden"
      style={{
        background: "linear-gradient(180deg, transparent 0%, hsl(var(--secondary) / 0.35) 30%, hsl(var(--secondary) / 0.45) 70%, transparent 100%)",
      }}
    >
      {/* Top edge: faint tonal divider */}
      <div
        className="absolute top-0 left-[10%] right-[10%] h-px"
        style={{ background: "linear-gradient(90deg, transparent, hsl(var(--border) / 0.25), transparent)" }}
      />

      {/* Subtle directional glow — warm, focused */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 50% 40% at 50% 45%, hsl(var(--primary) / 0.04), transparent)",
        }}
      />

      <div className="relative max-w-4xl mx-auto px-5 sm:px-6 text-center">
        {accent && (
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-hub text-[11px] uppercase tracking-[0.3em] text-primary/70 mb-3 sm:mb-4 block"
          >
            {accent}
          </motion.span>
        )}

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
          className="font-hub-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] text-foreground leading-[1.15] mb-5 sm:mb-7"
          style={{ textShadow: "0 1px 2px hsl(var(--foreground) / 0.04)" }}
        >
          {headline}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, type: "spring", stiffness: 80, damping: 18 }}
          className="font-body text-lg sm:text-xl text-muted-foreground/90 leading-[1.75] max-w-2xl mx-auto tracking-[-0.01em]"
        >
          {body}
        </motion.p>
      </div>

      {/* Bottom edge: faint tonal divider */}
      <div
        className="absolute bottom-0 left-[10%] right-[10%] h-px"
        style={{ background: "linear-gradient(90deg, transparent, hsl(var(--border) / 0.2), transparent)" }}
      />
    </section>
  );
};

export default FullWidthEmphasis;

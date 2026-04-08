import { motion } from "framer-motion";

interface PullQuoteProps {
  quote: string;
  attribution?: string;
}

const PullQuote = ({ quote, attribution }: PullQuoteProps) => {
  return (
    <section className="py-16 sm:py-24 md:py-32">
      <div className="max-w-3xl mx-auto px-5 sm:px-6">
        <motion.blockquote
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 80, damping: 20 }}
          className="relative text-center"
        >
          {/* Decorative quote mark */}
          <span
            className="absolute -top-8 left-1/2 -translate-x-1/2 font-hub-display text-[6rem] sm:text-[8rem] leading-none text-primary/[0.07] select-none pointer-events-none"
            aria-hidden
          >
            "
          </span>

          <p className="font-hub-display text-xl sm:text-2xl md:text-3xl lg:text-[2rem] text-foreground leading-[1.4] sm:leading-[1.45]">
            {quote}
          </p>

          {attribution && (
            <footer className="mt-6 sm:mt-8">
              <span className="font-body text-sm text-muted-foreground/70 tracking-wide">
                — {attribution}
              </span>
            </footer>
          )}

          {/* Thin accent rule */}
          <div className="mx-auto mt-8 sm:mt-10 w-12 h-[2px] rounded-full bg-primary/20" />
        </motion.blockquote>
      </div>
    </section>
  );
};

export default PullQuote;

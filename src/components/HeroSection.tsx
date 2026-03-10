import { motion } from "framer-motion";
import earthImage e from "@/assets/earth.png";
import Confetti from "./Confetti";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-32 overflow-hidden">
      <Confetti />

      <div className="container mx-auto px-6 flex flex-col items-center text-center relative z-10">
        {/* Earth globe — large, centered behind balloon */}
        <motion.img
          src={earthImage}
          alt="Earth globe"
          className="absolute top-[55%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] max-w-lg opacity-20 -z-10 animate-spin-slow"
        />

        {/* Balloon artwork — hero centerpiece */}
        <motion.img
          alt="2026 Global Pizza Party"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="w-full max-w-xl mx-auto animate-float relative z-10 drop-shadow-2xl"
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />

        {/* Typography block */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mt-6 space-y-0"
        >
          <h1 className="font-hub-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.95] tracking-tight">
            GLOBAL
          </h1>
          <p className="font-hub-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.95] tracking-tight">
            PIZZA
          </p>
          <p className="font-hub-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.95] tracking-tight">
            PARTY
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="font-hub-display text-4xl sm:text-5xl md:text-6xl text-primary mt-4 tracking-tight"
        >
          MAY 22 · 2026
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex flex-col sm:flex-row gap-4 mt-10"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center rounded-full bg-primary px-10 py-4 font-display font-bold text-primary-foreground text-lg hover:scale-105 transition-transform shadow-lg"
          >
            Find Your Party 🍕
          </a>
          <a
            href="#about"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-10 py-4 font-display font-bold text-secondary-foreground text-lg border-2 border-border hover:scale-105 transition-transform"
          >
            Learn More
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;

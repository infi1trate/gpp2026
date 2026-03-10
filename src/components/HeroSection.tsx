import { motion } from "framer-motion";
import earthImage from "@/assets/earth.png";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import Confetti from "./Confetti";

const HeroSection = () => {
  return (
    <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
      <Confetti />

      {/* Radial spotlight behind title */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 50% 40% at 50% 55%, hsla(199,78%,92%,0.45) 0%, transparent 100%)",
        }}
      />

      {/* Earth — visual base, centered beneath content */}
      <img
        src={earthImage}
        alt=""
        aria-hidden="true"
        className="absolute bottom-[-12%] left-1/2 -translate-x-1/2 w-[65vw] max-w-lg opacity-[0.18] animate-spin-slow pointer-events-none select-none"
      />

      <div className="container mx-auto px-6 flex flex-col items-center text-center relative z-10 -mt-2">
        {/* Balloon — tight overlap into lockup */}
        <motion.img
          alt="2026 Global Pizza Party"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="w-full max-w-xs md:max-w-sm mx-auto animate-float relative z-10 drop-shadow-2xl -mb-6"
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />

        {/* PizzaDAO presents lockup */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex items-center gap-2 mb-1"
        >
          <img
            src={pizzadaoLogo}
            alt="PizzaDAO"
            className="h-6 md:h-8 w-auto"
          />
          <span className="font-hub text-sm md:text-base text-primary-foreground/70 tracking-wider uppercase">
            presents
          </span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
        >
          <h1 className="font-hub-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-primary-foreground leading-[0.95] tracking-tight">
            GLOBAL
          </h1>
          <p className="font-hub-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-primary-foreground leading-[0.95] tracking-tight">
            PIZZA PARTY
          </p>
        </motion.div>

        {/* Date */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-primary mt-0.5 tracking-tight"
        >
          MAY 22 · 2026
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex flex-col sm:flex-row gap-4 mt-3"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center rounded-full bg-primary px-10 py-4 font-display font-bold text-primary-foreground text-lg hover:scale-105 transition-transform shadow-lg"
          >
            Find Your Party 🍕
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-10 py-4 font-display font-bold text-secondary-foreground text-lg border-2 border-border hover:scale-105 transition-transform"
          >
            Host a Party 🎉
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;

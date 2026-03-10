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
            "radial-gradient(ellipse 45% 35% at 50% 50%, hsla(199,78%,92%,0.5) 0%, transparent 100%)",
        }}
      />

      {/* Earth — bottom-left visual stage */}
      <img
        src={earthImage}
        alt=""
        aria-hidden="true"
        className="absolute bottom-[-10%] left-[-10%] w-[55vw] max-w-[600px] opacity-[0.18] animate-spin-slow pointer-events-none select-none"
      />

      <div className="flex flex-col items-center text-center relative z-10">
        {/* PizzaDAO presents eyebrow — above the truck */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center gap-2 mb-3"
        >
          <img
            src={pizzadaoLogo}
            alt="PizzaDAO"
            className="h-5 md:h-7 w-auto"
          />
          <span className="font-hub text-xs md:text-sm text-primary-foreground/70 tracking-[0.3em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Balloon truck — primary focal point, with gentle drift */}
        <motion.img
          alt="2026 Global Pizza Party"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="w-full max-w-[340px] md:max-w-[440px] mx-auto relative z-10 drop-shadow-2xl mb-[-16px] animate-truck-drift"
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />

        {/* Headline — single lockup, larger to balance truck */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
        >
          <h1 className="font-hub-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.82] tracking-tight">
            GLOBAL
            <br />
            PIZZA PARTY
          </h1>
        </motion.div>

        {/* Date */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-primary mt-1.5 tracking-tight"
        >
          MAY 22 · 2026
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex flex-col sm:flex-row gap-3 mt-4"
        >
          <a
            href="#cities"
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3.5 font-display font-bold text-primary-foreground text-base hover:scale-105 transition-transform shadow-lg"
          >
            Find Your Party 🍕
          </a>
          <a
            href="https://www.rsv.pizza/gpp"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-8 py-3.5 font-display font-bold text-secondary-foreground text-base border-2 border-border hover:scale-105 transition-transform"
          >
            Host a Party 🎉
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;

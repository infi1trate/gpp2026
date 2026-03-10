import { motion } from "framer-motion";
import { useState } from "react";
import earthImage from "@/assets/earth.png";
import pizzadaoLogo from "@/assets/pizzadao-logo.png";
import Confetti from "./Confetti";

/* Small pizza slices drifting from the balloon toward Earth */
const PIZZA_SLICES = Array.from({ length: 6 }, (_, i) => ({
  id: i,
  left: `${42 + Math.random() * 16}%`,
  delay: `${i * 1.8 + Math.random() * 2}s`,
  duration: `${7 + Math.random() * 5}s`,
  size: 14 + Math.random() * 10,
  swayDur: `${2.5 + Math.random() * 2}s`,
}));

const HeroSection = () => {
  return (
    <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* ── Background layer (z-0): clouds handled by FloatingClouds, confetti */}
      <Confetti />

      {/* Radial spotlight behind title */}
      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            "radial-gradient(ellipse 50% 40% at 52% 48%, hsla(199,78%,92%,0.55) 0%, transparent 100%)",
        }}
      />

      {/* ── Midground layer (z-[3]): Earth planet horizon */}
      <img
        src={earthImage}
        alt=""
        aria-hidden="true"
        className="absolute bottom-[-38%] left-1/2 -translate-x-[55%] w-[130vw] max-w-[1400px] opacity-[0.22] animate-spin-slow pointer-events-none select-none z-[3]"
      />

      {/* ── Midground layer (z-[4]): drifting pizza slices */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[4]" aria-hidden="true">
        {PIZZA_SLICES.map((s) => (
          <div
            key={s.id}
            className="absolute animate-pizzabox-fall"
            style={{
              left: s.left,
              animationDelay: s.delay,
              animationDuration: s.duration,
              top: "30%",
            }}
          >
            <div
              className="animate-pizzabox-sway"
              style={{ animationDuration: s.swayDur, fontSize: s.size }}
            >
              🍕
            </div>
          </div>
        ))}
      </div>

      {/* ── Foreground layer (z-[10]): truck, title, CTA */}
      <div className="flex flex-col items-center text-center relative z-[10] translate-x-[3%]">
        {/* PizzaDAO presents eyebrow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center gap-2 mb-2"
        >
          <img
            src={pizzadaoLogo}
            alt="PizzaDAO"
            className="h-5 md:h-7 w-auto"
          />
          <span className="font-hub text-xs md:text-sm text-primary-foreground/70 tracking-[0.35em] uppercase">
            presents
          </span>
        </motion.div>

        {/* Balloon truck — shifted right, larger, closer to title */}
        <motion.img
          alt="2026 Global Pizza Party"
          src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
          className="w-full max-w-[400px] md:max-w-[520px] lg:max-w-[560px] relative z-10 drop-shadow-2xl mb-[-24px] animate-truck-drift translate-x-[4%]"
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />

        {/* Headline — tighter lockup */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6 }}
        >
          <h1 className="font-hub-display text-primary-foreground leading-[0.72] mx-auto">
            <span className="block text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-[0.12em]">
              GLOBAL
            </span>
            <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] tracking-tight">
              PIZZA PARTY
            </span>
          </h1>
        </motion.div>

        {/* Date */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="font-hub-display text-2xl sm:text-3xl md:text-4xl text-primary mt-1 tracking-tight"
        >
          MAY 22 · 2026
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex flex-col sm:flex-row gap-3 mt-3"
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

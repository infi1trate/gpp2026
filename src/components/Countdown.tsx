import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const TARGET = new Date("2026-05-22T00:00:00").getTime();

const calcDays = () => Math.max(0, Math.ceil((TARGET - Date.now()) / (1000 * 60 * 60 * 24)));

const Countdown = () => {
  const [days, setDays] = useState(calcDays);

  useEffect(() => {
    // Check once per minute
    const id = setInterval(() => setDays(calcDays()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.7, duration: 0.6 }}
      className="font-hub text-sm sm:text-base md:text-lg tracking-[0.04em] mt-2.5"
      style={{ color: "hsl(var(--foreground) / 0.45)" }}
    >
      {days > 0
        ? `${days} day${days !== 1 ? "s" : ""} until the world eats together`
        : "The world is eating together — right now 🍕"}
    </motion.p>
  );
};

export default Countdown;

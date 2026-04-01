import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const TARGET = new Date("2026-05-22T00:00:00").getTime();
const calcDays = () => Math.max(0, Math.ceil((TARGET - Date.now()) / (1000 * 60 * 60 * 24)));

const Countdown = () => {
  const [days, setDays] = useState(calcDays);

  useEffect(() => {
    const id = setInterval(() => setDays(calcDays()), 60_000);
    return () => clearInterval(id);
  }, []);

  if (days <= 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.75, duration: 0.5 }}
      className="mt-2"
    >
      <span
        className="inline-block font-display font-semibold text-[0.75rem] sm:text-[0.85rem] md:text-[0.95rem] tracking-[0.12em] uppercase rounded-full px-3.5 py-1.5"
        style={{
          background: "hsla(0, 0%, 100%, 0.35)",
          color: "hsl(var(--foreground))",
          border: "1px solid hsla(0, 0%, 100%, 0.4)",
        }}
      >
        {days} days to go
      </span>
    </motion.div>
  );
};

export default Countdown;

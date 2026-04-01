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
    <motion.span
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.75, duration: 0.4 }}
      className="block font-display font-medium text-[0.65em] tracking-[0.08em] uppercase mt-1"
      style={{ color: "hsl(var(--foreground) / 0.7)" }}
    >
      {days} days to go
    </motion.span>
  );
};

export default Countdown;

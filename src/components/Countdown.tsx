import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

const TARGET = new Date("2026-05-22T00:00:00").getTime();
const calcDays = () => Math.max(0, Math.ceil((TARGET - Date.now()) / (1000 * 60 * 60 * 24)));

const Countdown = () => {
  const actualDays = calcDays();
  const [display, setDisplay] = useState(365);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || actualDays <= 0) return;
    started.current = true;

    const duration = 1800; // ms
    const start = performance.now();
    const from = 365;
    const to = actualDays;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (to - from) * eased);
      setDisplay(val);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [actualDays]);

  if (actualDays <= 0) return null;

  return (
    <motion.span
      initial={{ opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.75, duration: 0.4 }}
      className="block font-display font-medium text-[0.65em] tracking-[0.08em] uppercase mt-1"
      style={{ color: "hsl(var(--foreground) / 0.7)" }}
    >
      <span className="font-bold" style={{ fontSize: "1.1em" }}>{display}</span> days to go
    </motion.span>
  );
};

export default Countdown;

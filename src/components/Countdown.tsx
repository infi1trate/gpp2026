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
      className="block font-display font-semibold text-[0.85em] tracking-[0.1em] uppercase mt-1.5"
      style={{ color: "hsl(var(--foreground) / 0.82)" }}
    >
      <span
        className="font-extrabold tabular-nums inline-flex items-center justify-center"
        style={{
          fontSize: "1.25em",
          color: "hsl(var(--foreground))",
          background: "hsl(var(--card))",
          borderRadius: "8px",
          padding: "1px 10px",
          boxShadow: "0 1px 4px hsla(var(--foreground) / 0.1), 0 0 0 1px hsla(var(--foreground) / 0.06)",
        }}
      >
        {display}
      </span>{" "}
      days to go
    </motion.span>
  );
};

export default Countdown;

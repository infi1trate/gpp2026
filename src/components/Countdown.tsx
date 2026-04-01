import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const TARGET = new Date("2026-05-22T00:00:00").getTime();

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const calcTimeLeft = (): TimeLeft => {
  const diff = Math.max(0, TARGET - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const pad = (n: number) => String(n).padStart(2, "0");

const Countdown = () => {
  const [time, setTime] = useState<TimeLeft>(calcTimeLeft);

  useEffect(() => {
    const id = setInterval(() => setTime(calcTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const units: { key: keyof TimeLeft; label: string }[] = [
    { key: "days", label: "Days" },
    { key: "hours", label: "Hrs" },
    { key: "minutes", label: "Min" },
    { key: "seconds", label: "Sec" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.75, duration: 0.5 }}
      className="flex items-center gap-2 sm:gap-3 mt-5"
    >
      {units.map(({ key, label }, i) => (
        <div key={key} className="flex items-center gap-2 sm:gap-3">
          <div className="flex flex-col items-center">
            <span
              className="font-hub-display text-[1.6rem] sm:text-[2rem] md:text-[2.4rem] xl:text-[2.8rem] leading-none tracking-tight tabular-nums"
              style={{
                color: "hsl(var(--foreground))",
                textShadow: "0 2px 0 hsla(0,0%,100%,0.7), 0 3px 16px hsla(220,30%,10%,0.15)",
              }}
            >
              {key === "days" ? time[key] : pad(time[key])}
            </span>
            <span
              className="font-hub text-[9px] sm:text-[10px] tracking-[0.2em] uppercase mt-1"
              style={{ color: "hsl(var(--foreground) / 0.4)" }}
            >
              {label}
            </span>
          </div>
          {i < units.length - 1 && (
            <span
              className="font-hub-display text-[1.2rem] sm:text-[1.5rem] md:text-[1.8rem] xl:text-[2rem] leading-none -mt-3 opacity-25"
              style={{ color: "hsl(var(--foreground))" }}
            >
              :
            </span>
          )}
        </div>
      ))}
    </motion.div>
  );
};

export default Countdown;

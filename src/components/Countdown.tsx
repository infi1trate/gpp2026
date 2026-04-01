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
    { key: "hours", label: "Hours" },
    { key: "minutes", label: "Min" },
    { key: "seconds", label: "Sec" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.0, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20"
    >
      <div
        className="flex items-center gap-1 sm:gap-1.5 px-5 sm:px-8 py-3 sm:py-4 rounded-2xl"
        style={{
          background: "hsla(0, 0%, 100%, 0.45)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid hsla(0, 0%, 100%, 0.6)",
          boxShadow:
            "0 8px 32px hsla(220, 30%, 10%, 0.08), 0 2px 8px hsla(220, 30%, 10%, 0.04), inset 0 1px 0 hsla(0, 0%, 100%, 0.5)",
        }}
      >
        {/* Pizza emoji accent */}
        <span className="text-base sm:text-lg mr-1.5 sm:mr-3 opacity-80">🍕</span>

        {units.map(({ key, label }, i) => (
          <div key={key} className="flex items-center">
            <div className="flex flex-col items-center min-w-[2.4rem] sm:min-w-[3.2rem]">
              <span
                className="font-hub-display text-[1.25rem] sm:text-[1.6rem] md:text-[1.8rem] leading-none tracking-tight tabular-nums"
                style={{
                  color: "hsl(var(--foreground))",
                }}
              >
                {key === "days" ? time[key] : pad(time[key])}
              </span>
              <span
                className="font-hub text-[8px] sm:text-[9px] tracking-[0.18em] uppercase mt-1"
                style={{ color: "hsl(var(--foreground) / 0.4)" }}
              >
                {label}
              </span>
            </div>
            {i < units.length - 1 && (
              <span
                className="font-hub-display text-[0.9rem] sm:text-[1.1rem] leading-none opacity-20 mx-0.5 sm:mx-1 -mt-2.5"
                style={{ color: "hsl(var(--foreground))" }}
              >
                :
              </span>
            )}
          </div>
        ))}

        <span className="text-base sm:text-lg ml-1.5 sm:ml-3 opacity-80">🎉</span>
      </div>
    </motion.div>
  );
};

export default Countdown;

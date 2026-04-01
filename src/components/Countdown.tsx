import { useState, useEffect } from "react";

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
    <span
      className="font-display font-semibold text-[0.7em] tracking-[0.08em] uppercase"
      style={{ color: "hsla(0, 0%, 100%, 0.55)" }}
    >
      &nbsp;&nbsp;·&nbsp;&nbsp;{days} DAYS TO GO
    </span>
  );
};

export default Countdown;

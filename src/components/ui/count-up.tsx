import { useState, useEffect, useRef } from "react";

interface CountUpProps {
  target: number;
  duration?: number; // ms
}

/**
 * Animates a number from 0 to `target` over `duration` ms with ease-out.
 */
const CountUp: React.FC<CountUpProps> = ({ target, duration = 500 }) => {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (target <= 0) { setDisplay(0); return; }
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return <>{display.toLocaleString()}</>;
};

export { CountUp };

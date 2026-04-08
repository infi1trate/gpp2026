import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

const stats = [
  { target: 420, suffix: "+", label: "cities worldwide", color: "hsl(var(--primary))" },
  { target: 50, suffix: "K+", label: "attendees expected", color: "hsla(45, 95%, 57%, 1)" },
  { target: 6, suffix: "th", label: "annual party", color: "hsla(145, 55%, 45%, 1)" },
];

const AnimatedNumber = ({ target, suffix, inView }: { target: number; suffix: string; inView: boolean }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const duration = 800;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target]);
  return <>{count}{suffix}</>;
};

const StatsSection = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section className="py-20 sm:py-28 md:py-32">
      <div ref={ref} className="max-w-3xl mx-auto px-5 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-16 md:gap-20">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="flex flex-col items-center text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 100, damping: 18 }}
            >
              <span
                className="font-data-xl text-5xl sm:text-6xl md:text-7xl font-extrabold tabular-nums leading-none"
                style={{ color: stat.color }}
              >
                <AnimatedNumber target={stat.target} suffix={stat.suffix} inView={inView} />
              </span>
              <span className="font-body text-xs sm:text-sm text-muted-foreground mt-2 tracking-wide uppercase">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;

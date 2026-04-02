import { motion, useInView } from "framer-motion";
import { Globe, Users, CalendarHeart } from "lucide-react";
import { useRef, useEffect, useState } from "react";

const stats = [
  {
    target: 420,
    suffix: "+",
    label: "Cities Worldwide",
    icon: Globe,
    iconColor: "text-primary",
    numberColor: "text-primary",
    tint: "hsla(5, 85%, 50%, 0.06)",
    rotate: -1.5,
    yOffset: 0,
  },
  {
    target: 50,
    suffix: "K+",
    label: "Attendees Expected",
    icon: Users,
    iconColor: "text-accent-foreground",
    numberColor: "text-accent-foreground",
    tint: "hsla(45, 95%, 57%, 0.08)",
    rotate: 0.8,
    yOffset: -12,
  },
  {
    target: 6,
    suffix: "th",
    label: "Annual Party",
    icon: CalendarHeart,
    iconColor: "text-pizza-green",
    numberColor: "text-pizza-green",
    tint: "hsla(145, 55%, 45%, 0.06)",
    rotate: 1.2,
    yOffset: 0,
  },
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
    <section className="relative py-10 sm:py-14 md:py-18 overflow-hidden max-w-full">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Mobile: horizontal scroll rail | Desktop: 3-col grid */}
        <div
          ref={ref}
          className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible max-w-3xl md:mx-auto"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30, rotate: 0 }}
              whileInView={{ opacity: 1, y: window.innerWidth >= 768 ? stat.yOffset : 0, rotate: window.innerWidth >= 768 ? stat.rotate : 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, type: "spring", stiffness: 120, damping: 16 }}
              whileHover={{ scale: 1.04, y: (window.innerWidth >= 768 ? stat.yOffset : 0) - 4, boxShadow: "0 12px 36px hsla(220, 30%, 15%, 0.10), 0 2px 8px hsla(220, 30%, 15%, 0.04)" }}
              className="relative flex flex-col items-center text-center rounded-2xl px-6 sm:px-6 md:px-10 py-7 sm:py-7 cursor-default group transition-all duration-300 min-w-[70vw] sm:min-w-[44vw] md:min-w-0 snap-center shrink-0 md:shrink"
              style={{
                background: `linear-gradient(135deg, ${stat.tint}, hsla(0, 0%, 100%, 0.5))`,
                border: "1px solid hsl(var(--border) / 0.2)",
                boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 4px hsla(220, 30%, 15%, 0.02)",
              }}
            >
              <stat.icon className={`w-5 h-5 sm:w-5 sm:h-5 ${stat.iconColor} mb-2.5 opacity-70`} strokeWidth={2} />
              <span className={`font-hub-display text-4xl sm:text-4xl md:text-5xl lg:text-6xl ${stat.numberColor} leading-none transition-transform duration-300 group-hover:scale-[1.03]`}>
                <AnimatedNumber target={stat.target} suffix={stat.suffix} inView={inView} />
              </span>
              <span className="font-body text-[10px] sm:text-[11px] text-muted-foreground mt-2 font-medium tracking-wide uppercase opacity-70">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
        {/* Scroll hint dots — mobile only */}
        <div className="flex justify-center gap-1.5 mt-4 md:hidden">
          {stats.map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;

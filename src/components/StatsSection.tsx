import { motion } from "framer-motion";
import { Globe, Users, CalendarHeart } from "lucide-react";

const stats = [
  {
    number: "500+",
    label: "Cities Worldwide",
    icon: Globe,
    rotate: -4,
    bg: "bg-primary/15",
    iconColor: "text-primary",
    numberColor: "text-primary",
  },
  {
    number: "25K+",
    label: "Attendees Expected",
    icon: Users,
    rotate: 3,
    bg: "bg-accent/25",
    iconColor: "text-accent-foreground",
    numberColor: "text-accent-foreground",
  },
  {
    number: "6th",
    label: "Annual Party",
    icon: CalendarHeart,
    rotate: -2,
    bg: "bg-pizza-green/15",
    iconColor: "text-pizza-green",
    numberColor: "text-pizza-green",
  },
];

const StatsSection = () => {
  return (
    <section className="relative py-20 overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-8 md:gap-12 max-w-5xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: stat.rotate }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, type: "spring", stiffness: 100, damping: 12 }}
              whileHover={{ scale: 1.08, rotate: 0, y: -6 }}
              className={`relative flex flex-col items-center text-center rounded-3xl px-8 py-7 ${stat.bg} backdrop-blur-sm shadow-lg border border-card/40 cursor-default min-w-[160px]`}
            >
              {/* Floating icon badge */}
              <motion.div
                className={`absolute -top-5 flex items-center justify-center w-12 h-12 rounded-2xl bg-card shadow-md border border-border/30`}
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
              >
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} strokeWidth={2.2} />
              </motion.div>

              <span className={`font-hub-display text-5xl md:text-6xl ${stat.numberColor} mt-4 leading-none`}>
                {stat.number}
              </span>
              <span className="font-body text-sm text-muted-foreground mt-2 font-medium">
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

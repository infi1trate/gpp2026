import { motion } from "framer-motion";
import { Globe, Users, CalendarHeart } from "lucide-react";

const stats = [
  {
    number: "500+",
    label: "Cities Worldwide",
    icon: Globe,
    bg: "bg-primary/10",
    iconColor: "text-primary",
    numberColor: "text-primary",
  },
  {
    number: "25K+",
    label: "Attendees Expected",
    icon: Users,
    bg: "bg-accent/15",
    iconColor: "text-accent-foreground",
    numberColor: "text-accent-foreground",
  },
  {
    number: "6th",
    label: "Annual Party",
    icon: CalendarHeart,
    bg: "bg-pizza-green/10",
    iconColor: "text-pizza-green",
    numberColor: "text-pizza-green",
  },
];

const StatsSection = () => {
  return (
    <section className="relative py-10 md:py-12 overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="flex flex-col sm:flex-row flex-wrap justify-center items-stretch gap-4 md:gap-6 max-w-3xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 120, damping: 14 }}
              whileHover={{ scale: 1.04, y: -3 }}
              className="relative flex flex-col items-center text-center rounded-2xl px-8 py-6 cursor-default flex-1 min-w-[150px]"
              style={{
                background: "hsla(0, 0%, 100%, 0.45)",
                border: "1px solid hsl(var(--border) / 0.25)",
                boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 3px hsla(220, 30%, 15%, 0.03)",
              }}
            >
              <stat.icon className={`w-5 h-5 ${stat.iconColor} mb-2`} strokeWidth={2} />
              <span className={`font-hub-display text-4xl md:text-5xl ${stat.numberColor} leading-none`}>
                {stat.number}
              </span>
              <span className="font-body text-xs text-muted-foreground mt-1.5 font-medium">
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

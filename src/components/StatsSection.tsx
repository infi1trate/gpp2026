import { motion } from "framer-motion";
import { Globe, Users, CalendarHeart } from "lucide-react";

const stats = [
  { number: "500+", label: "Cities Worldwide", icon: Globe, rotate: "-3deg" },
  { number: "25K+", label: "Attendees Expected", icon: Users, rotate: "2deg" },
  { number: "6th", label: "Annual Party", icon: CalendarHeart, rotate: "-1deg" },
];

const StatsSection = () => {
  return (
    <section className="relative py-16 bg-background overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="flex flex-wrap justify-center gap-5 md:gap-8 max-w-4xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 24, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: stat.rotate }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, type: "spring", stiffness: 120 }}
              className="flex items-center gap-3 bg-card/80 backdrop-blur-sm rounded-full px-6 py-3.5 shadow-md border border-border/50 hover:scale-105 transition-transform cursor-default"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                <stat.icon className="w-5 h-5 text-primary" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col">
                <span className="font-hub-display text-2xl md:text-3xl text-foreground leading-none">
                  {stat.number}
                </span>
                <span className="font-body text-xs text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;

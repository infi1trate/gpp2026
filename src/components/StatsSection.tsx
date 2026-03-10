import { motion } from "framer-motion";

const stats = [
  { number: "500+", label: "Cities Worldwide", emoji: "🌍" },
  { number: "25K+", label: "Attendees Expected", emoji: "🎉" },
  { number: "6th", label: "Annual Party", emoji: "🍕" },
];

const StatsSection = () => {
  return (
    <section className="py-20 bg-primary">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center"
            >
              <div className="text-5xl mb-3">{stat.emoji}</div>
              <div className="font-hub-display text-5xl md:text-6xl text-primary-foreground leading-none">
                {stat.number}
              </div>
              <div className="font-body text-primary-foreground/70 text-lg mt-2">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;

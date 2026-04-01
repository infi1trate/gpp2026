import { motion } from "framer-motion";

const AboutSection = () => {
  return (
    <section id="about" className="py-14 sm:py-20 md:py-24 bg-secondary">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-secondary-foreground mb-4 sm:mb-6">
            Calling All Earthlings! 🌍
          </h2>
          <p className="font-body text-base sm:text-lg text-secondary-foreground/70 mb-4 sm:mb-6 leading-relaxed">
            You're invited to PizzaDAO's <strong>6th annual Global Pizza Party</strong> on Friday, May 22, 2026 
            in honor of Bitcoin Pizza Day.
          </p>
          <p className="font-body text-base sm:text-lg text-secondary-foreground/70 mb-4 sm:mb-6 leading-relaxed">
            It's been 16 years to the day since Bitcoin was first used to buy a real-world asset. 
            On May 22, 2010, Laszlo Hanyecz bought two pizzas for 10,000 BTC. Today, that's over $1B!
          </p>
          <p className="font-body text-base sm:text-lg text-secondary-foreground/70 leading-relaxed">
            We're expecting well over <strong>25,000 total attendees</strong> across more than 
            <strong> 500 cities</strong> worldwide. Come on out and pizza party with us!
          </p>

          <div className="grid grid-cols-3 gap-3 sm:gap-8 mt-8 sm:mt-12">
            {[
              { number: "500+", label: "Cities" },
              { number: "25K+", label: "Attendees" },
              { number: "6th", label: "Year" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1, type: "spring", stiffness: 120, damping: 16 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl p-4 sm:p-6 transition-all duration-300"
                style={{
                  background: "linear-gradient(135deg, hsla(0, 0%, 100%, 0.7), hsla(0, 0%, 100%, 0.5))",
                  border: "1px solid hsl(var(--border) / 0.2)",
                  boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 4px hsla(220, 30%, 15%, 0.02)",
                }}
              >
                <div className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-primary">{stat.number}</div>
                <div className="font-body text-xs sm:text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;

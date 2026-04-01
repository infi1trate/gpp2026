import { motion } from "framer-motion";

const AboutSection = () => {
  return (
    <section id="about" className="py-20 md:py-24 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-secondary-foreground mb-6">
            Calling All Earthlings! 🌍
          </h2>
          <p className="font-body text-lg text-secondary-foreground/70 mb-6 leading-relaxed">
            You're invited to PizzaDAO's <strong>6th annual Global Pizza Party</strong> on Friday, May 22, 2026 
            in honor of Bitcoin Pizza Day.
          </p>
          <p className="font-body text-lg text-secondary-foreground/70 mb-6 leading-relaxed">
            It's been 16 years to the day since Bitcoin was first used to buy a real-world asset. 
            On May 22, 2010, Laszlo Hanyecz bought two pizzas for 10,000 BTC. Today, that's over $1B!
          </p>
          <p className="font-body text-lg text-secondary-foreground/70 leading-relaxed">
            We're expecting well over <strong>25,000 total attendees</strong> across more than 
            <strong> 500 cities</strong> worldwide. Come on out and pizza party with us!
          </p>

          <div className="grid grid-cols-3 gap-8 mt-12">
            {[
              { number: "500+", label: "Cities" },
              { number: "25K+", label: "Attendees" },
              { number: "6th", label: "Year" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                className="bg-background rounded-2xl p-6"
              >
                <div className="font-display text-3xl md:text-4xl font-bold text-primary">{stat.number}</div>
                <div className="font-body text-sm text-muted-foreground mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;

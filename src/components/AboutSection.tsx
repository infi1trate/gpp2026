import { motion } from "framer-motion";
import EditorialSection from "./editorial/EditorialSection";

const AboutSection = () => {
  return (
    <EditorialSection align="left" width="medium" id="about" className="py-20 sm:py-28 md:py-36">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 100, damping: 18 }}
      >
        <div className="w-10 h-[2px] rounded-full bg-primary/30 mb-8" />

        <h2 className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-foreground mb-10 sm:mb-12 leading-[1.1]">
          Calling All Earthlings 🌍
        </h2>

        <div className="prose-editorial text-muted-foreground">
          <p>
            You're invited to PizzaDAO's <strong className="text-foreground/90">6th annual Global Pizza Party</strong> on 
            Friday, May 22, 2026 in honor of Bitcoin Pizza Day.
          </p>
          <p>
            It's been 16 years to the day since Bitcoin was first used to buy a real-world 
            asset. On May 22, 2010, Laszlo Hanyecz bought two pizzas for 10,000 BTC. 
            Today, that's over $1B.
          </p>
          <p>
            We're expecting well over <strong className="text-foreground/90">25,000 total attendees</strong> across 
            more than <strong className="text-foreground/90">500 cities</strong> worldwide. Come on out and pizza party with us.
          </p>
        </div>
      </motion.div>
    </EditorialSection>
  );
};

export default AboutSection;

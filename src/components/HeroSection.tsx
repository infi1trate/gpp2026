import { motion } from "framer-motion";
import earthImage from "@/assets/earth.png";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 overflow-hidden">

      <div className="container mx-auto px-6 flex flex-col items-center text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl relative">
          
          {/* Earth globe below-right and behind the food truck */}
          <motion.img
            src={earthImage}
            alt="Earth globe"
            className="absolute left-[5%] bottom-[-40%] w-[45%] max-w-xs -z-10 animate-spin-slow opacity-90"
          />

          <motion.img
            alt="2026 Global Pizza Party - Pizza characters riding a truck on a globe with a hot air balloon"
            className="w-full max-w-2xl mx-auto animate-float relative z-10"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }} src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png" />
          
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-8 space-y-2 text-left max-w-3xl mx-auto">
          
          <p className="font-hub-display text-6xl md:text-8xl lg:text-9xl text-primary leading-[0.9] tracking-tight">
            2026
          </p>
          <p className="font-hub-display text-6xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.9] tracking-tight">
            GLOBAL
          </p>
          <p className="font-hub-display text-6xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.9] tracking-tight">
            PIZZA
          </p>
          <p className="font-hub-display text-6xl md:text-8xl lg:text-9xl text-primary-foreground leading-[0.9] tracking-tight">
            PARTY
          </p>
          <p className="font-hub-display text-6xl md:text-8xl lg:text-9xl text-primary leading-[0.9] tracking-tight">
            MAY
          </p>
          <p className="font-hub-display text-6xl md:text-8xl lg:text-9xl text-primary leading-[0.9] tracking-tight">
            22
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 text-center">
            <a
              href="#cities"
              className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 font-display font-bold text-primary-foreground text-lg hover:opacity-90 transition-opacity">
              Find Your Party 🍕
            </a>
            <a
              href="#about"
              className="inline-flex items-center justify-center rounded-full bg-secondary px-8 py-3 font-display font-bold text-secondary-foreground text-lg border-2 border-foreground/10 hover:bg-secondary/80 transition-colors">
              Learn More
            </a>
          </div>
        </motion.div>
      </div>
    </section>);

};

export default HeroSection;
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-illustration.png";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 overflow-hidden">
      {/* Decorative clouds */}
      <div className="absolute top-24 left-10 w-20 h-10 bg-cloud rounded-full opacity-60 animate-cloud" />
      <div className="absolute top-40 right-20 w-32 h-14 bg-cloud rounded-full opacity-40 animate-cloud" style={{ animationDelay: "2s" }} />
      <div className="absolute top-60 left-1/4 w-16 h-8 bg-cloud rounded-full opacity-50 animate-cloud" style={{ animationDelay: "4s" }} />

      <div className="container mx-auto px-6 flex flex-col items-center text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl">
          
          <motion.img

            alt="2026 Global Pizza Party - Pizza characters riding a truck on a globe with a hot air balloon"
            className="w-full max-w-2xl mx-auto animate-float"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }} src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png" />
          
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-8 space-y-4">
          
          <p className="font-body text-lg md:text-xl text-foreground/80 max-w-xl mx-auto">
            The world's largest decentralized pizza party. Free pizza, global community, one epic day.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-6">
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
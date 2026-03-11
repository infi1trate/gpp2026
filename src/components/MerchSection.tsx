import { motion } from "framer-motion";
import { Pizza, ShoppingBag } from "lucide-react";
import pizzabox from "@/assets/pizzabox.png";

const MerchSection = () => {
  return (
    <section id="merch" className="relative py-24 overflow-hidden">
      {/* Warm background accent */}
      <div className="absolute inset-0 bg-primary/8 pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12">
          {/* Product illustration */}
          <motion.div
            initial={{ opacity: 0, x: -40, rotate: -5 }}
            whileInView={{ opacity: 1, x: 0, rotate: -3 }}
            viewport={{ once: true }}
            className="relative flex-shrink-0"
          >
            <div className="relative w-64 h-64 md:w-80 md:h-80">
              {/* Decorative circles */}
              <div className="absolute inset-0 rounded-full bg-accent/20 animate-pulse" />
              <div className="absolute inset-4 rounded-full bg-primary/10" />
              <img
                src={pizzabox}
                alt="Pizza merch"
                className="absolute inset-0 w-full h-full object-contain drop-shadow-2xl"
                style={{ animation: "float 4s ease-in-out infinite" }}
              />
            </div>

            {/* Floating price badge */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-2 -right-2 bg-accent rounded-2xl px-4 py-2 shadow-lg rotate-6"
            >
              <span className="font-hub-display text-lg text-accent-foreground">Limited!</span>
            </motion.div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center md:text-left"
          >
            <div className="flex items-center gap-2 justify-center md:justify-start mb-4">
              <Pizza className="w-5 h-5 text-primary" />
              <span className="font-hub text-xs uppercase tracking-widest text-primary font-medium">Merch Drop</span>
            </div>
            <h2 className="font-hub-display text-4xl md:text-5xl text-foreground mb-5 leading-tight">
              Pizza Should<br />Be Free
            </h2>
            <p className="font-body text-base text-muted-foreground mb-4 leading-relaxed max-w-lg">
              This isn't just a T-shirt. It's a limited-edition, pizza-fueled piece of
              <em> wearable philanthropy</em> that funds the next wave of global pizza mayhem.
            </p>
            <p className="font-body text-base text-muted-foreground mb-8 leading-relaxed max-w-lg">
              Every tee sold helps bring more cheese, crust, and community to cities around the world.
            </p>
            <a
              href="https://globalpizza.party/store"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-10 py-4 font-display font-bold text-lg text-primary-foreground hover:scale-105 transition-transform shadow-lg"
            >
              <ShoppingBag className="w-5 h-5" />
              Get Merch
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default MerchSection;

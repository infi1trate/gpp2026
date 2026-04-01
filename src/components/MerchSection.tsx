import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import pizzabox from "@/assets/pizzabox.png";

const MerchSection = () => {
  return (
    <section id="merch" className="relative py-14 sm:py-20 md:py-24 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0 rounded-2xl overflow-hidden transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, hsla(0, 0%, 100%, 0.6), hsla(0, 0%, 100%, 0.4))",
              border: "1px solid hsl(var(--border) / 0.2)",
              boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 4px hsla(220, 30%, 15%, 0.02)",
            }}
          >
            {/* Product artwork side */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative flex items-center justify-center p-8 sm:p-10 md:p-16 bg-primary/8"
            >
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-accent/15 blur-3xl scale-150" />
                <img
                  src={pizzabox}
                  alt="Pizza merch"
                  className="relative w-full max-w-[220px] sm:max-w-[280px] md:max-w-[320px] object-contain drop-shadow-2xl"
                  style={{ animation: "float 4s ease-in-out infinite" }}
                />
              </div>

              {/* Limited badge */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-6 right-6 sm:top-8 sm:right-8 bg-accent rounded-2xl px-4 sm:px-5 py-1.5 sm:py-2 shadow-lg rotate-6"
              >
                <span className="font-hub-display text-sm sm:text-base text-accent-foreground">Limited!</span>
              </motion.div>
            </motion.div>

            {/* Copy side */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="flex flex-col justify-center p-6 sm:p-10 md:p-16"
            >
              <span className="font-hub text-xs uppercase tracking-[0.2em] text-primary font-medium mb-3 sm:mb-4">Merch Drop</span>
              <h2 className="font-hub-display text-3xl sm:text-4xl md:text-5xl text-foreground mb-4 sm:mb-6 leading-[1.1]">
                Pizza Should<br />Be Free
              </h2>
              <p className="font-body text-sm sm:text-base text-muted-foreground mb-2 sm:mb-3 leading-relaxed">
                This isn't just a T-shirt. It's a limited-edition, pizza-fueled piece of
                <em> wearable philanthropy</em> that funds the next wave of global pizza mayhem.
              </p>
              <p className="font-body text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
                Every tee sold helps bring more cheese, crust, and community to cities around the world.
              </p>
              <a
                href="https://globalpizza.party/store"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 sm:px-10 py-3.5 sm:py-4 font-display font-bold text-base sm:text-lg text-primary-foreground hover:scale-105 transition-transform shadow-lg self-center sm:self-start w-full sm:w-auto"
              >
                <ShoppingBag className="w-5 h-5" />
                Get Merch
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MerchSection;

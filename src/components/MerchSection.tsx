import { motion } from "framer-motion";

const MerchSection = () => {
  return (
    <section id="merch" className="py-28 bg-primary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="font-hub-display text-5xl md:text-7xl text-primary-foreground mb-8">
            Pizza Should Be Free
          </h2>
          <p className="font-body text-lg text-primary-foreground/80 mb-4 leading-relaxed max-w-2xl mx-auto">
            This isn't just a T-shirt. It's a limited-edition, pizza-fueled piece of
            <em> wearable philanthropy</em> that funds the next wave of global pizza mayhem.
          </p>
          <p className="font-body text-lg text-primary-foreground/80 mb-10 leading-relaxed max-w-2xl mx-auto">
            Every tee sold helps bring more cheese, crust, and community to cities around the world.
          </p>
          <a
            href="https://globalpizza.party/store"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-12 py-4 font-display font-bold text-lg text-secondary-foreground hover:scale-105 transition-transform shadow-lg"
          >
            Get Merch →
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default MerchSection;

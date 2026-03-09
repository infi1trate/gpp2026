import { motion } from "framer-motion";

const MerchSection = () => {
  return (
    <section id="merch" className="py-24 bg-primary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="font-display text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
            Pizza Shud Be Free 🍕
          </h2>
          <p className="font-body text-lg text-primary-foreground/80 mb-4 leading-relaxed">
            This isn't just a T-shirt. It's a limited-edition, pizza-fueled piece of 
            <em> wearable philanthropy</em> that funds the next wave of global pizza mayhem.
          </p>
          <p className="font-body text-lg text-primary-foreground/80 mb-8 leading-relaxed">
            Every tee sold helps bring more cheese, crust, and community to cities around the world. 
            You're not just buying a shirt — you're helping power the most delicious decentralized movement in history.
          </p>
          <a
            href="https://globalpizza.party/store"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-secondary px-10 py-4 font-display font-bold text-lg text-secondary-foreground hover:opacity-90 transition-opacity"
          >
            Get Merch →
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default MerchSection;

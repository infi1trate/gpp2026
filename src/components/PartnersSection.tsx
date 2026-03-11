import { motion } from "framer-motion";
import { Handshake } from "lucide-react";

const partners = [
  { name: "Base", url: "https://www.base.org/" },
  { name: "Stand With Crypto", url: "https://www.standwithcrypto.org/" },
  { name: "World Pizza Champions", url: "https://www.worldpizzachampions.com/" },
  { name: "Brave", url: "https://www.brave.com/" },
  { name: "Aavegotchi", url: "https://www.aavegotchi.com/" },
  { name: "Bittrees", url: "#" },
];

const PartnersSection = () => {
  return (
    <section id="partners" className="py-24">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center gap-2 justify-center mb-4">
            <Handshake className="w-5 h-5 text-primary" />
            <span className="font-hub text-xs uppercase tracking-widest text-primary font-medium">Partners</span>
          </div>
          <h2 className="font-hub-display text-4xl md:text-5xl text-foreground">
            Our Partners
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {partners.map((partner, i) => (
            <motion.a
              key={partner.name}
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6, scale: 1.03 }}
              className="flex items-center justify-center bg-card/60 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-border/30 hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <span className="font-hub-display text-lg md:text-xl text-foreground/70 hover:text-foreground transition-colors text-center">
                {partner.name}
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;

import { motion } from "framer-motion";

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
    <section id="partners" className="py-28 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="font-hub-display text-4xl md:text-5xl text-secondary-foreground mb-14">
            Our Partners
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-5 max-w-4xl mx-auto">
            {partners.map((partner, i) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.06, y: -2 }}
                className="bg-background rounded-full px-8 py-4 font-display font-bold text-lg text-foreground/60 hover:text-foreground transition-colors shadow-sm border border-border/30"
              >
                {partner.name}
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PartnersSection;

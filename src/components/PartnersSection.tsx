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
    <section id="partners" className="py-24 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="font-display text-3xl md:text-4xl font-bold text-secondary-foreground mb-12">
            Our Partners
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-10 max-w-3xl mx-auto">
            {partners.map((partner) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.08 }}
                className="bg-background rounded-2xl px-8 py-5 font-display font-bold text-lg text-foreground/60 hover:text-foreground transition-colors shadow-sm"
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

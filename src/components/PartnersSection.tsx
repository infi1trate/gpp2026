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
          className="text-center mb-14"
        >
          <div className="flex items-center gap-2 justify-center mb-3">
            <Handshake className="w-5 h-5 text-primary" />
            <span className="font-hub text-xs uppercase tracking-[0.2em] text-primary font-medium">Partners</span>
          </div>
          <h2 className="font-hub-display text-4xl md:text-5xl text-foreground">
            Our Partners
          </h2>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-border/30 rounded-2xl overflow-hidden border border-border/30">
            {partners.map((partner, i) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center justify-center bg-card/70 backdrop-blur-sm p-8 md:p-10 hover:bg-card transition-colors group"
              >
                <span className="font-hub-display text-lg md:text-xl text-foreground/50 group-hover:text-foreground transition-colors text-center">
                  {partner.name}
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;

import { motion } from "framer-motion";

import baseLogo from "@/assets/partners/base-logo.png";
import braveLogo from "@/assets/partners/brave-logo.png";
import aavegotchiLogo from "@/assets/partners/aavegotchi-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ethereumLogo from "@/assets/partners/ethereum-logo.png";
import chainlinkLogo from "@/assets/partners/chainlink-logo.png";
import polygonLogo from "@/assets/partners/polygon-logo.png";
import optimismLogo from "@/assets/partners/optimism-logo.png";

const partners = [
  { name: "Base", logo: baseLogo, url: "https://www.base.org/" },
  { name: "Brave", logo: braveLogo, url: "https://www.brave.com/" },
  { name: "Aavegotchi", logo: aavegotchiLogo, url: "https://www.aavegotchi.com/" },
  { name: "Stand With Crypto", logo: standwithcryptoLogo, url: "https://www.standwithcrypto.org/" },
  { name: "Ethereum", logo: ethereumLogo, url: "https://ethereum.org/" },
  { name: "Chainlink", logo: chainlinkLogo, url: "https://chain.link/" },
  { name: "Polygon", logo: polygonLogo, url: "https://polygon.technology/" },
  { name: "Optimism", logo: optimismLogo, url: "https://www.optimism.io/" },
];

const PartnersSection = () => {
  return (
    <section id="partners" className="py-16 md:py-20">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="font-hub text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
            In collaboration with
          </span>
          <h2 className="font-hub-display text-3xl md:text-4xl text-foreground">
            Our Partners
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto rounded-3xl p-8 md:p-12"
          style={{
            background: "hsla(0, 0%, 100%, 0.45)",
            border: "1px solid hsl(var(--border) / 0.2)",
            boxShadow:
              "0 4px 24px hsla(220, 30%, 15%, 0.04), 0 1px 3px hsla(220, 30%, 15%, 0.02)",
          }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {partners.map((partner, i) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3, scale: 1.03 }}
                className="flex items-center justify-center rounded-2xl p-5 md:p-6 transition-all duration-300 group"
                style={{
                  background: "hsla(0, 0%, 100%, 0.6)",
                  border: "1px solid hsl(var(--border) / 0.15)",
                  boxShadow: "0 1px 4px hsla(220, 30%, 15%, 0.03)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 6px 20px hsla(220, 30%, 15%, 0.08), 0 2px 6px hsla(220, 30%, 15%, 0.04)";
                  e.currentTarget.style.borderColor = "hsl(var(--border) / 0.3)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 1px 4px hsla(220, 30%, 15%, 0.03)";
                  e.currentTarget.style.borderColor = "hsl(var(--border) / 0.15)";
                }}
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="h-10 md:h-12 w-auto max-w-full object-contain opacity-[0.55] group-hover:opacity-100 transition-opacity duration-300"
                />
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PartnersSection;

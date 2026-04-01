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
          className="max-w-4xl mx-auto rounded-3xl px-8 md:px-12 py-10 md:py-12"
          style={{
            background: "hsla(0, 0%, 100%, 0.4)",
            border: "1px solid hsl(var(--border) / 0.25)",
            boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 3px hsla(220, 30%, 15%, 0.03)",
          }}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-8 md:gap-x-14 md:gap-y-10">
            {partners.map((partner, i) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ scale: 1.08, y: -2 }}
                className="flex items-center justify-center group"
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="h-10 md:h-14 w-auto object-contain grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-90 transition-all duration-300"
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

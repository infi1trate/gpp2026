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
    <section id="partners" className="py-16 sm:py-20 md:py-24">
      <div className="container mx-auto px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14"
        >
          <span className="font-hub text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 sm:mb-3 block">
            In collaboration with
          </span>
          <h2 className="font-hub-display text-2xl sm:text-3xl md:text-[2.5rem] text-foreground">
            Our Partners
          </h2>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 md:gap-6">
            {partners.map((partner, i) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, type: "spring", stiffness: 120, damping: 16 }}
                whileHover={{ y: -4, scale: 1.03 }}
                className="flex flex-col items-center justify-center rounded-2xl p-5 sm:p-6 md:p-8 aspect-[4/3] transition-all duration-300 group cursor-pointer min-h-[120px] sm:min-h-[100px]"
                style={{
                  background: "linear-gradient(135deg, hsla(0, 0%, 100%, 0.7), hsla(0, 0%, 100%, 0.5))",
                  border: "1px solid hsl(var(--border) / 0.2)",
                  boxShadow: "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 4px hsla(220, 30%, 15%, 0.02)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 12px 36px hsla(220, 30%, 15%, 0.10), 0 2px 8px hsla(220, 30%, 15%, 0.04)";
                  e.currentTarget.style.borderColor = "hsl(var(--border) / 0.35)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow =
                    "0 4px 20px hsla(220, 30%, 15%, 0.05), 0 1px 4px hsla(220, 30%, 15%, 0.02)";
                  e.currentTarget.style.borderColor = "hsl(var(--border) / 0.2)";
                }}
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
                  className="h-14 sm:h-14 md:h-18 lg:h-20 w-auto max-w-[85%] object-contain opacity-90 group-hover:opacity-100 transition-all duration-300 group-hover:scale-105"
                />
                <span className="font-hub text-[10px] sm:text-[10px] uppercase tracking-[0.15em] text-muted-foreground/60 sm:text-muted-foreground/0 group-hover:text-muted-foreground/70 transition-all duration-300 mt-2.5 sm:mt-3">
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

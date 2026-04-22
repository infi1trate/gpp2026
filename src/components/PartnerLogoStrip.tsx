import { useState } from "react";

import braveLogo from "@/assets/partners/brave-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ownthedogeLogo from "@/assets/partners/ownthedoge-logo.png";
import worldPizzaChampionsLogo from "@/assets/partners/worldpizzachampions-logo.png";
import ethconfLogo from "@/assets/partners/ethconf-logo.png";

const partners = [
  { name: "Brave", logo: braveLogo },
  { name: "Stand With Crypto", logo: standwithcryptoLogo },
  { name: "Own The Doge", logo: ownthedogeLogo },
  { name: "World Pizza Champions", logo: worldPizzaChampionsLogo },
  { name: "ETHConf", logo: ethconfLogo },
];

const PartnerLogoStrip = () => {
  const [paused, setPaused] = useState(false);

  const logoRow = partners.map((p, i) => (
    <div
      key={`${p.name}-${i}`}
      className="flex h-16 md:h-20 min-w-[5.5rem] md:min-w-[6.75rem] items-center justify-center shrink-0 overflow-visible"
    >
      <img
        src={p.logo}
        alt={p.name}
        loading="lazy"
        width={512}
        height={512}
        className="max-h-full w-auto object-contain grayscale opacity-40 hover:grayscale-0 hover:opacity-90 transition-all duration-300 scale-[1.15]"
      />
    </div>
  ));

  return (
    <div className="flex flex-col gap-2 mt-8 w-full max-w-[560px]">
      <span
        className="text-[9px] font-hub tracking-[0.2em] uppercase"
        style={{ color: "hsl(var(--foreground) / 0.4)" }}
      >
        In collaboration with
      </span>
      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >

        <div
          className="flex items-center gap-8 animate-marquee"
          style={{
            animationPlayState: paused ? "paused" : "running",
            animationDuration: "20s",
            width: "max-content",
          }}
        >
          {logoRow}
          {logoRow}
        </div>
      </div>
    </div>
  );
};

export default PartnerLogoStrip;

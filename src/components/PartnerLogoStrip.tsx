import { useState } from "react";

import baseLogo from "@/assets/partners/base-logo.png";
import braveLogo from "@/assets/partners/brave-logo.png";
import aavegotchiLogo from "@/assets/partners/aavegotchi-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ethereumLogo from "@/assets/partners/ethereum-logo.png";
import chainlinkLogo from "@/assets/partners/chainlink-logo.png";
import polygonLogo from "@/assets/partners/polygon-logo.png";
import optimismLogo from "@/assets/partners/optimism-logo.png";

const partners = [
  { name: "Base", logo: baseLogo },
  { name: "Brave", logo: braveLogo },
  { name: "Aavegotchi", logo: aavegotchiLogo },
  { name: "Stand With Crypto", logo: standwithcryptoLogo },
  { name: "Ethereum", logo: ethereumLogo },
  { name: "Chainlink", logo: chainlinkLogo },
  { name: "Polygon", logo: polygonLogo },
  { name: "Optimism", logo: optimismLogo },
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
        style={{ color: "hsl(var(--foreground) / 0.2)" }}
      >
        In collaboration with
      </span>
      <div
        className="relative overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Edge fades */}
        <div
          className="absolute left-0 top-0 bottom-0 w-6 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, hsl(var(--background)), transparent)" }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-6 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to left, hsl(var(--background)), transparent)" }}
        />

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

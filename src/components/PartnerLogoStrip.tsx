import { useState } from "react";

import braveLogo from "@/assets/partners/brave-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ownthedogeLogo from "@/assets/partners/ownthedoge-logo.png";
import worldPizzaChampionsLogo from "@/assets/partners/worldpizzachampions-logo.png";
import ensLogo from "@/assets/partners/ens-logo.png";
import ethconfLogo from "@/assets/partners/ethconf-logo.png";
import digitalSpendersClubLogo from "@/assets/partners/digitalspendersclub-logo.png";

// Per-logo optical sizing.
// `heightScale` normalizes visual weight: tall/square marks render shorter,
// wide wordmarks render taller, so all logos read at the same x-height.
// `widthRem` is the slot width (height * trimmed-aspect, rounded for rhythm).
const partners = [
  { name: "Brave", logo: braveLogo, heightScale: 0.7, widthRem: 9 },             // wide icon+wordmark, aspect ~3.2
  { name: "Stand With Crypto", logo: standwithcryptoLogo, heightScale: 0.7, widthRem: 8.5 }, // wide wordmark, aspect ~2.84
  { name: "Own The Doge", logo: ownthedogeLogo, heightScale: 0.55, widthRem: 11 },           // very wide wordmark, aspect ~6.12
  { name: "World Pizza Champions", logo: worldPizzaChampionsLogo, heightScale: 1.0, widthRem: 6.5 }, // crest, aspect ~1.5
  { name: "ENS", logo: ensLogo, heightScale: 0.85, widthRem: 6 },                // icon+wordmark, aspect ~2.4
  { name: "ETHConf", logo: ethconfLogo, heightScale: 0.75, widthRem: 7.5 },
  { name: "Digital Spenders Club", logo: digitalSpendersClubLogo, heightScale: 0.95, widthRem: 9 },
];

const PartnerLogoStrip = () => {
  const [paused, setPaused] = useState(false);

  const logoRow = partners.map((p, i) => (
    <div
      key={`${p.name}-${i}`}
      className="flex h-16 md:h-20 items-center justify-center shrink-0 overflow-visible"
      style={{ width: `${p.widthRem}rem` }}
    >
      <img
        src={p.logo}
        alt={p.name}
        loading="lazy"
        width={512}
        height={512}
        className="w-auto object-contain grayscale opacity-40 hover:grayscale-0 hover:opacity-90 transition-all duration-300"
        style={{ maxHeight: `${p.heightScale * 100}%` }}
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
          className="flex items-center gap-6 animate-marquee"
          style={{
            animationPlayState: paused ? "paused" : "running",
            animationDuration: "28s",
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

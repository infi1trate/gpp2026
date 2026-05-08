import { useState } from "react";
import { Link } from "react-router-dom";
import { trackSponsorClick } from "@/lib/analytics";

import braveLogo from "@/assets/partners/brave-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ownthedogeLogo from "@/assets/partners/ownthedoge-logo.png";
import worldPizzaChampionsLogo from "@/assets/partners/worldpizzachampions-logo.png";
import ensLogo from "@/assets/partners/ens-logo.png";
import ethconfLogo from "@/assets/partners/ethconf-logo.png";
import digitalSpendersClubLogo from "@/assets/partners/digitalspendersclub-logo.png";
import onchainMediaLogo from "@/assets/partners/onchainmedia-logo.png";

// Per-logo optical sizing.
// `heightScale` normalizes visual weight: tall/square marks render shorter,
// wide wordmarks render taller, so all logos read at the same x-height.
// `widthRem` is the slot width (height * trimmed-aspect, rounded for rhythm).
const partners = [
  { name: "Brave", slug: "brave", logo: braveLogo, heightScale: 0.7, widthRem: 9 },
  { name: "Stand With Crypto", slug: "stand-with-crypto", logo: standwithcryptoLogo, heightScale: 0.7, widthRem: 8.5 },
  { name: "Own The Doge", slug: "own-the-doge", logo: ownthedogeLogo, heightScale: 0.55, widthRem: 11 },
  { name: "World Pizza Champions", slug: "world-pizza-champions", logo: worldPizzaChampionsLogo, heightScale: 1.0, widthRem: 6.5 },
  { name: "ENS", slug: "ens", logo: ensLogo, heightScale: 0.85, widthRem: 6 },
  { name: "ETHConf", slug: "ethconf", logo: ethconfLogo, heightScale: 0.75, widthRem: 7.5 },
  { name: "Digital Spenders Club", slug: "digital-spenders-club", logo: digitalSpendersClubLogo, heightScale: 0.95, widthRem: 9 },
  { name: "Onchain Media", slug: "onchain-media", logo: onchainMediaLogo, heightScale: 1.0, widthRem: 10.4 },
];

const PartnerLogoStrip = () => {
  const [paused, setPaused] = useState(false);

  const logoRow = partners.map((p, i) => (
    <Link
      key={`${p.name}-${i}`}
      to={`/partners/${p.slug}`}
      onClick={() => trackSponsorClick(p.slug, { source: "logo_strip", name: p.name })}
      aria-label={p.name}
      title={p.name}
      className="flex h-16 md:h-20 items-center justify-center shrink-0 overflow-visible focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 rounded-lg"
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
    </Link>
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

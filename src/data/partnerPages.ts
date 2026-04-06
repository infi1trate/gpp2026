import baseLogo from "@/assets/partners/base-logo.png";
import braveLogo from "@/assets/partners/brave-logo.png";
import aavegotchiLogo from "@/assets/partners/aavegotchi-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ethereumLogo from "@/assets/partners/ethereum-logo.png";
import chainlinkLogo from "@/assets/partners/chainlink-logo.png";
import polygonLogo from "@/assets/partners/polygon-logo.png";
import optimismLogo from "@/assets/partners/optimism-logo.png";
import coinbaseLogo from "@/assets/partners/coinbase-logo.png";

export interface PartnerPageData {
  slug: string;
  name: string;
  url: string;
  logo: string;
  featured?: boolean;
  brandColor: string;
  heroSubhead: string;
  whyThisPartner: string;
  partnerStory: string;
  whyItMatters: string;
  culturalAlignment: string;
}

export const partnerPages: PartnerPageData[] = [
  {
    slug: "base",
    name: "Base",
    url: "https://www.base.org/",
    logo: baseLogo,
    featured: true,
    brandColor: "220, 80%, 55%",
    heroSubhead: "Building onchain foundations for real-world gathering.",
    whyThisPartner:
      "The future of the internet is not just about technology. **It is about people showing up for each other.** When PizzaDAO looked for a partner that understood this deeply, Base was a natural fit.\n\nBase believes onchain tools should make it easier for communities to organize, create, and celebrate together. Their commitment to **accessibility and low-cost transactions** means the tools we build can be used by hosts everywhere, not just early adopters in tech hubs.\n\n*What this unlocks:* Infrastructure that serves grassroots coordination at a truly global scale.",
    partnerStory:
      "Base is a Layer 2 network built by Coinbase with a mission to bring the next billion people onchain. Rather than chasing hype, Base has focused on making blockchain **practical**: low fees, fast transactions, and a developer ecosystem that prioritizes real utility.\n\nSince launching, Base has become one of the most active networks in the Ethereum ecosystem, attracting builders who care about making useful things.\n\nWhat makes Base distinctive is a simple belief: **crypto should disappear into the background.** The best onchain experiences are the ones where users do not even realize they are on a blockchain. That philosophy aligns deeply with how PizzaDAO thinks about events. The technology enables the experience. It never becomes the experience.",
    whyItMatters:
      "Base's partnership has helped PizzaDAO explore how **onchain coordination tools can support hundreds of independent hosts** across dozens of countries.\n\nFrom proof-of-attendance tokens to transparent fund distribution, Base's infrastructure makes it possible to run a decentralized global event with real accountability. Their ecosystem has also introduced entirely new communities to PizzaDAO.\n\n*Why we care:* When the infrastructure works for everyone, the party can happen anywhere.",
    culturalAlignment:
      "Both PizzaDAO and Base believe that **the most meaningful technology brings people together in the physical world.** Openness, accessibility, and building for everyone are values that run through both organizations.\n\nBase's ethos of building in the open mirrors PizzaDAO's transparent, community-first approach to organizing the Global Pizza Party.",
  },
  {
    slug: "brave",
    name: "Brave",
    url: "https://www.brave.com/",
    logo: braveLogo,
    brandColor: "14, 90%, 55%",
    heroSubhead: "Protecting privacy while connecting communities.",
    whyThisPartner:
      "Brave has always stood for a simple idea: **the internet should work for people, not against them.** PizzaDAO partnered with Brave because their vision of a user-first internet aligns with the spirit of what we are building.\n\nTens of millions of people use Brave because they care about privacy, fairness, and a better web. These are exactly the people who already believe in the values that drive our movement.\n\n*Why this matters:* When your partners share your values, the collaboration feels effortless.",
    partnerStory:
      "Brave is a privacy-focused web browser that blocks trackers and ads by default. Founded by **Brendan Eich**, the creator of JavaScript and co-founder of Mozilla, Brave represents a fundamental rethinking of how the web should work.\n\nBeyond the browser, Brave has built a full ecosystem: a privacy-preserving search engine, a crypto wallet, and tools for creators. Their approach is rooted in one conviction: **users should control their own data and attention.**\n\nWith over 60 million monthly active users, Brave has proven that there is real, sustained demand for an internet that respects its users.",
    whyItMatters:
      "Brave's partnership connected PizzaDAO with a **global audience of privacy-conscious, tech-savvy people** who care about building a better internet.\n\nTheir platform provided visibility for the Global Pizza Party across a user base that already values decentralization and community ownership. Brave's support also reinforced something important: crypto-native companies can participate in real-world community events in deeply meaningful ways.\n\n*What this unlocks:* Reach into communities that care about the same things we do.",
    culturalAlignment:
      "PizzaDAO and Brave share a belief in **user sovereignty and open access.** Both reject the idea that people should trade their privacy or autonomy for community and connection.\n\nBrave's commitment to transparency and user empowerment mirrors PizzaDAO's approach to organizing events that are free, open, and community-driven.",
  },
  {
    slug: "aavegotchi",
    name: "Aavegotchi",
    url: "https://www.aavegotchi.com/",
    logo: aavegotchiLogo,
    brandColor: "280, 70%, 55%",
    heroSubhead: "Where DeFi meets play, and play meets pizza.",
    whyThisPartner:
      "Aavegotchi brings something rare to crypto: **genuine playfulness with real substance underneath.** PizzaDAO partnered with them because they understand that community is built through shared experiences, not shared investments.\n\nTheir community is known for being one of the most engaged in all of crypto. They have shown up for PizzaDAO events with the kind of energy and enthusiasm that makes the Global Pizza Party feel alive.\n\n*Why we care:* Play is not a feature. It is a philosophy.",
    partnerStory:
      "Aavegotchi is a gaming protocol that combines DeFi yield with collectible digital pets called Gotchis. Each Gotchi is backed by real yield-bearing assets, creating **a unique blend of gaming and decentralized finance.**\n\nWhat started as an experiment has grown into a vibrant ecosystem with its own virtual world, the Gotchiverse, and a passionate global community.\n\nWhat makes Aavegotchi special is their commitment to **community governance and playful culture.** Major decisions are made through community votes. The project's tone has always been irreverent, inclusive, and fun. They have proven that serious technology and genuine fun are not mutually exclusive.",
    whyItMatters:
      "Aavegotchi's partnership brought **a highly engaged gaming community** into the PizzaDAO ecosystem. Their experience with gamified engagement has influenced how PizzaDAO thinks about making participation more rewarding and interactive.\n\nThe Aavegotchi community has been among the most enthusiastic participants in Global Pizza Party events, bringing energy and creativity to celebrations around the world.\n\n*What this unlocks:* A model for community engagement that feels like play, not obligation.",
    culturalAlignment:
      "Both PizzaDAO and Aavegotchi believe that **the best communities are built on genuine fun and shared ownership.** Playfulness is not a marketing strategy for either organization. It is a core value.\n\nBoth communities prioritize accessibility, inclusivity, and the idea that crypto culture should be welcoming to everyone.",
  },
  {
    slug: "stand-with-crypto",
    name: "Stand With Crypto",
    url: "https://www.standwithcrypto.org/",
    logo: standwithcryptoLogo,
    featured: true,
    brandColor: "210, 75%, 50%",
    heroSubhead: "Advocating for the right to build, share, and gather.",
    whyThisPartner:
      "Stand With Crypto represents something important: **the idea that people who believe in cryptocurrency have a voice.** PizzaDAO partnered with them because the freedom to organize, create, and share is fundamental to everything we do.\n\nWithout supportive policy environments, community events like the Global Pizza Party face unnecessary barriers. Stand With Crypto's grassroots approach to advocacy mirrors PizzaDAO's own model of decentralized action.\n\n*Why this matters:* The right to gather freely is never guaranteed. It must be protected.",
    partnerStory:
      "Stand With Crypto is a nonprofit advocacy organization that mobilizes the crypto community to **engage with policymakers and advocate for sensible regulation.** Launched in 2023, it has quickly become one of the largest grassroots movements in the space, with over a million supporters.\n\nThe organization takes a **pragmatic, nonpartisan approach.** Rather than opposing regulation entirely, they advocate for clear, fair rules that protect consumers while allowing innovation to continue.\n\nTheir focus on education and civic engagement has helped shift the broader conversation around crypto from fear to understanding.",
    whyItMatters:
      "Stand With Crypto's partnership connected PizzaDAO's community celebrations with the broader conversation about **why crypto matters in everyday life.**\n\nBy supporting the Global Pizza Party, they demonstrate that the crypto community is about real people gathering, sharing meals, and building relationships. Their advocacy work helps protect the very conditions that make decentralized community organizing possible.\n\n*What this unlocks:* A policy environment where communities can organize freely.",
    culturalAlignment:
      "PizzaDAO and Stand With Crypto both believe in **the power of grassroots action.** Both are driven by the conviction that ordinary people, when they come together around shared values, can shape the future.\n\nOpenness, education, and civic participation are central to both missions.",
  },
  {
    slug: "ethereum",
    name: "Ethereum",
    url: "https://ethereum.org/",
    logo: ethereumLogo,
    brandColor: "231, 50%, 48%",
    heroSubhead: "The foundation everything is built on.",
    whyThisPartner:
      "Ethereum is where the story of PizzaDAO begins. Bitcoin Pizza Day celebrates the first real-world Bitcoin transaction, but **PizzaDAO itself was born on Ethereum**, using its smart contracts, its community infrastructure, and its culture of open experimentation.\n\nEthereum is not just a technology partner. It is the soil the entire movement grew from.\n\n*Why this matters:* Some partnerships are not chosen. They are inherited. This is one of them.",
    partnerStory:
      "Ethereum is the decentralized computing platform that **introduced smart contracts to the world.** Since 2015, it has become the foundation for much of the crypto ecosystem: decentralized finance, digital art, community coordination tools, and more.\n\nWhat makes Ethereum remarkable is not just its technology but its culture. The community has consistently prioritized **public goods, open-source development, and inclusive governance.** Major upgrades are debated openly. The ecosystem supports extraordinary diversity.\n\nEthereum's transition to proof-of-stake demonstrated that even the most fundamental aspects of a protocol can evolve through community consensus.",
    whyItMatters:
      "Ethereum's infrastructure makes PizzaDAO possible in the most literal sense. **The smart contracts, the NFTs, the governance tools** that let the community make decisions together all run on Ethereum.\n\nBeyond the technical foundation, Ethereum's global community has been a constant source of energy, ideas, and participants for the Global Pizza Party.\n\n*Why we care:* Without Ethereum, there is no PizzaDAO. It is that simple.",
    culturalAlignment:
      "PizzaDAO and Ethereum share a deep commitment to **decentralization as a means of empowering individuals and communities.** Both believe that the most important systems should be open, transparent, and owned by their participants.\n\nThe Ethereum community's emphasis on public goods and collective stewardship is reflected in PizzaDAO's model of community-funded, community-organized global events.",
  },
  {
    slug: "chainlink",
    name: "Chainlink",
    url: "https://chain.link/",
    logo: chainlinkLogo,
    brandColor: "220, 80%, 52%",
    heroSubhead: "Connecting the real world to the onchain world.",
    whyThisPartner:
      "Chainlink solves one of the hardest problems in blockchain: **getting reliable real-world data into smart contracts.** PizzaDAO partnered with Chainlink because their mission of connecting onchain and offchain worlds mirrors what we do every day.\n\nWe take an onchain community and turn it into real-world gatherings with real food and real human connection. Chainlink does the same thing, just with data.\n\n*Why this matters:* The bridge between digital and physical is where the magic happens.",
    partnerStory:
      "Chainlink is a decentralized oracle network that provides **reliable, tamper-proof data feeds** to smart contracts across multiple blockchains. By solving the oracle problem, Chainlink has become essential infrastructure for DeFi, insurance, gaming, and countless other applications.\n\nFounded by Sergey Nazarov and Steve Ellis, Chainlink has grown into one of the most widely adopted protocols in crypto, securing billions of dollars in value.\n\nTheir approach emphasizes **reliability, security, and the conviction that blockchain technology is most valuable when it connects meaningfully to the real world.**",
    whyItMatters:
      "Chainlink's partnership has reinforced PizzaDAO's ability to think about how **onchain tools can verify and coordinate real-world events.** Their expertise in connecting digital systems to physical outcomes has influenced how we approach event verification and transparent resource allocation.\n\nChainlink's global community has also been an active participant in Pizza Party events around the world.\n\n*What this unlocks:* A model for verifiable, real-world impact driven by onchain coordination.",
    culturalAlignment:
      "Both PizzaDAO and Chainlink are fundamentally about **connection.** Chainlink connects data to contracts. PizzaDAO connects people to each other.\n\nBoth believe that the value of blockchain technology is ultimately measured by its real-world impact. Reliability, transparency, and building infrastructure that serves everyone are shared values.",
  },
  {
    slug: "polygon",
    name: "Polygon",
    url: "https://polygon.technology/",
    logo: polygonLogo,
    brandColor: "268, 80%, 55%",
    heroSubhead: "Scaling community to every corner of the world.",
    whyThisPartner:
      "Polygon's mission to make blockchain **accessible and affordable for everyone** directly supports PizzaDAO's goal of reaching communities in every corner of the world.\n\nWhen transaction costs are low and speed is high, it becomes possible for hosts in developing countries to participate in onchain coordination without financial barriers. That matters more than most people realize.\n\n*Why we care:* Global means everyone. Not just the places with fast internet.",
    partnerStory:
      "Polygon is a suite of scaling solutions for Ethereum that makes blockchain technology faster, cheaper, and more accessible. Originally launched as Matic Network, it has evolved into a comprehensive platform including **proof-of-stake chains, zero-knowledge rollups, and developer tools.**\n\nWhat sets Polygon apart is their focus on **real-world adoption and their strong presence in emerging markets**, particularly in India and Southeast Asia. They have partnered with major brands, governments, and institutions to bring blockchain into everyday applications.\n\nTheir commitment to sustainability and carbon-neutral operations demonstrates a thoughtful, long-term approach to building technology.",
    whyItMatters:
      "Polygon's low-cost infrastructure has made it possible for PizzaDAO to **include hosts and participants from regions where high fees would have been prohibitive.** Their global reach, particularly in markets often overlooked by Western-focused projects, has helped expand the Global Pizza Party into new cities and countries.\n\nPolygon's support has been instrumental in making the event truly global. Not just international. Global.\n\n*What this unlocks:* Pizza parties in places that most projects never think about.",
    culturalAlignment:
      "PizzaDAO and Polygon share a commitment to **accessibility and inclusion.** Both believe that the benefits of new technology should be available to everyone, regardless of geography or economic status.\n\nPolygon's focus on emerging markets aligns with PizzaDAO's goal of bringing pizza parties to underserved communities. Both value pragmatism, global thinking, and the idea that crypto should improve real lives.",
  },
  {
    slug: "optimism",
    name: "Optimism",
    url: "https://www.optimism.io/",
    logo: optimismLogo,
    brandColor: "0, 85%, 55%",
    heroSubhead: "Funding public goods, one slice at a time.",
    whyThisPartner:
      "Optimism's commitment to **retroactive public goods funding** is one of the most inspiring experiments in crypto. PizzaDAO partnered with them because they share our belief that the things that matter most, gathering spaces, shared meals, cultural celebrations, deserve sustainable funding.\n\nTheir model of rewarding impact after it happens, rather than requiring proposals before the work begins, resonates deeply with how PizzaDAO operates. Many of our best events were organized by hosts who simply showed up and made it happen.\n\n*Why this matters:* When you fund what works, more things work.",
    partnerStory:
      "Optimism is an Ethereum Layer 2 network that uses optimistic rollup technology to offer faster, cheaper transactions while inheriting Ethereum's security. But what truly distinguishes Optimism is its **governance model and dedication to public goods funding.**\n\nThrough retroactive funding rounds, Optimism has distributed millions of dollars to projects that created measurable value for the Ethereum ecosystem.\n\nThe Optimism Collective, a bicameral governance system including token holders and community citizens, represents **one of the most ambitious experiments in digital governance.** Their vision: a sustainable economic model where the value of public goods is recognized and rewarded.",
    whyItMatters:
      "Optimism's partnership has helped PizzaDAO think more deeply about how **community events can be recognized as public goods.** Their funding mechanisms and governance experiments have influenced our approach to supporting hosts and distributing resources.\n\nOptimism's community has also been a consistent and enthusiastic presence at Global Pizza Party events, bringing their characteristic energy and idealism.\n\n*What this unlocks:* A framework where community gathering is valued as infrastructure, not entertainment.",
    culturalAlignment:
      "PizzaDAO and Optimism share a belief that **public goods deserve sustained support and recognition.** Both are optimistic about the future of community coordination and believe that new governance models can create more equitable ways of organizing collective action.\n\nTheir shared commitment to transparency, experimentation, and genuine community ownership makes this partnership feel natural.",
  },
  {
    slug: "coinbase",
    name: "Coinbase",
    url: "https://www.coinbase.com/",
    logo: coinbaseLogo,
    brandColor: "215, 80%, 55%",
    heroSubhead: "Making crypto accessible so communities can thrive.",
    whyThisPartner:
      "Coinbase has done more than almost any other company to **make cryptocurrency accessible to everyday people.** PizzaDAO partnered with Coinbase because their mission of creating an open financial system aligns with our mission of using crypto culture to bring people together.\n\nCoinbase's reach, spanning over 100 countries and tens of millions of users, has helped PizzaDAO connect with people experiencing crypto community culture for the very first time through a pizza party.\n\n*Why this matters:* The best introduction to crypto is not a whitepaper. It is a shared meal.",
    partnerStory:
      "Coinbase is one of the world's largest and most trusted cryptocurrency platforms. Founded in 2012 by Brian Armstrong and Fred Ehrsam, Coinbase has played a central role in **bringing cryptocurrency from the margins to the mainstream.**\n\nBeyond being an exchange, Coinbase has invested heavily in education, developer tools, and ecosystem infrastructure. Their educational programs have helped millions of people understand cryptocurrency for the first time.\n\nAs a publicly traded company, Coinbase has helped **legitimize the crypto industry** while maintaining a commitment to the decentralized values that underpin the technology.",
    whyItMatters:
      "Coinbase's partnership gave PizzaDAO access to **one of the largest crypto user bases in the world**, spreading awareness of the Global Pizza Party to communities that might never have encountered it otherwise.\n\nTheir support provided practical resources for event hosts and demonstrated that major industry players believe in the value of grassroots community events. Coinbase's involvement sends a clear signal: **crypto culture is about more than markets.**\n\n*What this unlocks:* A bridge between mainstream crypto users and real-world community culture.",
    culturalAlignment:
      "PizzaDAO and Coinbase share a commitment to **making crypto understandable and accessible to everyone.** Both believe the ecosystem is strongest when it welcomes newcomers and creates experiences that are genuinely valuable, not just financially but socially and culturally.\n\nCoinbase's focus on education and trust mirrors PizzaDAO's approach to creating events that feel welcoming, inclusive, and human.",
  },
];

export const getPartnerBySlug = (slug: string): PartnerPageData | undefined =>
  partnerPages.find((p) => p.slug === slug);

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
  brandColor: string; // HSL values e.g. "220, 80%, 55%"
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
      "Base understands that the future of the internet is not just about technology. It is about people showing up for each other. When PizzaDAO looked for a partner that shared a vision of bringing crypto culture into everyday life, Base was a natural fit. They believe that onchain tools should make it easier for communities to organize, create, and celebrate together.\n\nBase has been instrumental in helping PizzaDAO think about how blockchain infrastructure can support grassroots coordination at a global scale. Their commitment to accessibility and low-cost transactions means that the tools we build together can actually be used by hosts in cities everywhere, not just early adopters in tech hubs.",
    partnerStory:
      "Base is a Layer 2 network built by Coinbase with a mission to bring the next billion people onchain. Rather than chasing hype, Base has focused on making blockchain practical: low fees, fast transactions, and a developer ecosystem that prioritizes real utility over speculation. Since launching, Base has become one of the most active networks in the Ethereum ecosystem, attracting builders who care about making useful things.\n\nWhat makes Base distinctive is its belief that crypto should disappear into the background. The best onchain experiences, in their view, are the ones where users do not even realize they are using a blockchain. That philosophy aligns deeply with how PizzaDAO thinks about community events: the technology should enable the experience, not become the experience.",
    whyItMatters:
      "Base's partnership has helped PizzaDAO explore how onchain coordination tools can support hundreds of independent event hosts across dozens of countries. From proof-of-attendance tokens to transparent fund distribution, Base's infrastructure makes it possible to run a decentralized global event with real accountability. Their support has also helped introduce new communities to PizzaDAO through Base's growing ecosystem of creators and builders.",
    culturalAlignment:
      "Both PizzaDAO and Base believe that the most meaningful technology is the kind that brings people together in the physical world. Openness, accessibility, and a commitment to building for everyone, not just insiders, are values that run through both organizations. Base's ethos of \"building in the open\" mirrors PizzaDAO's transparent, community-first approach to organizing the Global Pizza Party.",
  },
  {
    slug: "brave",
    name: "Brave",
    url: "https://www.brave.com/",
    logo: braveLogo,
    brandColor: "14, 90%, 55%",
    heroSubhead: "Protecting privacy while connecting communities.",
    whyThisPartner:
      "Brave has always stood for the idea that the internet should work for people, not against them. PizzaDAO partnered with Brave because their vision of a user-first internet aligns with the spirit of what we are building: a global community that values individual agency and collective joy.\n\nBrave's browser is used by tens of millions of people who care about privacy, fairness, and a better web. Partnering with them helps PizzaDAO reach people who already believe in the values that drive our movement.",
    partnerStory:
      "Brave is a privacy-focused web browser that blocks trackers and ads by default while offering users the option to earn rewards through a novel attention-based model. Founded by Brendan Eich, the creator of JavaScript and co-founder of Mozilla, Brave represents a fundamental rethinking of how the web should work.\n\nBeyond the browser, Brave has built an ecosystem that includes a privacy-preserving search engine, a crypto wallet, and tools for creators. Their approach is rooted in the belief that users should control their own data and attention. Brave has grown to over 60 million monthly active users, proving that there is real demand for an internet that respects its users.",
    whyItMatters:
      "Brave's partnership has helped PizzaDAO connect with a global audience of privacy-conscious, tech-savvy users who care about building a better internet. Their platform has provided visibility for the Global Pizza Party across a user base that already values decentralization and community ownership. Brave's support has also reinforced the idea that crypto-native companies can participate in real-world community events in meaningful ways.",
    culturalAlignment:
      "PizzaDAO and Brave share a belief in user sovereignty and open access. Both organizations reject the idea that people should have to trade their privacy or autonomy for access to community and connection. Brave's commitment to transparency and user empowerment is mirrored in PizzaDAO's approach to organizing events that are free, open, and community-driven.",
  },
  {
    slug: "aavegotchi",
    name: "Aavegotchi",
    url: "https://www.aavegotchi.com/",
    logo: aavegotchiLogo,
    brandColor: "280, 70%, 55%",
    heroSubhead: "Where DeFi meets play, and play meets pizza.",
    whyThisPartner:
      "Aavegotchi brings something rare to the crypto space: genuine playfulness with real substance underneath. PizzaDAO partnered with Aavegotchi because they understand that community is built through shared experiences, not just shared investments. Their approach to gamification and community building resonates deeply with how PizzaDAO thinks about creating joy at scale.\n\nAavegotchi's community, known for being one of the most engaged in all of crypto, has shown up for PizzaDAO events with the kind of energy and enthusiasm that makes the Global Pizza Party special.",
    partnerStory:
      "Aavegotchi is a gaming protocol that combines DeFi yield with collectible digital pets called Gotchis. Each Gotchi is backed by real yield-bearing assets, creating a unique blend of gaming and decentralized finance. What started as an experimental project has grown into a vibrant ecosystem with its own virtual world, the Gotchiverse, and a passionate global community.\n\nWhat makes Aavegotchi special is their commitment to community governance and playful culture. Major decisions are made through community votes, and the project's tone has always been irreverent, inclusive, and fun. They have proven that serious technology and genuine fun are not mutually exclusive.",
    whyItMatters:
      "Aavegotchi's partnership brought a highly engaged gaming community into the PizzaDAO ecosystem. Their experience with community coordination and gamified engagement has influenced how PizzaDAO thinks about making event participation more rewarding and interactive. The Aavegotchi community has been among the most enthusiastic participants in Global Pizza Party events, bringing energy and creativity to celebrations around the world.",
    culturalAlignment:
      "Both PizzaDAO and Aavegotchi believe that the best communities are built on genuine fun and shared ownership. Playfulness is not a marketing strategy for either organization; it is a core value. Both communities prioritize accessibility, inclusivity, and the idea that crypto culture should be welcoming to everyone, not just those who understand the technical details.",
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
      "Stand With Crypto represents something important: the idea that people who use and believe in cryptocurrency have a voice in shaping the policies that affect them. PizzaDAO partnered with Stand With Crypto because the freedom to organize, create, and share is fundamental to everything we do. Without supportive policy environments, community events like the Global Pizza Party face unnecessary barriers.\n\nStand With Crypto's grassroots approach to advocacy mirrors PizzaDAO's own model of decentralized community action. They have mobilized hundreds of thousands of people to engage with policy in a thoughtful, constructive way.",
    partnerStory:
      "Stand With Crypto is a nonprofit advocacy organization that mobilizes the crypto community to engage with policymakers and advocate for sensible regulation. Launched in 2023, it has quickly become one of the largest grassroots movements in the crypto space, with over a million supporters who have contacted their elected representatives about crypto policy.\n\nThe organization takes a pragmatic, nonpartisan approach. Rather than opposing regulation entirely, Stand With Crypto advocates for clear, fair rules that protect consumers while allowing innovation to continue. Their focus on education and civic engagement has helped shift the conversation around crypto from fear to understanding.",
    whyItMatters:
      "Stand With Crypto's partnership has helped PizzaDAO connect its community celebrations with the broader conversation about why crypto matters in everyday life. By supporting the Global Pizza Party, Stand With Crypto demonstrates that the crypto community is not just about trading and speculation. It is about real people gathering, sharing meals, and building relationships. Their advocacy work helps protect the conditions that make decentralized community organizing possible.",
    culturalAlignment:
      "PizzaDAO and Stand With Crypto both believe in the power of grassroots action. Both organizations are driven by the conviction that ordinary people, when they come together around shared values, can shape the future. Openness, education, and civic participation are central to both missions. Stand With Crypto's commitment to making crypto accessible and understandable aligns with PizzaDAO's mission to make crypto culture tangible and human.",
  },
  {
    slug: "ethereum",
    name: "Ethereum",
    url: "https://ethereum.org/",
    logo: ethereumLogo,
    brandColor: "231, 50%, 48%",
    heroSubhead: "The foundation everything is built on.",
    whyThisPartner:
      "Ethereum is where the story of PizzaDAO begins. Bitcoin Pizza Day celebrates the first real-world Bitcoin transaction, but PizzaDAO itself was born on Ethereum, using its smart contracts, its community infrastructure, and its culture of open experimentation. Ethereum is not just a technology partner for PizzaDAO. It is the soil the entire movement grew from.\n\nThe Ethereum community's values of openness, permissionlessness, and public goods have shaped how PizzaDAO thinks about organizing events, distributing resources, and building in public.",
    partnerStory:
      "Ethereum is a decentralized computing platform that introduced smart contracts to the world, enabling developers to build applications that run without intermediaries. Since its launch in 2015, Ethereum has become the foundation for much of the crypto ecosystem, from decentralized finance to digital art to community coordination tools.\n\nWhat makes Ethereum remarkable is not just its technology but its culture. The Ethereum community has consistently prioritized public goods, open-source development, and inclusive governance. Major upgrades are debated openly, and the ecosystem supports an extraordinary diversity of projects and perspectives. Ethereum's transition to proof-of-stake demonstrated that even the most fundamental aspects of the protocol can evolve through community consensus.",
    whyItMatters:
      "Ethereum's infrastructure makes PizzaDAO possible in the most literal sense. The smart contracts that coordinate fund distribution, the NFTs that commemorate participation, and the governance tools that let the community make decisions together all run on Ethereum. Beyond the technical foundation, Ethereum's global community has been a constant source of energy, ideas, and participants for the Global Pizza Party.",
    culturalAlignment:
      "PizzaDAO and Ethereum share a deep commitment to decentralization as a means of empowering individuals and communities. Both believe that the most important systems should be open, transparent, and owned by their participants. The Ethereum community's emphasis on public goods and collective stewardship is reflected in PizzaDAO's model of community-funded, community-organized global events.",
  },
  {
    slug: "chainlink",
    name: "Chainlink",
    url: "https://chain.link/",
    logo: chainlinkLogo,
    brandColor: "220, 80%, 52%",
    heroSubhead: "Connecting the real world to the onchain world.",
    whyThisPartner:
      "Chainlink solves one of the hardest problems in blockchain: getting reliable real-world data into smart contracts. PizzaDAO partnered with Chainlink because their mission of connecting onchain and offchain worlds mirrors what PizzaDAO does every day. We take an onchain community and turn it into real-world gatherings with real food and real human connection.\n\nChainlink's team and community have consistently supported initiatives that bridge the gap between digital infrastructure and physical impact, making them a natural partner for the Global Pizza Party.",
    partnerStory:
      "Chainlink is a decentralized oracle network that provides reliable, tamper-proof data feeds to smart contracts across multiple blockchains. By solving the \"oracle problem,\" Chainlink has become essential infrastructure for decentralized finance, insurance, gaming, and countless other applications that need to interact with real-world data.\n\nFounded by Sergey Nazarov and Steve Ellis, Chainlink has grown into one of the most widely adopted protocols in crypto, securing billions of dollars in value across hundreds of projects. Their approach emphasizes reliability, security, and the idea that blockchain technology is most valuable when it connects meaningfully to the real world.",
    whyItMatters:
      "Chainlink's partnership has reinforced PizzaDAO's ability to think about how onchain tools can verify and coordinate real-world events. Their expertise in connecting digital systems to physical outcomes has influenced how PizzaDAO approaches event verification, impact measurement, and transparent resource allocation. Chainlink's global community has also been an active participant in Pizza Party events around the world.",
    culturalAlignment:
      "Both PizzaDAO and Chainlink are fundamentally about connection. Chainlink connects data to contracts; PizzaDAO connects people to each other. Both organizations believe that the value of blockchain technology is ultimately measured by its real-world impact. Reliability, transparency, and a commitment to building infrastructure that serves everyone are shared values that make this partnership meaningful.",
  },
  {
    slug: "polygon",
    name: "Polygon",
    url: "https://polygon.technology/",
    logo: polygonLogo,
    brandColor: "268, 80%, 55%",
    heroSubhead: "Scaling community to every corner of the world.",
    whyThisPartner:
      "Polygon's mission to make blockchain accessible and affordable for everyone directly supports PizzaDAO's goal of reaching communities in every corner of the world. When transaction costs are low and speed is high, it becomes possible for hosts in developing countries to participate in onchain coordination without financial barriers.\n\nPolygon's team has shown a genuine interest in real-world applications of blockchain technology, and their support for PizzaDAO reflects a shared belief that crypto should create tangible value in people's lives.",
    partnerStory:
      "Polygon is a suite of scaling solutions for Ethereum that makes blockchain technology faster, cheaper, and more accessible. Originally launched as Matic Network, Polygon has evolved into a comprehensive platform that includes proof-of-stake chains, zero-knowledge rollups, and developer tools designed to bring blockchain to mass adoption.\n\nWhat sets Polygon apart is their focus on real-world adoption and their strong presence in emerging markets, particularly in India and Southeast Asia. Polygon has partnered with major brands, governments, and institutions to bring blockchain technology into everyday applications. Their commitment to sustainability and carbon-neutral operations demonstrates a thoughtful approach to building technology that serves the long term.",
    whyItMatters:
      "Polygon's low-cost infrastructure has made it possible for PizzaDAO to include hosts and participants from regions where high transaction fees would have been prohibitive. Their global reach, particularly in markets that are often overlooked by Western-focused crypto projects, has helped PizzaDAO expand the Global Pizza Party into new cities and countries. Polygon's support has been instrumental in making the event truly global, not just international.",
    culturalAlignment:
      "PizzaDAO and Polygon share a commitment to accessibility and inclusion. Both believe that the benefits of new technology should be available to everyone, regardless of geography or economic status. Polygon's focus on emerging markets aligns with PizzaDAO's goal of bringing pizza parties to underserved communities. Both organizations value pragmatism, global thinking, and the idea that crypto should improve real lives.",
  },
  {
    slug: "optimism",
    name: "Optimism",
    url: "https://www.optimism.io/",
    logo: optimismLogo,
    brandColor: "0, 85%, 55%",
    heroSubhead: "Funding public goods, one slice at a time.",
    whyThisPartner:
      "Optimism's commitment to retroactive public goods funding is one of the most inspiring experiments in crypto. PizzaDAO partnered with Optimism because they share our belief that the things that matter most to communities, like gathering spaces, shared meals, and cultural celebrations, deserve sustainable funding.\n\nOptimism's model of rewarding impact after it happens, rather than requiring proposals before the work begins, resonates deeply with how PizzaDAO operates. Many of our best events have been organized by hosts who simply showed up and made it happen.",
    partnerStory:
      "Optimism is an Ethereum Layer 2 network that uses optimistic rollup technology to offer faster, cheaper transactions while inheriting Ethereum's security. But what truly distinguishes Optimism is its governance model and its dedication to public goods funding. Through retroactive public goods funding rounds, Optimism has distributed millions of dollars to projects that have created measurable value for the Ethereum ecosystem.\n\nThe Optimism Collective, a bicameral governance system that includes both token holders and community citizens, represents one of the most ambitious experiments in digital governance. Their vision is to create a sustainable economic model where the value created by public goods is recognized and rewarded.",
    whyItMatters:
      "Optimism's partnership has helped PizzaDAO think more deeply about how community events can be recognized as public goods. Their funding mechanisms and governance experiments have influenced PizzaDAO's approach to supporting hosts and distributing resources. Optimism's community has also been a consistent and enthusiastic presence at Global Pizza Party events, bringing their characteristic energy and idealism to celebrations around the world.",
    culturalAlignment:
      "PizzaDAO and Optimism share a belief that public goods, the things everyone benefits from but no one owns, deserve sustained support and recognition. Both organizations are optimistic about the future of community coordination and believe that new governance models can create more equitable and joyful ways of organizing collective action. Their shared commitment to transparency, experimentation, and genuine community ownership makes this partnership feel natural.",
  },
  {
    slug: "coinbase",
    name: "Coinbase",
    url: "https://www.coinbase.com/",
    logo: coinbaseLogo,
    brandColor: "215, 80%, 55%",
    heroSubhead: "Making crypto accessible so communities can thrive.",
    whyThisPartner:
      "Coinbase has done more than almost any other company to make cryptocurrency accessible to everyday people. PizzaDAO partnered with Coinbase because their mission of creating an open financial system for the world aligns with PizzaDAO's mission of using crypto culture to bring people together around a shared table.\n\nCoinbase's reach, spanning over 100 countries and tens of millions of users, has helped PizzaDAO connect with people who might be experiencing crypto community culture for the very first time through a pizza party.",
    partnerStory:
      "Coinbase is one of the world's largest and most trusted cryptocurrency platforms, providing tools for individuals and institutions to buy, sell, and manage digital assets. Founded in 2012 by Brian Armstrong and Fred Ehrsam, Coinbase has played a central role in bringing cryptocurrency from the margins to the mainstream.\n\nBeyond being an exchange, Coinbase has invested heavily in education, developer tools, and ecosystem infrastructure. Their educational programs have helped millions of people understand cryptocurrency for the first time. As a publicly traded company, Coinbase has also helped legitimize the crypto industry in the eyes of traditional investors and regulators, while maintaining a commitment to the decentralized values that underpin the technology.",
    whyItMatters:
      "Coinbase's partnership has given PizzaDAO access to one of the largest crypto user bases in the world, helping spread awareness of the Global Pizza Party to communities that might not have encountered it otherwise. Their support has also provided practical resources for event hosts and helped demonstrate that major industry players believe in the value of grassroots community events. Coinbase's involvement sends a clear signal that crypto culture is about more than markets.",
    culturalAlignment:
      "PizzaDAO and Coinbase share a commitment to making crypto understandable and accessible to everyone. Both believe that the crypto ecosystem is strongest when it welcomes newcomers and creates experiences that are genuinely valuable, not just financially but socially and culturally. Coinbase's focus on education and trust mirrors PizzaDAO's approach to creating events that feel welcoming, inclusive, and human.",
  },
];

export const getPartnerBySlug = (slug: string): PartnerPageData | undefined =>
  partnerPages.find((p) => p.slug === slug);

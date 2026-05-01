import braveLogo from "@/assets/partners/brave-logo.png";
import standwithcryptoLogo from "@/assets/partners/standwithcrypto-logo.png";
import ownthedogeLogo from "@/assets/partners/ownthedoge-logo.png";
import worldPizzaChampionsLogo from "@/assets/partners/worldpizzachampions-logo.png";
import ensLogo from "@/assets/partners/ens-logo.png";
import ethconfLogo from "@/assets/partners/ethconf-logo.png";
import digitalSpendersClubLogo from "@/assets/partners/digitalspendersclub-logo.png";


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
    slug: "brave",
    name: "Brave",
    url: "https://www.brave.com/",
    logo: braveLogo,
    featured: true,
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
    slug: "own-the-doge",
    name: "Own The Doge",
    url: "https://ownthedoge.com/",
    logo: ownthedogeLogo,
    brandColor: "38, 90%, 55%",
    heroSubhead: "The meme that became a movement.",
    whyThisPartner:
      "Own The Doge represents the same spirit that drives PizzaDAO: **internet culture turned into something tangible and shared.** They took the most beloved meme in crypto history and turned it into a community-owned cultural artifact.\n\nThat instinct, to translate online energy into real-world meaning, is exactly what the Global Pizza Party is about.\n\n*Why this matters:* Memes are how the internet remembers what it loves. Communities are how we keep those memories alive.",
    partnerStory:
      "Own The Doge is the community that **fractionalized ownership of the original Doge NFT**, the iconic photograph of Kabosu the Shiba Inu that became one of the most recognizable images on the internet.\n\nWhat began as a playful experiment in shared ownership grew into a vibrant community of meme-lovers, builders, and culture stewards. Through the DOG token, thousands of people collectively own a piece of internet history.\n\nThe community has gone on to fund public goods, support creators, and bring a sense of warmth and humor to crypto culture that few other projects can match.",
    whyItMatters:
      "Own The Doge brings **a uniquely joyful, meme-native energy** to the Global Pizza Party. Their community understands that the best parts of the internet are silly, shared, and surprisingly meaningful.\n\nTheir support helps PizzaDAO reach communities that might never have engaged through more traditional crypto channels. Doge culture and pizza culture share a common DNA: both are universal, generous, and impossible to take too seriously.\n\n*What this unlocks:* A reminder that crypto can still be fun.",
    culturalAlignment:
      "PizzaDAO and Own The Doge share a belief that **culture matters more than markets.** Both communities are built on inside jokes, shared affection, and the conviction that the internet is at its best when it makes people smile.\n\nGenerosity, playfulness, and collective ownership are core to both projects.",
  },
  {
    slug: "world-pizza-champions",
    name: "World Pizza Champions",
    url: "https://www.worldpizzachampions.com/",
    logo: worldPizzaChampionsLogo,
    brandColor: "0, 75%, 45%",
    heroSubhead: "The masters of the craft, sharing the love of pizza.",
    whyThisPartner:
      "The World Pizza Champions are the people who have **dedicated their lives to perfecting the thing we celebrate.** PizzaDAO partnered with them because no Global Pizza Party would be complete without honoring the craft itself.\n\nWhile we focus on the gathering, they focus on the pizza. Together, the experience becomes whole.\n\n*Why this matters:* Pizza is not just food. It is a craft, a culture, and a thousand small decisions made by people who care.",
    partnerStory:
      "World Pizza Champions is a team of **the most accomplished pizza makers on the planet**, a roster of world-record-holding chefs, acrobatic dough-spinners, and championship-winning pizzaiolos who travel the globe sharing their craft.\n\nThey have represented pizza at the highest level of competition, from the World Pizza Championships in Italy to demonstrations at major culinary events worldwide.\n\nBeyond competition, the team is dedicated to **education and ambassadorship**, teaching aspiring pizza makers and showcasing the artistry behind every great slice.",
    whyItMatters:
      "World Pizza Champions bring **deep authenticity and craft credibility** to the Global Pizza Party. Their involvement reminds us that behind every pizza is a tradition, a technique, and often a family story going back generations.\n\nTheir support helps connect PizzaDAO's community celebrations with the broader, centuries-old culture of pizza making. It is a reminder that we are part of something much bigger than crypto.\n\n*What this unlocks:* Real respect for the craft at the heart of our celebration.",
    culturalAlignment:
      "PizzaDAO and World Pizza Champions share a love for **pizza as a force for connection.** Both believe that food brings people together in ways nothing else can, and that excellence in craft deserves to be celebrated.\n\nGenerosity, mastery, and an unwavering belief in the power of a shared meal define both communities.",
  },
  {
    slug: "ens",
    name: "ENS",
    url: "https://ens.domains/",
    logo: ensLogo,
    brandColor: "201, 79%, 46%",
    heroSubhead: "Names for the decentralized world.",
    whyThisPartner:
      "ENS represents one of the most important ideas in crypto: **that identity should belong to the people who own it.** PizzaDAO partnered with ENS because the Global Pizza Party is, at its core, about people showing up under their own name, in their own city, for their own community.\n\nA human-readable name is the simplest, most personal piece of infrastructure on the internet. It is the bridge between the wallet and the person.\n\n*Why this matters:* Communities are built on names you can remember and trust.",
    partnerStory:
      "ENS, the Ethereum Name Service, is the **decentralized naming protocol that turns long, unreadable wallet addresses into simple, human names** like `pizzadao.eth`. It is one of the most widely used pieces of public infrastructure in the entire Ethereum ecosystem.\n\nGoverned by the ENS DAO, the protocol is owned and stewarded by its community. Millions of names have been registered, and ENS is now integrated across thousands of wallets, apps, and services.\n\nBeyond naming, ENS is quietly becoming **the identity layer of the open internet**, used for profiles, avatars, websites, and reputation across the web3 stack.",
    whyItMatters:
      "ENS's partnership gives PizzaDAO a **shared language for identity** across cities, hosts, and attendees. When organizers and partygoers carry an ENS name, they bring a portable, verifiable identity to every event they attend.\n\nIt also reinforces what the Global Pizza Party stands for: a world where people own their name, their data, and their place in the community. ENS is the quiet plumbing that makes that world possible.\n\n*What this unlocks:* A common identity layer for a global, decentralized celebration.",
    culturalAlignment:
      "PizzaDAO and ENS share a deep belief in **public goods, open infrastructure, and community ownership.** Both projects are stewarded by their users rather than controlled by a central company.\n\nA commitment to permissionless participation, decentralization, and giving people real ownership of what they build runs through both communities.",
  },
  {
    slug: "ethconf",
    name: "ETHConf",
    url: "https://ethconf.org/",
    logo: ethconfLogo,
    brandColor: "230, 60%, 55%",
    heroSubhead: "The global gathering of Ethereum builders.",
    whyThisPartner:
      "ETHConf brings together the **builders, researchers, and communities shaping the future of Ethereum.** PizzaDAO partnered with ETHConf because the people who attend their conferences are the same people who show up to host, fund, and feed Global Pizza Parties around the world.\n\nWhere ETHConf gathers builders to share ideas, the Global Pizza Party gathers them to share a meal. The two are natural companions.\n\n*Why this matters:* The communities that build the open internet deserve real places to meet — both online and around a table.",
    partnerStory:
      "ETHConf is a **global series of Ethereum-focused conferences** that bring together developers, founders, researchers, and community organizers from across the ecosystem. Each event is a chance to learn from the people pushing the protocol forward and to connect with others building on top of it.\n\nThe conferences are known for their **technical depth, community spirit, and openness**. They are spaces where independent builders, core contributors, and newcomers all stand on equal footing.\n\nETHConf has become one of the key gathering points for the Ethereum community as it continues to grow into a truly global network.",
    whyItMatters:
      "ETHConf's partnership connects PizzaDAO directly with the **heart of the Ethereum builder community.** Their support helps Global Pizza Party reach the people most likely to host, organize, and contribute back to their local cities.\n\nIt also reinforces something important: the future of Ethereum is not just protocols and apps — it is **the in-person culture that grows around them.**\n\n*What this unlocks:* A bridge between the global Ethereum conference circuit and the cities that host real-world celebrations.",
    culturalAlignment:
      "PizzaDAO and ETHConf share a belief in **open ecosystems, public goods, and community-led growth.** Both are built around the conviction that the most important work in crypto is done by people who care more about the mission than the headlines.\n\nA commitment to accessibility, education, and bringing builders together drives both communities.",
  },
  {
    slug: "digital-spenders-club",
    name: "Digital Spenders Club",
    url: "https://digitalspendersclub.com/",
    logo: digitalSpendersClubLogo,
    brandColor: "0, 0%, 10%",
    heroSubhead: "Honoring the original digital spender.",
    whyThisPartner:
      "Digital Spenders Club exists because of one transaction: **Laszlo Hanyecz spending 10,000 BTC on two pizzas.** That single act, on May 22, 2010, was the moment cryptocurrency became real money — used, not just held.\n\nPizzaDAO partnered with Digital Spenders Club because we share a founding story. Laszlo is the original digital spender. Every Global Pizza Party is, in some sense, a tribute to the act he made first.\n\n*Why this matters:* Crypto only matters when someone is brave enough to spend it.",
    partnerStory:
      "Digital Spenders Club is a **community built around the legacy of Laszlo Hanyecz** — the programmer who paid 10,000 BTC for two pizzas and, in doing so, proved that digital money could buy real things.\n\nThe club brings together the spiritual descendants of that first transaction: cardholders, on-chain consumers, and builders working on the next generation of payments and rewards. Members share where they are spending, what is working, and how digital money fits into real life.\n\nTheir focus on the user experience side of crypto — checkout, rewards, daily use — carries forward what Laszlo started: **the simple, radical act of spending.**",
    whyItMatters:
      "Digital Spenders Club's partnership connects PizzaDAO directly to **the lineage that began with Laszlo's pizzas.** Their members are the modern-day digital spenders, paying for meals, travel, and culture with crypto, and setting the standard for what good consumer experiences look like.\n\nThat alignment matters deeply for the Global Pizza Party — an event built on the anniversary of Laszlo's purchase, where the spirit of spending crypto on something as universal as pizza is celebrated worldwide.\n\n*What this unlocks:* A living tribute to the original digital spender, honored every May 22.",
    culturalAlignment:
      "PizzaDAO and Digital Spenders Club share a belief that **Laszlo had it right from the beginning.** Crypto becomes real the moment it leaves the screen and pays for something you can hold, share, or eat.\n\nUtility, generosity, and a deep respect for the spenders who actually use what they own — starting with Laszlo himself — define both communities.",
  },
];

export const getPartnerBySlug = (slug: string): PartnerPageData | undefined =>
  partnerPages.find((p) => p.slug === slug);

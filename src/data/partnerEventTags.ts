// Maps lowercase rsv.pizza eventTags to our internal partner slugs.
// A single partner can match multiple tags (e.g. Stand With Crypto has
// regional variants: swc, swceu, swcuk, swccanada, swcau).

export const TAG_TO_PARTNER_SLUG: Record<string, string> = {
  brave: "brave",
  swc: "stand-with-crypto",
  swceu: "stand-with-crypto",
  swcuk: "stand-with-crypto",
  swccanada: "stand-with-crypto",
  swcau: "stand-with-crypto",
  ens: "ens",
  wpc: "world-pizza-champions",
  ownthedoge: "own-the-doge",
  onchainmedia: "onchain-media",
  team1: "team1",
  avax: "team1",
  dsc: "digital-spenders-club",
  rootstock: "rootstock",
  tangem: "tangem",
  ethconf: "ethconf",
  ubitel: "ubitel",
  bitvavo: "bitvavo",
  conflux: "conflux",
};

/** Returns all rsv.pizza tag aliases that resolve to the given partner slug. */
export function tagsForPartner(partnerSlug: string): string[] {
  return Object.entries(TAG_TO_PARTNER_SLUG)
    .filter(([, slug]) => slug === partnerSlug)
    .map(([tag]) => tag);
}

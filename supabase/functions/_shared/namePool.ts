// 100 descriptors × 100 nouns = 10,000 unique base names
export const DESCRIPTORS = [
  "Pizza","Saucy","Crispy","Turbo","Cosmic","Lucky","Phantom","Supreme",
  "Chaotic","Cheesy","Mozzarella","Pepperoni","Dough","Baked","Glitched",
  "Spicy","Mega","Ultra","Blazing","Frozen","Shadow","Neon","Mystic","Ancient",
  "Funky","Golden","Electric","Radical","Savage","Crunchy","Toasty","Molten",
  "Stellar","Atomic","Volcanic","Hypnotic","Wicked","Rogue","Stealthy","Swift",
  "Rustic","Primal","Feral","Noble","Royal","Rebel","Wild","Twisted","Vivid",
  "Arcane","Astral","Brazen","Charged","Dire","Ember","Flaming","Gilded",
  "Hollow","Iron","Jade","Kinetic","Lunar","Majestic","Nimble","Onyx",
  "Presto","Quantum","Radiant","Solar","Thunder","Vapor","Warp","Xenon",
  "Zesty","Amber","Bonfire","Crystal","Dusk","Ethereal","Fury","Granite",
  "Haze","Inferno","Jasper","Kraken","Lava","Midnight","Nova","Obsidian",
  "Plasma","Quartz","Rift","Storm","Titan","Umbra","Vortex","Wraith",
  "Zenith","Blitz","Cobalt","Delta",
];

export const NOUNS = [
  "Alien","Goblin","Wizard","Pirate","Oracle","Gremlin","Bandit","Beast",
  "Entity","Phantom","Droid","Thief","Runner","Captain","Mutant",
  "Knight","Ninja","Hawk","Yeti","Chef","Signal","Dragon","Reaper",
  "Samurai","Viking","Sphinx","Golem","Titan","Ranger","Rascal","Nomad",
  "Serpent","Voyager","Specter","Cipher","Forge","Pilot","Hacker","Sorcerer",
  "Marauder","Sentinel","Warden","Striker","Prowler","Stalker","Vagabond",
  "Outlaw","Ronin","Paladin","Trickster","Berserker","Gladiator","Corsair",
  "Mystic","Phoenix","Griffin","Hydra","Manticore","Chimera","Wraith",
  "Revenant","Djinn","Shade","Templar","Crusader","Hunter","Tracker",
  "Slinger","Marshal","Buccaneer","Maverick","Renegade","Duelist","Lancer",
  "Conjurer","Invoker","Harbinger","Prophet","Seeker","Drifter","Scout",
  "Brewer","Baker","Tosser","Roller","Slicer","Cutter","Flinger","Launcher",
  "Builder","Crafter","Spinner","Dasher","Charger","Blaster","Crusher",
  "Viper","Falcon","Panther","Jackal","Condor","Cobra","Scorpion","Raven",
  "Mantis","Lynx",
];

export function generateName(hash: string, attempt = 0): string {
  const val = parseInt(hash.slice(attempt, attempt + 8), 16) || 0;
  const d = DESCRIPTORS[val % DESCRIPTORS.length];
  const n = NOUNS[Math.floor(val / DESCRIPTORS.length) % NOUNS.length];
  if (attempt > 0) {
    const suffix = (val % 99) + 1;
    return `${d} ${n} ${suffix}`;
  }
  return `${d} ${n}`;
}

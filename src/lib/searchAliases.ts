// Search normalization + alias expansion for city / state / country queries.
//
// Goal: make "NJ", "New Jersey", "New Jersey, United States", "NYC", "UK"
// behave like real search queries against our event catalogue, even though
// our dataset only stores city + country (no admin1/state field).

export function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")          // strip diacritics
    .replace(/[^\p{L}\p{N},\s-]/gu, " ")      // keep letters/numbers/commas/dashes
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Alias → array of canonical names this query should also match.
 * Keys are normalized (lowercase). Values are normalized too.
 */
const ALIASES: Record<string, string[]> = {
  // ── Country shorthand ──
  "usa": ["united states", "united states of america", "us", "america"],
  "us": ["united states", "united states of america"],
  "u.s.": ["united states"],
  "u.s.a.": ["united states"],
  "united states of america": ["united states"],
  "america": ["united states"],
  "uk": ["united kingdom", "great britain", "britain", "england"],
  "u.k.": ["united kingdom"],
  "great britain": ["united kingdom"],
  "britain": ["united kingdom"],
  "england": ["united kingdom"],
  "uae": ["united arab emirates"],
  "ksa": ["saudi arabia"],
  "drc": ["democratic republic of the congo", "congo"],
  "ph": ["philippines"],
  "nl": ["netherlands", "holland"],
  "holland": ["netherlands"],
  "deutschland": ["germany"],
  "españa": ["spain"],
  "italia": ["italy"],
  "brasil": ["brazil"],
  "méxico": ["mexico"],
  "türkiye": ["turkey"],

  // ── US state abbreviations → state name + United States ──
  "nj": ["new jersey", "united states"],
  "ny": ["new york", "united states"],
  "nyc": ["new york city", "new york", "united states"],
  "ca": ["california", "united states"],
  "la": ["los angeles", "louisiana", "united states"],
  "sf": ["san francisco", "united states"],
  "dc": ["washington", "united states"],
  "tx": ["texas", "united states"],
  "fl": ["florida", "united states"],
  "il": ["illinois", "united states"],
  "ma": ["massachusetts", "united states"],
  "wa": ["washington", "united states"],
  "co": ["colorado", "united states"],
  "az": ["arizona", "united states"],
  "ga": ["georgia", "united states"],
  "pa": ["pennsylvania", "united states"],
  "oh": ["ohio", "united states"],
  "mi": ["michigan", "united states"],
  "nc": ["north carolina", "united states"],
  "va": ["virginia", "united states"],
  "or": ["oregon", "united states"],
  "nv": ["nevada", "united states"],
  "mn": ["minnesota", "united states"],
  "wi": ["wisconsin", "united states"],
  "ut": ["utah", "united states"],
  "ct": ["connecticut", "united states"],
  "md": ["maryland", "united states"],
  "tn": ["tennessee", "united states"],
  "mo": ["missouri", "united states"],
  "in": ["indiana", "united states"],
  "ks": ["kansas", "united states"],
  "hi": ["hawaii", "united states"],

  // ── Common city nicknames ──
  "philly": ["philadelphia"],
  "vegas": ["las vegas"],
  "nola": ["new orleans"],
  "chi-town": ["chicago"],
  "the bay": ["san francisco"],
  "cdmx": ["mexico city", "mexico"],
  "bcn": ["barcelona"],
  "blr": ["bangalore", "bengaluru"],
  "bombay": ["mumbai"],
  "calcutta": ["kolkata"],
  "madras": ["chennai"],
  "saigon": ["ho chi minh"],
  "peking": ["beijing"],
};

/**
 * Full place name → country hint. Used by the geocoder to disambiguate
 * places that exist in multiple countries (e.g. "New Jersey" → United States,
 * not the small village in Venezuela).
 */
export const PLACE_COUNTRY_HINT: Record<string, string> = {
  // US states (full names)
  "alabama": "united states", "alaska": "united states", "arizona": "united states",
  "arkansas": "united states", "california": "united states", "colorado": "united states",
  "connecticut": "united states", "delaware": "united states", "florida": "united states",
  "georgia": "united states", "hawaii": "united states", "idaho": "united states",
  "illinois": "united states", "indiana": "united states", "iowa": "united states",
  "kansas": "united states", "kentucky": "united states", "louisiana": "united states",
  "maine": "united states", "maryland": "united states", "massachusetts": "united states",
  "michigan": "united states", "minnesota": "united states", "mississippi": "united states",
  "missouri": "united states", "montana": "united states", "nebraska": "united states",
  "nevada": "united states", "new hampshire": "united states", "new jersey": "united states",
  "new mexico": "united states", "new york": "united states", "north carolina": "united states",
  "north dakota": "united states", "ohio": "united states", "oklahoma": "united states",
  "oregon": "united states", "pennsylvania": "united states", "rhode island": "united states",
  "south carolina": "united states", "south dakota": "united states", "tennessee": "united states",
  "texas": "united states", "utah": "united states", "vermont": "united states",
  "virginia": "united states", "washington": "united states", "west virginia": "united states",
  "wisconsin": "united states", "wyoming": "united states",
  // Canadian provinces
  "ontario": "canada", "quebec": "canada", "british columbia": "canada",
  "alberta": "canada", "manitoba": "canada", "saskatchewan": "canada",
  "nova scotia": "canada", "new brunswick": "canada", "newfoundland": "canada",
  // UK nations
  "scotland": "united kingdom", "wales": "united kingdom",
  "northern ireland": "united kingdom",
};

/**
 * Expand a raw query into a set of normalized tokens we should try matching
 * against city.name + city.country. Handles commas ("New Jersey, USA"),
 * abbreviations ("NJ"), and falls back to the original normalized string.
 */
export function expandQuery(raw: string): { tokens: string[]; segments: string[] } {
  const norm = normalize(raw);
  if (!norm) return { tokens: [], segments: [] };

  const segments = norm
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const tokenSet = new Set<string>([norm]);
  for (const seg of segments) {
    tokenSet.add(seg);
    const aliasHits = ALIASES[seg];
    if (aliasHits) for (const a of aliasHits) tokenSet.add(a);
  }

  return { tokens: Array.from(tokenSet), segments };
}

/**
 * True when any expanded token matches the city's name or country.
 *
 * Uses word-boundary matching (not raw substring) so short alias tokens like
 * "us" don't accidentally match "Russia" or "Australia", and "jersey"
 * doesn't match unrelated places. Long multi-word tokens (≥ 2 words) must
 * appear contiguously in the field; single-word tokens must match a whole
 * word.
 */
function wordMatch(haystack: string, token: string): boolean {
  if (!token) return false;
  if (token.includes(" ")) {
    // Phrase: require it to appear as a contiguous run, padded by boundaries.
    const padded = ` ${haystack} `;
    return padded.includes(` ${token} `) || padded.includes(` ${token},`) || padded.includes(`,${token} `);
  }
  // Single word: word-boundary regex.
  return new RegExp(`(^|[^\\p{L}\\p{N}])${token}([^\\p{L}\\p{N}]|$)`, "u").test(haystack);
}

export function matchesCity(
  city: { name: string; country: string },
  tokens: string[],
): boolean {
  if (!tokens.length) return false;
  const name = normalize(city.name);
  const country = normalize(city.country);
  for (const t of tokens) {
    if (!t) continue;
    // Skip very short ambiguous tokens unless they exactly equal the field.
    if (t.length < 3) {
      if (name === t || country === t) return true;
      continue;
    }
    if (wordMatch(name, t) || wordMatch(country, t)) return true;
    // Also try the reverse for short queries: "new jersey" should match a
    // city whose name starts with "new" only if country also matches —
    // skip that fuzziness to avoid noise; substring is enough.
  }
  return false;
}

/**
 * The "primary" geocoding query — pick the most specific segment of a comma
 * list (usually the first), and if it's a known alias, prefer the canonical
 * expansion instead. e.g. "NJ" → "New Jersey", "UK" → "United Kingdom".
 */
export function geocodingQuery(raw: string): string {
  const { segments } = expandQuery(raw);
  if (!segments.length) return raw.trim();
  const primary = segments[0];
  const aliasHits = ALIASES[primary];
  if (aliasHits && aliasHits.length) return aliasHits[0];
  return primary;
}

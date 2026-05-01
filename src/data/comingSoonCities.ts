/**
 * Cities whose RSVP page is not yet ready.
 * Show a disabled "Coming Soon" CTA instead of an external RSVP link.
 */
export const COMING_SOON_RSVP_SLUGS = new Set<string>([
  "abidjan","agartala","agra","ahmednagar","aizawl","aklan","akwa-ibom","alexandria","almaty",
  "amritsar","antwerp","asaba","astana","ayodhya","bali","baltimore","bangalore","bar-harbor",
  "belize-city","bhubnasewar","boise","bordeaux","bowie","brasilia","brisbane","brno","brussels",
  "budapest","butwal","buzios","cairo","calavi","campinas","cannes","cape-town","cartagena-de-indias",
  "casablanca","cayman-islands","cedar-rapids","chengdu","chiang-mai","chongqing","christchurch",
  "cluj","cochabamba","columbus","curitiba","cuzco","dehradun","diani","dubai","durban","dusseldorf",
  "ebonyi","el-salvador","enugu-city","faridabad","faryab","florence","fort-lauderdale","francistown",
  "frankfurt","general-santos","ghaziabad","goa","gorakhpur","goteborg","guadalajara",
  "gualeguaychu-entre-rios","guangzhou","guatemala-city","gurgaon","gwalior","haifa","huancayo",
  "hue-city","ilocos","imphal","indianapolis","isla-margarita","itahari","itanagar","jakarta",
  "jalandhar","jamshedpur","janakpur","kabul","kanpur","kelowna","kisumu","kochi","koh-phangan",
  "kohima","kollam","kosice","kota","kozhikode","kyiv","laguna","lahore","lokoja-city","ludhiana",
  "lviv","madrid","madurai","malaga","manchester","mangalore","markudi","mathura","maullin",
  "mazar-e-sharif","mechelen","melbourne","minna","misiones","mobile","monaco","mwanza",
  "new-york-city","niamey","numazu","oakland","ojeda","orlando","pachuca","palermo","palm-beach",
  "petrozavodsk","portland-me","prayagraj","richmond","rio-claro","rocinha","salvador-bahia",
  "san-antonio","san-carlo","saskatoon","seoul","siwan","sofia","tahiti","tel-aviv","tokyo",
  "vinnytsia","warsaw","washington-dc","windhoek",
]);

export function isRsvpComingSoon(slug: string): boolean {
  return COMING_SOON_RSVP_SLUGS.has(slug);
}

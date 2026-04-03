// Session-based pizza tracker per city (moved from CityPreviewCard)
const cityPizzaDrops: Record<string, number> = {};

export function addCityPizzas(slug: string, amount: number) {
  cityPizzaDrops[slug] = (cityPizzaDrops[slug] || 0) + amount;
}

export function getCityPizzas(slug: string): number {
  return cityPizzaDrops[slug] || 0;
}

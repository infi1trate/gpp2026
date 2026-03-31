// City data with lat/lng for globe markers
export interface GlobeCity {
  name: string;
  country: string;
  flag: string;
  lat: number;
  lng: number;
}

export const globeCities: GlobeCity[] = [
  { name: "New York City", country: "USA", flag: "🇺🇸", lat: 40.71, lng: -74.01 },
  { name: "London", country: "UK", flag: "🇬🇧", lat: 51.51, lng: -0.13 },
  { name: "Tokyo", country: "Japan", flag: "🇯🇵", lat: 35.68, lng: 139.69 },
  { name: "Paris", country: "France", flag: "🇫🇷", lat: 48.86, lng: 2.35 },
  { name: "São Paulo", country: "Brazil", flag: "🇧🇷", lat: -23.55, lng: -46.63 },
  { name: "Sydney", country: "Australia", flag: "🇦🇺", lat: -33.87, lng: 151.21 },
  { name: "Lagos", country: "Nigeria", flag: "🇳🇬", lat: 6.52, lng: 3.38 },
  { name: "Berlin", country: "Germany", flag: "🇩🇪", lat: 52.52, lng: 13.41 },
  { name: "Mexico City", country: "Mexico", flag: "🇲🇽", lat: 19.43, lng: -99.13 },
  { name: "Mumbai", country: "India", flag: "🇮🇳", lat: 19.08, lng: 72.88 },
  { name: "Dubai", country: "UAE", flag: "🇦🇪", lat: 25.2, lng: 55.27 },
  { name: "Seoul", country: "Korea", flag: "🇰🇷", lat: 37.57, lng: 126.98 },
  { name: "Buenos Aires", country: "Argentina", flag: "🇦🇷", lat: -34.6, lng: -58.38 },
  { name: "Cairo", country: "Egypt", flag: "🇪🇬", lat: 30.04, lng: 31.24 },
  { name: "Bangkok", country: "Thailand", flag: "🇹🇭", lat: 13.76, lng: 100.5 },
  { name: "Istanbul", country: "Turkey", flag: "🇹🇷", lat: 41.01, lng: 28.98 },
  { name: "Toronto", country: "Canada", flag: "🇨🇦", lat: 43.65, lng: -79.38 },
  { name: "Singapore", country: "Singapore", flag: "🇸🇬", lat: 1.35, lng: 103.82 },
  { name: "Nairobi", country: "Kenya", flag: "🇰🇪", lat: -1.29, lng: 36.82 },
  { name: "Amsterdam", country: "Netherlands", flag: "🇳🇱", lat: 52.37, lng: 4.9 },
  { name: "Barcelona", country: "Spain", flag: "🇪🇸", lat: 41.39, lng: 2.17 },
  { name: "Chicago", country: "USA", flag: "🇺🇸", lat: 41.88, lng: -87.63 },
  { name: "Los Angeles", country: "USA", flag: "🇺🇸", lat: 34.05, lng: -118.24 },
  { name: "San Francisco", country: "USA", flag: "🇺🇸", lat: 37.77, lng: -122.42 },
  { name: "Miami", country: "USA", flag: "🇺🇸", lat: 25.76, lng: -80.19 },
  { name: "Lima", country: "Peru", flag: "🇵🇪", lat: -12.05, lng: -77.04 },
  { name: "Cape Town", country: "South Africa", flag: "🇿🇦", lat: -33.92, lng: 18.42 },
  { name: "Hong Kong", country: "China", flag: "🇭🇰", lat: 22.32, lng: 114.17 },
  { name: "Melbourne", country: "Australia", flag: "🇦🇺", lat: -37.81, lng: 144.96 },
  { name: "Rio de Janeiro", country: "Brazil", flag: "🇧🇷", lat: -22.91, lng: -43.17 },
];

// Convert lat/lng to 3D position on sphere
export function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

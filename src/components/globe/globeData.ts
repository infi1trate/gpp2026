// Re-export city data from the central manifest for globe usage
import { cityManifest, type CityEntry } from "@/data/cityManifest";
export type { CityEntry };

export type GlobeCity = CityEntry;
export const globeCities = cityManifest;

// Convert lat/lng to 3D position on sphere
export function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

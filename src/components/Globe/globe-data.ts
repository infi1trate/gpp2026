export interface CityPhoto {
  url: string;
  alt: string;
}

export interface City {
  name: string;
  flag: string;
  lat: number;
  lng: number;
  photos: CityPhoto[];
}

export const cities: City[] = [
  {
    name: "New York",
    flag: "\ud83c\uddfa\ud83c\uddf8",
    lat: 40.7128,
    lng: -74.006,
    photos: [
      { url: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=600&fit=crop", alt: "New York City skyline" },
      { url: "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800&h=600&fit=crop", alt: "Times Square at night" },
      { url: "https://images.unsplash.com/photo-1522083165195-3424ed129620?w=800&h=600&fit=crop", alt: "Central Park aerial view" },
    ],
  },
  {
    name: "Tokyo",
    flag: "\ud83c\uddef\ud83c\uddf5",
    lat: 35.6762,
    lng: 139.6503,
    photos: [
      { url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=600&fit=crop", alt: "Tokyo Tower at sunset" },
      { url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&h=600&fit=crop", alt: "Shibuya crossing" },
      { url: "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=800&h=600&fit=crop", alt: "Traditional temple in Tokyo" },
    ],
  },
  {
    name: "London",
    flag: "\ud83c\uddec\ud83c\udde7",
    lat: 51.5074,
    lng: -0.1278,
    photos: [
      { url: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&h=600&fit=crop", alt: "Tower Bridge London" },
      { url: "https://images.unsplash.com/photo-1529655683826-aba9b3e77383?w=800&h=600&fit=crop", alt: "Big Ben and Parliament" },
      { url: "https://images.unsplash.com/photo-1486299267070-83823f5448dd?w=800&h=600&fit=crop", alt: "London Eye at dusk" },
    ],
  },
  {
    name: "Istanbul",
    flag: "\ud83c\uddf9\ud83c\uddf7",
    lat: 41.0082,
    lng: 28.9784,
    photos: [
      { url: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&h=600&fit=crop", alt: "Blue Mosque Istanbul" },
      { url: "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?w=800&h=600&fit=crop", alt: "Bosphorus Bridge" },
      { url: "https://images.unsplash.com/photo-1527838832700-5059252407fa?w=800&h=600&fit=crop", alt: "Grand Bazaar" },
    ],
  },
];

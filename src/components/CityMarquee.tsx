import { Pizza } from "lucide-react";

const cities = [
  "Addis Ababa", "Amsterdam", "Athens", "Atlanta", "Austin", "Bangalore", "Berlin",
  "Bogota", "Boston", "Buenos Aires", "Cairo", "Cape Town", "Chicago", "Dallas",
  "Denver", "Dubai", "Hong Kong", "Houston", "Istanbul", "Karachi", "Lagos",
  "Las Vegas", "Lima", "Lisbon", "London", "Los Angeles", "Madrid", "Manila",
  "Melbourne", "Mexico City", "Miami", "Milan", "Montreal", "Mumbai", "Munich",
  "Nairobi", "Nashville", "New York City", "Paris", "Portland", "Prague",
  "Rio de Janeiro", "San Francisco", "Santiago", "São Paulo", "Seattle", "Seoul",
  "Singapore", "Sydney", "Taipei", "Tel Aviv", "Tokyo", "Toronto", "Vancouver",
  "Vienna", "Warsaw", "Zurich"
];

const CityList = () => (
  <span className="flex items-center gap-0 shrink-0">
    {cities.map((city) => (
      <span key={city} className="flex items-center gap-0 shrink-0">
        <span className="font-hub text-xs text-foreground/50 tracking-wider uppercase whitespace-nowrap px-3">
          {city}
        </span>
        <Pizza className="w-2.5 h-2.5 text-primary/40 shrink-0" />
      </span>
    ))}
  </span>
);

const CityMarquee = () => {
  return (
    <section className="py-1.5 overflow-hidden bg-card/40 backdrop-blur-sm border-y border-border/20">
      <div className="flex whitespace-nowrap">
        <div className="flex" style={{ animation: "marquee 90s linear infinite" }}>
          <CityList />
          <CityList />
        </div>
      </div>
    </section>
  );
};

export default CityMarquee;

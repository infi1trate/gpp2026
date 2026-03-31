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
        <span className="font-hub text-sm md:text-base text-foreground/60 tracking-[0.2em] uppercase whitespace-nowrap px-5 md:px-7">
          {city}
        </span>
        <Pizza className="w-3.5 h-3.5 text-primary/50 shrink-0" />
      </span>
    ))}
  </span>
);

const CityMarquee = () => {
  return (
    <section className="py-4 md:py-5 mt-4 overflow-hidden bg-card/50 backdrop-blur-sm border-y border-border/30">
      <div className="flex whitespace-nowrap">
        <div className="flex" style={{ animation: "marquee 120s linear infinite" }}>
          <CityList />
          <CityList />
        </div>
      </div>
    </section>
  );
};

export default CityMarquee;

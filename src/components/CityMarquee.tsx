import { Pizza } from "lucide-react";
import { useState } from "react";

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

const CityList = ({ onHover }: { onHover: (city: string | null) => void }) => (
  <span className="flex items-center gap-0 shrink-0">
    {cities.map((city) => (
      <span
        key={city}
        className="flex items-center gap-0 shrink-0 group cursor-default"
        onMouseEnter={() => onHover(city)}
        onMouseLeave={() => onHover(null)}
      >
        <span className="font-hub text-base md:text-lg lg:text-xl tracking-[0.18em] uppercase whitespace-nowrap px-5 md:px-8 transition-colors duration-200 text-primary-foreground/70 group-hover:text-primary-foreground">
          {city}
        </span>
        <Pizza className="w-3.5 h-3.5 md:w-4 md:h-4 text-primary-foreground/30 shrink-0" />
      </span>
    ))}
  </span>
);

const CityMarquee = () => {
  const [paused, setPaused] = useState(false);
  const [, setHovered] = useState<string | null>(null);

  return (
    <div className="relative">
      {/* Ticker ribbon */}
      <section
        className="relative py-5 md:py-6 overflow-hidden"
        style={{
          background: "hsl(var(--primary))",
          boxShadow: "0 4px 24px hsla(5, 85%, 40%, 0.2), inset 0 1px 0 hsla(0,0%,100%,0.1)",
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => { setPaused(false); setHovered(null); }}
      >
        {/* Edge fades */}
        <div
          className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to right, hsl(var(--primary)), transparent)" }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: "linear-gradient(to left, hsl(var(--primary)), transparent)" }}
        />

        <div className="flex whitespace-nowrap">
          <div
            className="flex"
            style={{
              animation: "marquee 140s linear infinite",
              animationPlayState: paused ? "paused" : "running",
            }}
          >
            <CityList onHover={setHovered} />
            <CityList onHover={setHovered} />
          </div>
        </div>
      </section>

      {/* Smooth transition fade into next section */}
      <div
        className="h-16 md:h-24 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, hsla(5, 85%, 50%, 0.08), transparent)",
        }}
      />
    </div>
  );
};

export default CityMarquee;

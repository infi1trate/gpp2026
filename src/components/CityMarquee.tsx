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

const CityMarquee = () => {
  const marqueeContent = cities.map((city) => `🍕 ${city}`).join("   ");

  return (
    <section className="py-5 overflow-hidden bg-accent">
      <div className="flex whitespace-nowrap">
        <div className="animate-marquee flex gap-0">
          <span className="font-hub-display text-xl text-accent-foreground tracking-wider px-4">
            {marqueeContent}
          </span>
          <span className="font-hub-display text-xl text-accent-foreground tracking-wider px-4">
            {marqueeContent}
          </span>
        </div>
      </div>
    </section>
  );
};

export default CityMarquee;

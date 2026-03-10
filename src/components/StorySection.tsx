import { motion } from "framer-motion";

const stories = [
  {
    title: "The Origin",
    emoji: "📜",
    body: "On May 22, 2010, Laszlo Hanyecz bought two pizzas for 10,000 BTC — the first real-world Bitcoin transaction. Today, that's over $1B. Bitcoin Pizza Day was born.",
  },
  {
    title: "The Movement",
    emoji: "🚀",
    body: "PizzaDAO rallied a global community around one mission: free pizza for everyone. From a handful of cities to 500+, the decentralized pizza movement keeps growing.",
  },
  {
    title: "The Party",
    emoji: "🎊",
    body: "Every May 22, thousands gather worldwide to celebrate with free pizza, live music, and community vibes. It's the biggest decentralized party on Earth.",
  },
];

const StorySection = () => {
  return (
    <section id="about" className="py-28 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-hub-display text-4xl md:text-5xl text-center text-secondary-foreground mb-16"
        >
          The Story
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {stories.map((story, i) => (
            <motion.div
              key={story.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-background rounded-3xl p-8 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="text-4xl mb-4">{story.emoji}</div>
              <h3 className="font-hub-display text-2xl text-foreground mb-3">{story.title}</h3>
              <p className="font-body text-foreground/70 leading-relaxed">{story.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StorySection;

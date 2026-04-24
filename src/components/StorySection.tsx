import { motion } from "framer-motion";

const spring = { type: "spring" as const, stiffness: 100, damping: 18 };

const chapters = [
  {
    label: "Chapter I",
    kicker: "History",
    title: "The transaction that started it all",
    body: [
      "On May 22, 2010, Laszlo Hanyecz completed the first peer-to-peer purchase made entirely online — two pizzas, paid digitally.",
      "That single moment proved communities built around technology could create real-world value. PizzaDAO has celebrated it every year since 2021.",
    ],
    stat: { value: "GPP6", caption: "The sixth edition — and the most ambitious yet." },
  },
  {
    label: "Chapter II",
    kicker: "Mission",
    title: "Locally organized. Globally coordinated.",
    body: [
      "Local builders run the ground. PizzaDAO and its partners provide the infrastructure, funding, and network. The pizza is always free.",
      "This is community coordination at unprecedented scale — not a conference, not a brand activation, not a side event. A simultaneous, multi-continent celebration of the people who build technology that matters.",
    ],
    stat: { value: "500 cities", caption: "100+ countries. One day." },
  },
  {
    label: "Chapter III",
    kicker: "Impact",
    title: "We don't just throw parties. We build year-round.",
    body: [
      "Every week, our communities host education sessions, workshops, talks, and hands-on experiences that upskill builders across every city we operate in.",
      "Between events, we ship real technology. Real products. Real tools. Built by real people from the ground up.",
    ],
    stat: { value: "52 weeks", caption: "Of programming between every Global Pizza Party." },
  },
];

const timeline = [
  { year: "2010", label: "The transaction" },
  { year: "2021", label: "PizzaDAO begins" },
  { year: "2026", label: "GPP6 — global" },
];

const StorySection = () => {
  return (
    <section id="about" className="relative py-20 sm:py-28 md:py-36 overflow-hidden">
      {/* Soft atmospheric wash */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 30%, hsla(199,78%,82%,0.18) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-8">
        {/* ── Eyebrow ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring}
          className="flex items-center justify-center gap-3 mb-10 sm:mb-14"
        >
          <span className="h-px w-8 bg-border" />
          <span className="font-hub text-[10px] tracking-[0.4em] uppercase text-muted-foreground/70">
            The Story of GPP
          </span>
          <span className="h-px w-8 bg-border" />
        </motion.div>

        {/* ── Opening editorial statement ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.05 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="font-hub-display text-[2rem] sm:text-[2.75rem] md:text-[3.25rem] text-foreground leading-[1.1] tracking-[-0.015em]">
            10,000 BTC for two pizzas became
            <span className="block text-primary/90">the most generous movement on Earth.</span>
          </h2>
          <p className="prose-editorial text-muted-foreground mt-6 sm:mt-8 max-w-xl mx-auto">
            One transaction. Sixteen years. A worldwide celebration of the people who build technology that matters.
          </p>
        </motion.div>

        {/* ── Divider ── */}
        <motion.div
          className="mx-auto my-16 sm:my-20 md:my-24 w-px h-12 bg-border"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{ transformOrigin: "top" }}
        />

        {/* ── Three editorial chapters ── */}
        <div className="flex flex-col gap-16 sm:gap-20 md:gap-24">
          {chapters.map((ch, i) => (
            <motion.article
              key={ch.kicker}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ ...spring, delay: 0.05 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start"
            >
              {/* Left rail: chapter marker */}
              <div className="md:col-span-3">
                <div className="flex md:flex-col items-baseline md:items-start gap-3 md:gap-2">
                  <span className="font-data-lg text-[10px] tracking-[0.35em] uppercase text-muted-foreground/60 tabular-nums">
                    {ch.label}
                  </span>
                  <span className="font-hub-display text-2xl sm:text-3xl text-primary/90 leading-none">
                    {ch.kicker}
                  </span>
                </div>
                <div className="hidden md:block mt-5 h-px w-10 bg-primary/30" />
              </div>

              {/* Right column: title + body + stat */}
              <div className="md:col-span-9">
                <h3 className="font-hub-display text-[1.5rem] sm:text-[1.875rem] md:text-[2.125rem] text-foreground leading-[1.2] tracking-[-0.01em] max-w-2xl">
                  {ch.title}
                </h3>
                <div className="mt-5 sm:mt-6 space-y-4 max-w-2xl">
                  {ch.body.map((p, idx) => (
                    <p key={idx} className="prose-editorial text-muted-foreground leading-[1.75]">
                      {p}
                    </p>
                  ))}
                </div>

                {/* Inline stat callout */}
                <div className="mt-7 sm:mt-8 flex items-baseline gap-3 pt-5 border-t border-border/60 max-w-2xl">
                  <span className="font-hub-display text-xl sm:text-2xl text-foreground tabular-nums">
                    {ch.stat.value}
                  </span>
                  <span className="font-body text-sm text-muted-foreground/80">
                    {ch.stat.caption}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* ── Minimal timeline (proof, not primary) ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring}
          className="mt-20 sm:mt-28 md:mt-32"
        >
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-8">
              <span className="h-px w-6 bg-border" />
              <span className="font-hub text-[9px] tracking-[0.4em] uppercase text-muted-foreground/60">
                Sixteen years in three moments
              </span>
              <span className="h-px w-6 bg-border" />
            </div>

            <div className="relative">
              {/* Thin spine */}
              <div className="absolute top-[7px] left-0 right-0 h-px bg-border" />
              <div className="relative grid grid-cols-3 gap-4">
                {timeline.map((t, i) => (
                  <div
                    key={t.year}
                    className={`flex flex-col items-${i === 0 ? "start" : i === timeline.length - 1 ? "end" : "center"} text-${i === 0 ? "left" : i === timeline.length - 1 ? "right" : "center"}`}
                  >
                    <span
                      className="w-[14px] h-[14px] rounded-full bg-card border-2 border-primary/60"
                      aria-hidden
                    />
                    <span className="font-data-lg text-sm font-bold tabular-nums text-foreground mt-3">
                      {t.year}
                    </span>
                    <span className="font-body text-xs text-muted-foreground/70 mt-1">
                      {t.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Closing line ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.1 }}
          className="mt-20 sm:mt-28 text-center max-w-2xl mx-auto"
        >
          <div className="mx-auto w-10 h-[2px] rounded-full bg-primary/30 mb-8" />
          <p className="font-hub-display text-2xl sm:text-3xl md:text-[2.25rem] text-foreground leading-[1.25] tracking-[-0.01em]">
            GPP6 is not just a moment. It is a movement.
          </p>
          <p className="font-body text-base sm:text-lg text-muted-foreground/80 mt-5">
            Show up. Build something. Eat pizza.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default StorySection;

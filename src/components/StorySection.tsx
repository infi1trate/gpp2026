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
    <section
      id="about"
      className="relative py-24 sm:py-32 md:py-40 overflow-hidden"
      style={{
        // own chapter: deeper, richer ground than ambient sky
        background:
          "linear-gradient(180deg, hsla(199,78%,82%,0) 0%, hsla(199,55%,72%,0.55) 12%, hsla(220,30%,15%,0.04) 50%, hsla(199,55%,72%,0.55) 88%, hsla(199,78%,82%,0) 100%)",
      }}
    >
      {/* Top hairline — section frame */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />

      {/* Vignette + atmospheric depth */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 20%, hsla(0,0%,100%,0.35) 0%, transparent 60%), radial-gradient(ellipse 80% 60% at 50% 100%, hsla(220,30%,15%,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Subtle paper-grain texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035] mix-blend-multiply"
        aria-hidden
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />

      <div className="relative max-w-5xl mx-auto px-5 sm:px-8">
        {/* ── Eyebrow ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring}
          className="flex items-center justify-center gap-4 mb-12 sm:mb-16"
        >
          <span className="h-px w-10 bg-foreground/30" />
          <span className="font-hub text-[10px] sm:text-[11px] tracking-[0.5em] uppercase text-foreground/70 font-semibold">
            The Story of GPP
          </span>
          <span className="h-px w-10 bg-foreground/30" />
        </motion.div>

        {/* ── Iconic opening statement ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.05 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="font-hub-display text-[2.5rem] sm:text-[3.75rem] md:text-[4.75rem] text-foreground leading-[0.98] tracking-[-0.025em]">
            10,000 BTC for two pizzas
            <span className="block text-foreground/50 font-hub italic text-[1.5rem] sm:text-[2rem] md:text-[2.5rem] tracking-tight mt-3 mb-3 leading-tight">
              became
            </span>
            <span className="block text-primary leading-[1.02]">
              the most generous movement on Earth.
            </span>
          </h2>
          <p className="mt-8 sm:mt-10 max-w-xl mx-auto font-body text-base sm:text-lg text-foreground/65 leading-[1.6]">
            One transaction. Sixteen years. A worldwide celebration of the people who build technology that matters.
          </p>
        </motion.div>

        {/* ── Anchor moment: 2010 → 2026 archival marker ── */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.1 }}
          className="mt-20 sm:mt-28 md:mt-32 mb-20 sm:mb-28 md:mb-32"
        >
          <div className="relative max-w-3xl mx-auto">
            {/* faint orbit/route line motif */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 800 200"
              preserveAspectRatio="none"
              aria-hidden
            >
              <defs>
                <linearGradient id="route" x1="0" x2="1">
                  <stop offset="0" stopColor="hsl(var(--foreground))" stopOpacity="0" />
                  <stop offset="0.5" stopColor="hsl(var(--primary))" stopOpacity="0.5" />
                  <stop offset="1" stopColor="hsl(var(--foreground))" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 60 130 Q 400 -20 740 130"
                fill="none"
                stroke="url(#route)"
                strokeWidth="1.25"
                strokeDasharray="2 6"
              />
            </svg>

            <div className="relative flex items-center justify-between gap-6 sm:gap-10 px-2 sm:px-6">
              <div className="flex flex-col items-start">
                <span className="font-hub text-[9px] sm:text-[10px] tracking-[0.4em] uppercase text-foreground/55 mb-2">
                  Origin
                </span>
                <span className="font-hub-display text-[3rem] sm:text-[4.5rem] md:text-[5.5rem] leading-none text-foreground tabular-nums tracking-[-0.03em]">
                  2010
                </span>
              </div>

              <div className="flex-1 flex items-center justify-center">
                <span className="font-hub-display text-2xl sm:text-3xl text-primary/70 tracking-tight">
                  →
                </span>
              </div>

              <div className="flex flex-col items-end">
                <span className="font-hub text-[9px] sm:text-[10px] tracking-[0.4em] uppercase text-foreground/55 mb-2">
                  Today
                </span>
                <span className="font-hub-display text-[3rem] sm:text-[4.5rem] md:text-[5.5rem] leading-none text-primary tabular-nums tracking-[-0.03em]">
                  2026
                </span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <span className="font-hub text-[10px] tracking-[0.45em] uppercase text-foreground/45">
                Sixteen years of building in public
              </span>
            </div>
          </div>
        </motion.div>

        {/* ── Three editorial chapters ── */}
        <div className="flex flex-col gap-20 sm:gap-24 md:gap-28">
          {chapters.map((ch, i) => (
            <motion.article
              key={ch.kicker}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ ...spring, delay: 0.05 }}
              className="relative grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-start"
            >
              {/* Chapter top rule */}
              <div className="md:col-span-12 mb-2">
                <div className="h-px w-full bg-gradient-to-r from-foreground/20 via-foreground/8 to-transparent" />
              </div>

              {/* Left rail: chapter marker */}
              <div className="md:col-span-3">
                <div className="flex md:flex-col items-baseline md:items-start gap-3 md:gap-3">
                  <span className="font-hub text-[10px] tracking-[0.4em] uppercase text-foreground/55 tabular-nums font-semibold">
                    {ch.label}
                  </span>
                  <span className="font-hub-display text-3xl sm:text-4xl text-primary leading-none tracking-[-0.015em]">
                    {ch.kicker}
                  </span>
                </div>
                <div className="hidden md:block mt-6 h-[2px] w-12 bg-primary/60" />
              </div>

              {/* Right column: title + body + stat */}
              <div className="md:col-span-9">
                <h3 className="font-hub-display text-[1.75rem] sm:text-[2.25rem] md:text-[2.625rem] text-foreground leading-[1.1] tracking-[-0.02em] max-w-2xl">
                  {ch.title}
                </h3>
                <div className="mt-6 sm:mt-7 space-y-5 max-w-2xl">
                  {ch.body.map((p, idx) => (
                    <p
                      key={idx}
                      className="font-body text-[1.0625rem] sm:text-[1.125rem] text-foreground/75 leading-[1.7]"
                    >
                      {p}
                    </p>
                  ))}
                </div>

                {/* Inline stat callout */}
                <div className="mt-8 sm:mt-10 flex items-baseline gap-4 max-w-2xl">
                  <span className="h-[2px] w-8 bg-primary/70 self-center" />
                  <span className="font-hub-display text-2xl sm:text-3xl text-foreground tabular-nums tracking-[-0.01em]">
                    {ch.stat.value}
                  </span>
                  <span className="font-body text-sm sm:text-[15px] text-foreground/60 italic">
                    {ch.stat.caption}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* ── Refined museum-exhibit timeline ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={spring}
          className="mt-24 sm:mt-32 md:mt-36"
        >
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-4 mb-10">
              <span className="h-px w-8 bg-foreground/25" />
              <span className="font-hub text-[10px] tracking-[0.5em] uppercase text-foreground/55 font-semibold">
                Sixteen years in three moments
              </span>
              <span className="h-px w-8 bg-foreground/25" />
            </div>

            <div className="relative px-3 sm:px-6">
              {/* Spine with gradient */}
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                style={{ transformOrigin: "left" }}
                className="absolute top-[9px] left-3 right-3 sm:left-6 sm:right-6 h-[2px] bg-gradient-to-r from-foreground/25 via-primary/50 to-foreground/25"
              />
              <div className="relative grid grid-cols-3 gap-4">
                {timeline.map((t, i) => {
                  const align =
                    i === 0 ? "items-start text-left" : i === timeline.length - 1 ? "items-end text-right" : "items-center text-center";
                  return (
                    <motion.div
                      key={t.year}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ ...spring, delay: 0.2 + i * 0.1 }}
                      className={`flex flex-col ${align}`}
                    >
                      <span
                        className="w-[18px] h-[18px] rounded-full bg-card border-[2.5px] border-primary shadow-[0_2px_8px_hsla(5,85%,50%,0.25)]"
                        aria-hidden
                      />
                      <span className="font-hub-display text-xl sm:text-2xl tabular-nums text-foreground mt-4 tracking-[-0.01em]">
                        {t.year}
                      </span>
                      <span className="font-body text-xs sm:text-[13px] text-foreground/60 mt-1.5">
                        {t.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Poster-like finale ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...spring, delay: 0.1 }}
          className="mt-28 sm:mt-36 md:mt-44 text-center max-w-3xl mx-auto"
        >
          <div className="flex items-center justify-center gap-3 mb-10">
            <span className="h-px w-6 bg-primary/50" />
            <span className="w-1.5 h-1.5 rounded-full bg-primary/70" aria-hidden />
            <span className="h-px w-6 bg-primary/50" />
          </div>

          <p className="font-hub-display text-[2rem] sm:text-[3rem] md:text-[3.75rem] text-foreground leading-[1.05] tracking-[-0.025em]">
            GPP6 is not just a moment.
            <span className="block text-primary mt-2">It is a movement.</span>
          </p>

          <p className="font-hub text-sm sm:text-base tracking-[0.35em] uppercase text-foreground/55 mt-10 font-semibold">
            Show up · Build something · Eat pizza
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default StorySection;

import { motion } from "framer-motion";

const COPY_POOL = [
  "click me",
  "tap me 🍕",
  "don't miss",
  "free pizza??",
  "over here!",
  "bonus inside 👀",
  "this one!!",
  "hit this",
  "one more 👇",
  "lucky box 🍀",
];

let copyIndex = 0;

export function getRandomCopy(): string {
  // Shuffle through without immediate repeats
  copyIndex = (copyIndex + Math.floor(Math.random() * (COPY_POOL.length - 1)) + 1) % COPY_POOL.length;
  return COPY_POOL[copyIndex];
}

interface SpeechBubbleProps {
  text: string;
  side?: "left" | "right";
}

const SpeechBubble = ({ text, side = "right" }: SpeechBubbleProps) => {
  return (
    <motion.div
      className="absolute pointer-events-none select-none"
      style={{
        bottom: "100%",
        [side === "right" ? "left" : "right"]: "50%",
        marginBottom: "4px",
        zIndex: 10,
      }}
      initial={{ opacity: 0, scale: 0.8, y: 4 }}
      animate={{
        opacity: [0, 1, 1, 0],
        scale: [0.8, 1.02, 1, 0.95],
        y: [4, -2, -6, -14],
        rotate: [0, -1, 1, 0],
      }}
      transition={{ duration: 1.5, ease: "easeOut", times: [0, 0.15, 0.7, 1] }}
    >
      <div
        className="relative px-2.5 py-1 rounded-lg font-display text-[10px] sm:text-[11px] font-semibold whitespace-nowrap"
        style={{
          background: "hsla(0, 0%, 100%, 0.95)",
          color: "hsl(220, 30%, 15%)",
          boxShadow: "0 2px 8px hsla(0, 0%, 0%, 0.12)",
          border: "1px solid hsla(0, 0%, 0%, 0.06)",
        }}
      >
        {text}
        {/* Speech bubble tail */}
        <span
          className="absolute"
          style={{
            bottom: "-5px",
            left: "50%",
            transform: "translateX(-50%)",
            width: 0,
            height: 0,
            borderLeft: "5px solid transparent",
            borderRight: "5px solid transparent",
            borderTop: "5px solid hsla(0, 0%, 100%, 0.95)",
          }}
        />
      </div>
    </motion.div>
  );
};

export default SpeechBubble;

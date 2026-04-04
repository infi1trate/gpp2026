import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useEffect, useRef, useState } from "react";

const BonusReadyTag = () => {
  const { bonusReady } = usePizzaCounter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [shimmerDone, setShimmerDone] = useState(false);

  useEffect(() => {
    if (bonusReady) {
      const audio = new Audio("/sounds/power-up.mp3");
      audio.volume = 0.35;
      audio.play().catch(() => {});
      audioRef.current = audio;
      setShimmerDone(false);
      const timer = setTimeout(() => setShimmerDone(true), 900);
      return () => clearTimeout(timer);
    } else {
      setShimmerDone(false);
    }
  }, [bonusReady]);

  return (
    <AnimatePresence>
      {bonusReady && (
        <motion.div
          className="absolute pointer-events-none"
          style={{
            top: "-1.1rem",
            right: "-0.8rem",
            zIndex: 10,
          }}
          initial={{ opacity: 0, scale: 0.5, y: 8 }}
          animate={{
            opacity: 1,
            scale: [0.5, 1.1, 0.96, 1],
            y: [8, -3, 1, 0],
          }}
          exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.08 } }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.div
            className="flex flex-col items-center px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl"
            style={{
              background: "linear-gradient(145deg, hsla(220, 28%, 12%, 0.96), hsla(220, 22%, 18%, 0.96))",
              border: "1px solid hsla(38, 90%, 55%, 0.4)",
              boxShadow:
                "0 0 18px hsla(38, 90%, 52%, 0.2), 0 0 6px hsla(38, 90%, 52%, 0.12), 0 3px 12px hsla(0, 0%, 0%, 0.35)",
              backdropFilter: "blur(10px)",
            }}
            animate={{
              y: [0, -1.8, 0, 1.2, 0],
            }}
            transition={{
              duration: 3.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.6,
            }}
          >
            {/* Subtle inner glow */}
            <div
              className="absolute inset-0 rounded-xl pointer-events-none"
              style={{
                background: "radial-gradient(ellipse 80% 60% at 50% 30%, hsla(38, 90%, 55%, 0.08) 0%, transparent 70%)",
              }}
            />
            <span
              className="text-[10px] sm:text-[11px] font-display font-bold tracking-[0.15em] leading-none"
              style={{ color: "hsla(38, 95%, 65%, 1)" }}
            >
              BONUS READY ⚡
            </span>
            <span
              className="text-[8px] sm:text-[9px] font-display font-medium tracking-wider leading-none mt-1"
              style={{ color: "hsla(0, 0%, 100%, 0.5)" }}
            >
              tap the title
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BonusReadyTag;

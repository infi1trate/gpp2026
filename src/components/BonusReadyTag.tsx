import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useEffect, useRef, useState } from "react";

const BonusReadyTag = () => {
  const { bonusReady, skyDropReady } = usePizzaCounter();
  const isReady = bonusReady || skyDropReady;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [shimmerDone, setShimmerDone] = useState(false);

  useEffect(() => {
    if (isReady) {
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
  }, [isReady]);

  return (
    <AnimatePresence>
      {isReady && (
        <motion.div
          className="absolute pointer-events-none"
          style={{
            top: "-0.6rem",
            right: "-0.5rem",
            zIndex: 10,
          }}
          initial={{ opacity: 0, scale: 0.6, y: 6 }}
          animate={{
            opacity: 1,
            scale: [0.6, 1.12, 0.95, 1],
            y: [6, -2, 1, 0],
          }}
          exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.1 } }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <motion.div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: "linear-gradient(135deg, hsla(220, 25%, 14%, 0.95), hsla(220, 20%, 20%, 0.95))",
              border: "1px solid hsla(35, 85%, 55%, 0.45)",
              boxShadow: "0 0 10px hsla(35, 90%, 52%, 0.2), 0 2px 8px hsla(0, 0%, 0%, 0.3)",
              backdropFilter: "blur(8px)",
            }}
            animate={{
              y: [0, -1.5, 0, 1, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.5,
            }}
          >
            <span className="text-[10px] sm:text-xs font-display font-bold tracking-wider" style={{ color: "hsla(38, 95%, 65%, 1)" }}>
              {skyDropReady ? "SKY DROP" : "BONUS READY"}
            </span>
            <span className="text-[10px] sm:text-xs">{skyDropReady ? "🪂" : "⚡"}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BonusReadyTag;

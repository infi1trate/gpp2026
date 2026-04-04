import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useEffect, useRef } from "react";

const BonusReadyTag = () => {
  const { bonusReady, claimBonus } = usePizzaCounter();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (bonusReady) {
      const audio = new Audio("/sounds/power-up.mp3");
      audio.volume = 0.35;
      audio.play().catch(() => {});
      audioRef.current = audio;
    }
  }, [bonusReady]);

  return (
    <AnimatePresence>
      {bonusReady && (
        <motion.button
          className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 z-20 flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full cursor-pointer select-none pointer-events-auto"
          style={{
            background: "hsla(220, 35%, 13%, 0.94)",
            border: "1px solid hsla(40, 90%, 55%, 0.45)",
            boxShadow:
              "0 0 20px hsla(40, 90%, 55%, 0.15), 0 0 40px hsla(40, 90%, 55%, 0.06), 0 2px 8px hsla(0, 0%, 0%, 0.4)",
            backdropFilter: "blur(12px)",
          }}
          initial={{ opacity: 0, scale: 0.5, x: 10, y: -10 }}
          animate={{
            opacity: 1,
            scale: [1, 1.08, 0.97, 1],
            x: 0,
            y: [0, -2, 1, -1, 0],
            transition: {
              opacity: { duration: 0.2, ease: "easeOut" },
              scale: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] },
              x: { duration: 0.3, ease: "easeOut" },
              y: { duration: 4, repeat: Infinity, ease: "easeInOut", repeatType: "reverse" },
            },
          }}
          exit={{ opacity: 0, scale: 0.7, transition: { duration: 0.12 } }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={(e) => {
            e.stopPropagation();
            claimBonus();
            const audio = new Audio("/sounds/wow.mp3");
            audio.volume = 0.4;
            audio.play().catch(() => {});
          }}
        >
          {/* Subtle glow breathe */}
          <motion.span
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              border: "1px solid hsla(40, 90%, 55%, 0.3)",
            }}
            animate={{
              opacity: [0.4, 0.8, 0.4],
              scale: [1, 1.04, 1],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <span
            className="font-display font-bold text-[10px] sm:text-xs tracking-wide uppercase"
            style={{ color: "hsl(40, 90%, 68%)" }}
          >
            BONUS READY ⚡
          </span>
          <span
            className="font-body text-[8px] sm:text-[9px] tracking-wider uppercase"
            style={{ color: "hsla(0, 0%, 100%, 0.45)" }}
          >
            tap
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default BonusReadyTag;

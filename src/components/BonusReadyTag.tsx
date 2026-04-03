import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useEffect, useRef } from "react";

const BonusReadyTag = () => {
  const { bonusReady, claimBonus } = usePizzaCounter();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Play power-up sound when bonus becomes ready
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
          className="relative z-10 flex flex-col items-center gap-0.5 px-5 py-2.5 rounded-full cursor-pointer select-none pointer-events-auto"
          style={{
            background: "hsla(220, 30%, 12%, 0.92)",
            border: "1.5px solid hsla(45, 95%, 57%, 0.6)",
            boxShadow:
              "0 0 16px hsla(45, 95%, 57%, 0.25), inset 0 1px 2px hsla(0, 0%, 100%, 0.08), 0 4px 12px hsla(0, 0%, 0%, 0.3)",
            backdropFilter: "blur(8px)",
          }}
          initial={{ opacity: 0, y: 8, scale: 0.9 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: [1, 1.03, 1],
            transition: {
              opacity: { duration: 0.3, ease: "easeOut" },
              y: { duration: 0.4, ease: "easeOut" },
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
            },
          }}
          exit={{ opacity: 0, y: -6, scale: 0.9, transition: { duration: 0.15 } }}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            claimBonus();
            const audio = new Audio("/sounds/wow.mp3");
            audio.volume = 0.4;
            audio.play().catch(() => {});
          }}
        >
          <span
            className="font-display font-bold text-xs sm:text-sm tracking-wide"
            style={{ color: "hsl(45, 95%, 65%)" }}
          >
            🎯 BONUS READY
          </span>
          <span
            className="font-body text-[9px] sm:text-[10px] tracking-wider uppercase"
            style={{ color: "hsla(0, 0%, 100%, 0.55)" }}
          >
            Tap to activate
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default BonusReadyTag;

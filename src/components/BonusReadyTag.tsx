import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { useEffect, useRef } from "react";

/**
 * No longer renders its own UI — just handles the power-up sound
 * when bonus becomes ready. The headline itself is the affordance now.
 */
const BonusReadyTag = () => {
  const { bonusReady } = usePizzaCounter();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (bonusReady) {
      const audio = new Audio("/sounds/power-up.mp3");
      audio.volume = 0.35;
      audio.play().catch(() => {});
      audioRef.current = audio;
    }
  }, [bonusReady]);

  // No visual output — headline handles all bonus-ready visuals
  return null;
};

export default BonusReadyTag;

import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";

/**
 * Full-viewport bus animation.
 * On mobile: smaller, constrained to bottom half so it doesn't overlap headline/CTAs.
 * On desktop: full range as before.
 */
const HeroBus = () => {
  const [inFront, setInFront] = useState(true);
  const [visible, setVisible] = useState(false);
  const [topPercent, setTopPercent] = useState(30);
  const [duration, setDuration] = useState(28);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const isMobile = typeof window !== "undefined" && window.innerWidth < 640;

  const startLoop = useCallback(() => {
    // On mobile: keep bus in bottom 40% of screen (55–85%)
    // On desktop: full range (20–65%)
    const mobile = typeof window !== "undefined" && window.innerWidth < 640;
    if (mobile) {
      setTopPercent(55 + Math.random() * 30);
    } else {
      setTopPercent(20 + Math.random() * 45);
    }
    setDuration(24 + Math.random() * 10);
    setVisible(true);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => startLoop(), 2500);
    return () => clearTimeout(t);
  }, [startLoop]);

  const handleAnimationComplete = useCallback(() => {
    setVisible(false);
    setInFront((prev) => !prev);
    timeoutRef.current = setTimeout(() => startLoop(), 2000 + Math.random() * 3000);
  }, [startLoop]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <motion.div
      className="fixed pointer-events-none"
      style={{
        top: `${topPercent}%`,
        zIndex: inFront ? 50 : 4,
        width: "100vw",
        height: "auto",
      }}
      initial={{ x: "-22vw" }}
      animate={{ x: "105vw" }}
      transition={{
        duration,
        ease: "linear",
      }}
      onAnimationComplete={handleAnimationComplete}
    >
      <motion.img
        alt="Pizza balloon bus"
        src="/lovable-uploads/751b8828-a968-4c48-bc19-de5d45f37b76.png"
        className="w-[10rem] sm:w-[15.5rem] md:w-[19.5rem] lg:w-[22rem] drop-shadow-lg opacity-80 sm:opacity-100"
        animate={{
          y: [0, -14, -6, -18, -4, -12, 0],
          rotate: [0, 0.4, -0.3, 0.2, -0.4, 0.3, 0],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </motion.div>
  );
};

export default HeroBus;

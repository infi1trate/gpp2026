import { useState, useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { addCityPizzas } from "./CityPreviewCard";

interface BurstParticle {
  id: number;
  type: "slice" | "confetti";
  emoji?: string;
  color?: string;
  rotation: number;
  dx: number;
  dy: number;
}

interface Burst {
  id: number;
  x: number;
  y: number;
  particles: BurstParticle[];
}

const CONFETTI_COLORS = [
  "hsl(5, 85%, 50%)",
  "hsl(45, 95%, 55%)",
  "hsl(25, 90%, 55%)",
  "hsl(200, 80%, 55%)",
  "hsl(340, 75%, 55%)",
];

let particleId = 0;

function createBusBurst(x: number, y: number): Burst {
  const particles: BurstParticle[] = [];

  // 5x the box burst: 40 slices (vs 8) and 80 confetti (vs 16)
  for (let i = 0; i < 40; i++) {
    const angle = (i / 40) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    particles.push({
      id: ++particleId,
      type: "slice",
      emoji: "🍕",
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (80 + Math.random() * 160),
      dy: Math.sin(angle) * (80 + Math.random() * 140) - 60,
    });
  }

  for (let i = 0; i < 80; i++) {
    const angle = (i / 80) * Math.PI * 2 + (Math.random() - 0.5) * 1;
    particles.push({
      id: ++particleId,
      type: "confetti",
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (100 + Math.random() * 200),
      dy: Math.sin(angle) * (100 + Math.random() * 160) - 70,
    });
  }

  return { id: ++particleId, x, y, particles };
}

const HeroBus = () => {
  const [inFront, setInFront] = useState(true);
  const [visible, setVisible] = useState(false);
  const [topPx, setTopPx] = useState(200);
  const [duration, setDuration] = useState(28);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const { increment, selectedCitySlug, state } = usePizzaCounter();
  const blastActive = state.phase === "blast-announce" || state.phase === "blast-active";

  const startLoop = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw < 640;
    const tablet = vw >= 640 && vw < 1024;

    // Estimate bus image height to keep it fully visible
    const busHeight = mobile ? 60 : tablet ? 140 : 200;
    const maxTop = vh - busHeight - 16;

    if (mobile) {
      // Stay within the visible viewport: 30%-70% of available space
      const minTop = Math.round(vh * 0.3);
      setTopPx(minTop + Math.round(Math.random() * Math.max(0, maxTop - minTop)));
    } else {
      const minTop = Math.round(vh * 0.15);
      setTopPx(minTop + Math.round(Math.random() * Math.max(0, maxTop - minTop)));
    }
    setDuration(mobile ? 16 + Math.random() * 6 : 24 + Math.random() * 10);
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

  const handleBusClick = useCallback((e: React.MouseEvent) => {
    if (blastActive) return;
    // Play sound
    const audio = new Audio("/sounds/moltobene.ogg");
    audio.volume = 0.8;
    audio.play().catch(() => {});

    // Increment pizza counter (bus drops 5 pizzas)
    increment(40);
    if (selectedCitySlug) addCityPizzas(selectedCitySlug, 40);

    // Create burst at click position
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const burst = createBusBurst(cx, cy);
    setBursts((prev) => [...prev, burst]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burst.id));
    }, 3200);
  }, []);

  if (!visible) return null;

  return (
    <>
      <motion.div
        className="fixed pointer-events-none"
        style={{
          top: `${topPercent}%`,
          zIndex: inFront ? 50 : 4,
          width: "100%",
          height: "auto",
          opacity: inFront ? 1 : 0.25,
          transition: "opacity 0.3s ease",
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
          className={
            inFront
              ? "w-[15.5rem] sm:w-[18.5rem] md:w-[23.5rem] lg:w-[26.5rem] drop-shadow-lg cursor-pointer"
              : "w-[9rem] sm:w-[11rem] md:w-[14rem] lg:w-[16rem] drop-shadow-lg"
          }
          style={{ pointerEvents: inFront ? "auto" : "none" }}
          animate={{
            y: [0, -14, -6, -18, -4, -12, 0],
            rotate: [0, 0.4, -0.3, 0.2, -0.4, 0.3, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileHover={inFront ? {
            rotate: [0, -6, 5, -4, 3, -1, 0],
            transition: { duration: 0.5 },
          } : undefined}
          whileTap={inFront ? { scale: 0.95 } : undefined}
          onClick={inFront ? handleBusClick : undefined}
        />
      </motion.div>

      {/* Bus burst effects */}
      {bursts.length > 0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[70]" aria-hidden="true">
          {bursts.map((burst) => (
            <div key={burst.id} style={{ position: "absolute", left: burst.x, top: burst.y }}>
              {burst.particles.map((p) => (
                <span
                  key={p.id}
                  className="absolute"
                  style={{
                    animation:
                      p.type === "slice"
                        ? "bus-burst-slice 2.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards"
                        : "bus-burst-confetti 1.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards",
                    ["--dx" as string]: `${p.dx}px`,
                    ["--dy" as string]: `${p.dy}px`,
                    ["--rot" as string]: `${p.rotation}deg`,
                    fontSize: p.type === "slice" ? "28px" : "0",
                    left: "-10px",
                    top: "-10px",
                  }}
                >
                  {p.type === "slice" ? (
                    p.emoji
                  ) : (
                    <span
                      style={{
                        display: "block",
                        width: "6px",
                        height: "6px",
                        borderRadius: "1px",
                        backgroundColor: p.color,
                        transform: `rotate(${p.rotation}deg)`,
                      }}
                    />
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default HeroBus;

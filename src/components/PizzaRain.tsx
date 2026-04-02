import { useEffect, useState, useRef } from "react";

interface RainDrop {
  id: number;
  x: number;
  delay: number;
  duration: number;
  size: number;
  wobble: number;
}

let dropId = 0;

const TOTAL_DROPS = 1000;
const BATCH_SIZE = 80;
const BATCH_INTERVAL = 500;
const MAX_DOM_NODES = 240; // keep at most ~3 batches visible

function createBatch(stagger: number): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < BATCH_SIZE; i++) {
    drops.push({
      id: ++dropId,
      x: Math.random() * 100,
      delay: Math.random() * 0.6 + stagger * 0.1,
      duration: 2.5 + Math.random() * 2,
      size: 14 + Math.random() * 16,
      wobble: (Math.random() - 0.5) * 40,
    });
  }
  return drops;
}

interface PizzaRainProps {
  trigger: number;
}

const PizzaRain = ({ trigger }: PizzaRainProps) => {
  const [drops, setDrops] = useState<RainDrop[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const prevTrigger = useRef(0);

  useEffect(() => {
    if (trigger === 0 || trigger === prevTrigger.current) return;
    prevTrigger.current = trigger;

    // Clear previous
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDrops([]);

    const totalBatches = Math.ceil(TOTAL_DROPS / BATCH_SIZE);

    for (let b = 0; b < totalBatches; b++) {
      const t = setTimeout(() => {
        const batch = createBatch(b);
        setDrops((prev) => {
          // Trim old drops to keep DOM manageable
          const trimmed = prev.length > MAX_DOM_NODES
            ? prev.slice(prev.length - MAX_DOM_NODES + BATCH_SIZE)
            : prev;
          return [...trimmed, ...batch];
        });
      }, b * BATCH_INTERVAL);
      timers.current.push(t);
    }

    // Final cleanup
    const cleanupDelay = totalBatches * BATCH_INTERVAL + 5000;
    const ct = setTimeout(() => setDrops([]), cleanupDelay);
    timers.current.push(ct);

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [trigger]);

  if (drops.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden" aria-hidden="true">
      {drops.map((drop) => (
        <span
          key={drop.id}
          className="absolute"
          style={{
            left: `${drop.x}%`,
            top: "-30px",
            fontSize: `${drop.size}px`,
            animation: `pizza-rain-fall ${drop.duration}s ${drop.delay}s ease-in forwards`,
            ["--wobble" as string]: `${drop.wobble}px`,
            opacity: 0,
          }}
        >
          🍕
        </span>
      ))}
    </div>
  );
};

export default PizzaRain;

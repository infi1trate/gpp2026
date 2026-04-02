import { useEffect, useState, useRef, useCallback } from "react";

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
const BATCH_SIZE = 50;
const BATCH_INTERVAL = 400; // ms between batches — creates a trickle effect

function createBatch(): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < BATCH_SIZE; i++) {
    drops.push({
      id: ++dropId,
      x: Math.random() * 100,
      delay: Math.random() * 0.8,
      duration: 2.5 + Math.random() * 2,
      size: 14 + Math.random() * 16,
      wobble: (Math.random() - 0.5) * 40,
    });
  }
  return drops;
}

interface PizzaRainProps {
  active: boolean;
  onComplete?: () => void;
}

const PizzaRain = ({ active, onComplete }: PizzaRainProps) => {
  const [drops, setDrops] = useState<RainDrop[]>([]);
  const batchTimer = useRef<ReturnType<typeof setTimeout>>();
  const completeTimer = useRef<ReturnType<typeof setTimeout>>();
  const batchesSent = useRef(0);
  const stableOnComplete = useRef(onComplete);
  stableOnComplete.current = onComplete;

  useEffect(() => {
    if (!active) {
      setDrops([]);
      batchesSent.current = 0;
      return;
    }

    const totalBatches = Math.ceil(TOTAL_DROPS / BATCH_SIZE);

    const sendBatch = () => {
      if (batchesSent.current >= totalBatches) return;
      const batch = createBatch();
      batchesSent.current++;

      // Replace previous batch with new one to keep DOM small
      setDrops(batch);

      if (batchesSent.current < totalBatches) {
        batchTimer.current = setTimeout(sendBatch, BATCH_INTERVAL);
      } else {
        // Final batch — clear after animations finish
        completeTimer.current = setTimeout(() => {
          setDrops([]);
          stableOnComplete.current?.();
        }, 5000);
      }
    };

    sendBatch();

    return () => {
      if (batchTimer.current) clearTimeout(batchTimer.current);
      if (completeTimer.current) clearTimeout(completeTimer.current);
    };
  }, [active]);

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

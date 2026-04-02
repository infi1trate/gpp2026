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
const BATCH_SIZE = 50;
const BATCH_INTERVAL = 400;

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
  trigger: number; // increment to start a rain
}

const PizzaRain = ({ trigger }: PizzaRainProps) => {
  const [drops, setDrops] = useState<RainDrop[]>([]);
  const batchTimer = useRef<ReturnType<typeof setTimeout>>();
  const completeTimer = useRef<ReturnType<typeof setTimeout>>();
  const prevTrigger = useRef(0);

  useEffect(() => {
    if (trigger === 0 || trigger === prevTrigger.current) return;
    prevTrigger.current = trigger;

    // Clear any previous rain
    if (batchTimer.current) clearTimeout(batchTimer.current);
    if (completeTimer.current) clearTimeout(completeTimer.current);

    const totalBatches = Math.ceil(TOTAL_DROPS / BATCH_SIZE);
    let batchesSent = 0;

    const sendBatch = () => {
      if (batchesSent >= totalBatches) return;
      const batch = createBatch();
      batchesSent++;
      setDrops(batch);

      if (batchesSent < totalBatches) {
        batchTimer.current = setTimeout(sendBatch, BATCH_INTERVAL);
      } else {
        completeTimer.current = setTimeout(() => {
          setDrops([]);
        }, 5000);
      }
    };

    sendBatch();

    return () => {
      if (batchTimer.current) clearTimeout(batchTimer.current);
      if (completeTimer.current) clearTimeout(completeTimer.current);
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

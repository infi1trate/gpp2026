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

// We render in batches for performance — 200 visible DOM nodes at a time
const BATCH_SIZE = 200;
const TOTAL_DROPS = 5000;
const BATCHES = Math.ceil(TOTAL_DROPS / BATCH_SIZE);

function createBatch(batchIndex: number): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < BATCH_SIZE; i++) {
    drops.push({
      id: ++dropId,
      x: Math.random() * 100,
      delay: (batchIndex * 0.8) + Math.random() * 1.5,
      duration: 2 + Math.random() * 2.5,
      size: 14 + Math.random() * 18,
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
  const [batches, setBatches] = useState<RainDrop[][]>([]);
  const batchTimer = useRef<ReturnType<typeof setTimeout>>();
  const completeTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!active) {
      setBatches([]);
      return;
    }

    // Launch batches staggered
    const allBatches: RainDrop[][] = [];
    for (let b = 0; b < BATCHES; b++) {
      allBatches.push(createBatch(b));
    }

    // Add batches progressively
    let currentBatch = 0;
    const addNext = () => {
      if (currentBatch < allBatches.length) {
        setBatches(prev => [...prev, allBatches[currentBatch]]);
        currentBatch++;
        batchTimer.current = setTimeout(addNext, 600);
      }
    };
    addNext();

    // Clean up after all animations complete
    const totalDuration = (BATCHES * 0.8 + 1.5 + 4.5) * 1000;
    completeTimer.current = setTimeout(() => {
      setBatches([]);
      onComplete?.();
    }, totalDuration);

    return () => {
      if (batchTimer.current) clearTimeout(batchTimer.current);
      if (completeTimer.current) clearTimeout(completeTimer.current);
    };
  }, [active, onComplete]);

  if (batches.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[200] overflow-hidden" aria-hidden="true">
      {batches.map((batch, bi) =>
        batch.map((drop) => (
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
        ))
      )}
    </div>
  );
};

export default PizzaRain;

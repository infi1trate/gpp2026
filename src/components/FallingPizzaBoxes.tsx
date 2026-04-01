import pizzabox from "@/assets/pizzabox.png";
import { useState, useCallback, useRef } from "react";

interface FallingBox {
  left: string;
  size: string;
  delay: string;
  duration: string;
  mirrored: boolean;
  swayDuration: string;
  startAngle: number;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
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

const boxes: FallingBox[] = [
  { left: "2%", size: "85px", delay: "0s", duration: "18s", mirrored: true, swayDuration: "2.5s", startAngle: -12 },
  { left: "7%", size: "55px", delay: "-4s", duration: "22s", mirrored: false, swayDuration: "3.8s", startAngle: 8 },
  { left: "12%", size: "65px", delay: "-10s", duration: "20s", mirrored: true, swayDuration: "2.2s", startAngle: -5 },
  { left: "85%", size: "60px", delay: "-14s", duration: "19s", mirrored: true, swayDuration: "3.0s", startAngle: -18 },
  { left: "90%", size: "75px", delay: "-2s", duration: "23s", mirrored: false, swayDuration: "3.5s", startAngle: 10 },
  { left: "95%", size: "50px", delay: "-8s", duration: "21s", mirrored: true, swayDuration: "2.8s", startAngle: -8 },
  { left: "4%", size: "48px", delay: "-19s", duration: "26s", mirrored: false, swayDuration: "3.3s", startAngle: 5 },
  { left: "93%", size: "58px", delay: "-12s", duration: "24s", mirrored: false, swayDuration: "4.5s", startAngle: 20 },
];

const SLICES = ["🍕"];
const CONFETTI_COLORS = [
  "hsl(5, 85%, 50%)",    // primary red
  "hsl(45, 95%, 55%)",   // warm yellow
  "hsl(25, 90%, 55%)",   // orange
  "hsl(200, 80%, 55%)",  // sky blue
  "hsl(340, 75%, 55%)",  // pink
];

const MAX_ACTIVE_BURSTS = 3;
let particleIdCounter = 0;

function createBurst(x: number, y: number): Burst {
  const particles: BurstParticle[] = [];

  // 8 pizza slices
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    particles.push({
      id: ++particleIdCounter,
      x: 0, y: 0,
      type: "slice",
      emoji: SLICES[0],
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (60 + Math.random() * 100),
      dy: Math.sin(angle) * (60 + Math.random() * 80) - 40,
    });
  }

  // 16 confetti bits
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
    particles.push({
      id: ++particleIdCounter,
      x: 0, y: 0,
      type: "confetti",
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (80 + Math.random() * 140),
      dy: Math.sin(angle) * (80 + Math.random() * 100) - 50,
    });
  }

  return { id: ++particleIdCounter, x, y, particles };
}

const FallingPizzaBoxes = () => {
  const [hiddenBoxes, setHiddenBoxes] = useState<Set<number>>(new Set());
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burstCount = useRef(0);

  const handleClick = useCallback((e: React.MouseEvent, index: number) => {
    if (burstCount.current >= MAX_ACTIVE_BURSTS) return;
    if (hiddenBoxes.has(index)) return;

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const burst = createBurst(cx, cy);
    burstCount.current++;

    setHiddenBoxes(prev => new Set(prev).add(index));
    setBursts(prev => [...prev, burst]);

    // Remove burst after animation
    setTimeout(() => {
      setBursts(prev => prev.filter(b => b.id !== burst.id));
      burstCount.current--;
    }, 1200);

    // Respawn box after a delay
    setTimeout(() => {
      setHiddenBoxes(prev => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
    }, 4000);
  }, [hiddenBoxes]);

  return (
    <>
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[45]" aria-hidden="true">
        {boxes.map((box, i) => (
          <div
            key={i}
            className="absolute animate-pizzabox-fall"
            style={{
              left: box.left,
              animationDelay: box.delay,
              animationDuration: box.duration,
              opacity: hiddenBoxes.has(i) ? 0 : 1,
              transition: "opacity 0.15s ease-out, transform 0.15s ease-out",
              transform: hiddenBoxes.has(i) ? "scale(0.3)" : undefined,
              pointerEvents: "auto",
              cursor: "pointer",
            }}
            onClick={(e) => handleClick(e, i)}
          >
            <img
              src={pizzabox}
              alt=""
              className="animate-pizzabox-sway transition-transform duration-200 hover:scale-110"
              style={{
                width: box.size,
                transform: `${box.mirrored ? "scaleX(-1)" : ""} rotate(${box.startAngle}deg)`,
                animationDuration: box.swayDuration,
              }}
            />
          </div>
        ))}
      </div>

      {/* Burst effects layer */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[60]" aria-hidden="true">
        {bursts.map(burst => (
          <div key={burst.id} style={{ position: "absolute", left: burst.x, top: burst.y }}>
            {burst.particles.map(p => (
              <span
                key={p.id}
                className="absolute"
                style={{
                  animation: p.type === "slice"
                    ? "pizza-burst-slice 1.1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards"
                    : "pizza-burst-confetti 0.9s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards",
                  ["--dx" as string]: `${p.dx}px`,
                  ["--dy" as string]: `${p.dy}px`,
                  ["--rot" as string]: `${p.rotation}deg`,
                  fontSize: p.type === "slice" ? "20px" : "0",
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
    </>
  );
};

export default FallingPizzaBoxes;

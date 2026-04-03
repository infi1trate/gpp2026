import { useMemo } from "react";
import { usePrefersReducedMotion } from "@/hooks/use-performance";

interface ConfettiPiece {
  id: number;
  left: string;
  delay: string;
  duration: string;
  color: string;
  size: number;
  rotation: number;
}

const colors = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--pizza-green))",
  "hsl(var(--primary-foreground))",
  "hsl(var(--sky-deep))",
];

const Confetti = () => {
  const reduced = usePrefersReducedMotion();

  const pieces = useMemo<ConfettiPiece[]>(() => {
    if (reduced) return [];
    const count = window.innerWidth < 768 ? 4 : 8;
    const edgePositions = Array.from({ length: count }, () => {
      const r = Math.random();
      return r < 0.5 ? `${Math.random() * 14}%` : `${86 + Math.random() * 14}%`;
    });
    return edgePositions.map((left, i) => ({
      id: i,
      left,
      delay: `${-Math.random() * 20}s`,
      duration: `${10 + Math.random() * 10}s`,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 5 + Math.random() * 6,
      rotation: Math.random() * 360,
    }));
  }, [reduced]);

  if (reduced || pieces.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[2]" aria-hidden="true">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute animate-confetti-fall will-change-transform"
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        >
          <div
            className="animate-confetti-spin"
            style={{
              width: p.size,
              height: p.size * 0.6,
              backgroundColor: p.color,
              borderRadius: 2,
              transform: `rotate(${p.rotation}deg)`,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default Confetti;

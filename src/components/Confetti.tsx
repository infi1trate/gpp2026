import { useEffect, useState } from "react";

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
  const [pieces] = useState<ConfettiPiece[]>(() => {
    const edgePositions = Array.from({ length: 14 }, () => {
      const r = Math.random();
      return r < 0.5 ? `${Math.random() * 18}%` : `${82 + Math.random() * 18}%`;
    });
    return edgePositions.map((left, i) => ({
      id: i,
      left,
      delay: `${-Math.random() * 15}s`,
      duration: `${6 + Math.random() * 8}s`,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 8,
      rotation: Math.random() * 360,
    }));
  });

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[2]" aria-hidden="true">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="absolute animate-confetti-fall"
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

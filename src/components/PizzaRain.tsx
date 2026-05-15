import { useEffect, useRef } from "react";
import { getDeviceTier } from "@/hooks/use-performance";

interface PizzaRainProps {
  trigger: number;
}

interface PizzaDrop {
  drift: number;
  duration: number;
  font: string;
  rotation: number;
  size: number;
  spawnAt: number;
  spin: number;
  swayAmplitude: number;
  swaySeed: number;
  swaySpeed: number;
  x: number;
}

const SPAWN_WINDOW_MS = 12000;
const MIN_DURATION_MS = 2800;
const MAX_DURATION_MS = 4200;
const FADE_START = 0.82;

function getDropCount(): number {
  const tier = getDeviceTier();
  if (tier === "low") return 300;
  if (tier === "mid") return 600;
  return 1000;
}

function createDrops(width: number, count: number): PizzaDrop[] {
  return Array.from({ length: count }, (_, index) => {
    const size = 14 + Math.random() * 14;
    return {
      drift: (Math.random() - 0.5) * Math.min(width * 0.14, 96),
      duration: MIN_DURATION_MS + Math.random() * (MAX_DURATION_MS - MIN_DURATION_MS),
      font: `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`,
      rotation: Math.random() * Math.PI * 2,
      size,
      spawnAt: (index / count) * SPAWN_WINDOW_MS + Math.random() * 120,
      spin: (Math.random() - 0.5) * Math.PI * 3,
      swayAmplitude: 8 + Math.random() * 20,
      swaySeed: Math.random() * Math.PI * 2,
      swaySpeed: 2.6 + Math.random() * 2.2,
      x: Math.random() * width,
    };
  });
}

const PizzaRain = ({ trigger }: PizzaRainProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<number>();
  const prevTriggerRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || trigger === 0 || trigger === prevTriggerRef.current) return;

    prevTriggerRef.current = trigger;

    const context = canvas.getContext("2d");
    if (!context) return;

    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
    }

    // iOS Safari has a hard ~256MB decoded-bitmap budget per tab and is the
    // slowest at full-viewport Canvas2D fillText. Cap DPR at 1 on iOS to halve
    // pixel work without a visible difference at emoji sizes (~14-28px).
    const isIOS =
      typeof navigator !== "undefined" &&
      (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && (navigator as Navigator & { maxTouchPoints?: number }).maxTouchPoints! > 1));
    const dpr = isIOS ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.textAlign = "center";
      context.textBaseline = "middle";
    };

    resizeCanvas();
    const dropCount = getDropCount();
    const drops = createDrops(width, dropCount);
    const maxDuration = Math.max(...drops.map((drop) => drop.duration));
    const endAt = SPAWN_WINDOW_MS + maxDuration;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const elapsed = now - startTime;
      context.clearRect(0, 0, width, height);

      let hasVisibleDrops = false;

      for (const drop of drops) {
        const localTime = elapsed - drop.spawnAt;
        if (localTime < 0 || localTime > drop.duration) continue;

        hasVisibleDrops = true;
        const progress = localTime / drop.duration;
        const gravity = progress * progress;
        const sway = Math.sin(drop.swaySeed + progress * Math.PI * 2 * drop.swaySpeed) * drop.swayAmplitude;
        const x = drop.x + drop.drift * progress + sway;
        const y = -drop.size * 2 + (height + drop.size * 4) * gravity;
        const alpha = progress > FADE_START
          ? Math.max(0, 1 - (progress - FADE_START) / (1 - FADE_START))
          : 1;

        context.save();
        context.globalAlpha = alpha;
        context.translate(x, y);
        context.rotate(drop.rotation + drop.spin * progress);
        context.font = drop.font;
        context.fillText("🍕", 0, 0);
        context.restore();
      }

      if (elapsed < endAt || hasVisibleDrops) {
        frameRef.current = requestAnimationFrame(drawFrame);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    frameRef.current = requestAnimationFrame(drawFrame);
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      context.clearRect(0, 0, width, height);
    };
  }, [trigger]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[200]"
      style={{ contain: "strict" }}
    />
  );
};

export default PizzaRain;

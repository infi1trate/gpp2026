import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import cannonDefault from "@/assets/cannon-default.png";
import cannonOn from "@/assets/cannon-on.png";

const ROUND_DURATION = 32000;
const PIZZAS_PER_BLAST = 24;
const MAX_VISIBLE_EMOJIS = 80;
const EMOJI_COUNT_PER_BLAST = 10;

interface BlastEmoji {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number;
  speed: number;
  rotation: number;
  spin: number;
  initialSize: number;
}

interface Puff {
  id: number;
  x: number;
  y: number;
}

let puffId = 0;

// Pre-render pizza emoji to an offscreen canvas for performance
let emojiCanvas: HTMLCanvasElement | null = null;
function getEmojiCanvas(size: number): HTMLCanvasElement {
  if (emojiCanvas && emojiCanvas.width === size * 2) return emojiCanvas;
  emojiCanvas = document.createElement("canvas");
  emojiCanvas.width = size * 2;
  emojiCanvas.height = size * 2;
  const ctx = emojiCanvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
  ctx.fillText("🍕", size, size);
  return emojiCanvas;
}

const PizzaBlastBonus = () => {
  const { state, endBlastRound } = usePizzaCounter();
  const isAnnounce = state.phase === "blast-announce";
  const isActive = state.phase === "blast-active";
  const [firing, setFiring] = useState(false);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [bonusCount, setBonusCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [cannonX, setCannonX] = useState(0.5);
  const roundStartRef = useRef(0);
  const frameRef = useRef<number>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const emojisRef = useRef<BlastEmoji[]>([]);
  const bonusCountRef = useRef(0);
  const endBlastRoundRef = useRef(endBlastRound);
  endBlastRoundRef.current = endBlastRound;
  const cannonXRef = useRef(0.5);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => { bonusCountRef.current = bonusCount; }, [bonusCount]);
  useEffect(() => { cannonXRef.current = cannonX; }, [cannonX]);

  // Track mouse/touch for cannon X
  useEffect(() => {
    if (!isActive && !isAnnounce) return;
    const handler = (e: MouseEvent) => {
      cannonXRef.current = e.clientX / window.innerWidth;
      setCannonX(cannonXRef.current);
    };
    const touchHandler = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        cannonXRef.current = e.touches[0].clientX / window.innerWidth;
        setCannonX(cannonXRef.current);
      }
    };
    window.addEventListener("mousemove", handler);
    window.addEventListener("touchmove", touchHandler, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handler);
      window.removeEventListener("touchmove", touchHandler);
    };
  }, [isActive, isAnnounce]);

  // Background music during blast round
  useEffect(() => {
    if (isAnnounce || isActive) {
      const audio = new Audio("/sounds/tarantella.mp3");
      audio.loop = true;
      audio.volume = 0.22;
      audio.currentTime = 5;
      audio.play().catch(() => {});
      bgMusicRef.current = audio;
      return () => {
        audio.pause();
        audio.currentTime = 0;
        bgMusicRef.current = null;
      };
    }
  }, [isAnnounce, isActive]);

  // Round timer
  useEffect(() => {
    if (isActive) {
      roundStartRef.current = Date.now();
      setBonusCount(0);
      setTimeLeft(ROUND_DURATION);
      emojisRef.current = [];

      const timer = setInterval(() => {
        const elapsed = Date.now() - roundStartRef.current;
        const remaining = Math.max(0, ROUND_DURATION - elapsed);
        setTimeLeft(remaining);
        if (remaining <= 0) {
          clearInterval(timer);
          endBlastRoundRef.current(bonusCountRef.current);
        }
      }, 100);

      return () => clearInterval(timer);
    }
  }, [isActive]);

  // Scroll to top when blast starts so globe is centered
  useEffect(() => {
    if (isAnnounce || isActive) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [isAnnounce, isActive]);

  // Canvas rendering — emojis fly from cannon tip toward viewport center, shrinking
  useEffect(() => {
    if (!isActive) {
      emojisRef.current = [];
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pre-render emoji sprite at max size
    const spriteSize = 64;
    const sprite = getEmojiCanvas(spriteSize);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      let writeIdx = 0;
      const emojis = emojisRef.current;

      for (let i = 0; i < emojis.length; i++) {
        const e = emojis[i];
        e.progress += 0.008 + e.speed * 0.0008;
        const t = e.progress;
        if (t >= 1) continue;

        // Ease-out interpolation
        const eased = 1 - (1 - t) * (1 - t);
        const currentX = e.x + (e.targetX - e.x) * eased;
        const currentY = e.y + (e.targetY - e.y) * eased;

        // Shrink: start large, end tiny
        const scale = Math.max(0.05, 1 - t * 0.9);
        const drawSize = e.initialSize * scale;
        if (drawSize < 3) continue;

        const alpha = Math.max(0, 1 - t * 1.3);
        e.rotation += e.spin;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(currentX, currentY);
        ctx.rotate(e.rotation);
        // Draw from pre-rendered sprite, scaled
        const halfDraw = drawSize / 2;
        ctx.drawImage(sprite, 0, 0, spriteSize * 2, spriteSize * 2, -halfDraw, -halfDraw, drawSize, drawSize);
        ctx.restore();

        emojis[writeIdx++] = e;
      }
      emojisRef.current.length = Math.min(writeIdx, MAX_VISIBLE_EMOJIS);

      frameRef.current = requestAnimationFrame(draw);
    };

    frameRef.current = requestAnimationFrame(draw);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      ctx.clearRect(0, 0, w, h);
    };
  }, [isActive]);

  const handleBlast = useCallback(() => {
    if (!isActive) return;
    if (Date.now() - roundStartRef.current > ROUND_DURATION) return;

    setFiring(true);
    setTimeout(() => setFiring(false), 200);

    const audio = new Audio("/sounds/pizza-explosion.mp3");
    audio.volume = 0.2;
    audio.playbackRate = 1.2 + Math.random() * 0.3;
    audio.play().catch(() => {});

    // Cannon tip position — cannon center is at mouse X via translateX(-50%)
    const cannonPxWidth = window.innerWidth >= 768 ? 400 : window.innerWidth >= 640 ? 320 : 240;
    const cx = cannonXRef.current * window.innerWidth;
    const tipY = window.innerHeight - cannonPxWidth * 0.92; // tip at very top of cannon image

    // Puff at tip
    const newPuff = { id: ++puffId, x: cx, y: tipY };
    setPuffs(prev => [...prev.slice(-3), newPuff]);
    setTimeout(() => setPuffs(prev => prev.filter(p => p.id !== newPuff.id)), 600);

    // Target: center of viewport (earth)
    const targetX = window.innerWidth / 2;
    const targetY = window.innerHeight * 0.42;

    const emojis = emojisRef.current;
    for (let i = 0; i < EMOJI_COUNT_PER_BLAST; i++) {
      emojis.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: tipY - 10 + (Math.random() - 0.5) * 20,
        targetX: targetX + (Math.random() - 0.5) * 140,
        targetY: targetY + (Math.random() - 0.5) * 100,
        progress: 0,
        speed: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.1,
        initialSize: 40 + Math.random() * 30,
      });
    }
    // Trim if over limit
    if (emojis.length > MAX_VISIBLE_EMOJIS) {
      emojisRef.current = emojis.slice(-MAX_VISIBLE_EMOJIS);
    }

    setBonusCount(prev => prev + PIZZAS_PER_BLAST);
  }, [isActive]);

  // Tap anywhere
  useEffect(() => {
    if (!isActive) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      handleBlast();
    };
    window.addEventListener("click", handler);
    window.addEventListener("touchstart", handler, { passive: false });
    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("touchstart", handler);
    };
  }, [isActive, handleBlast]);

  if (!isAnnounce && !isActive) return null;

  // Cannon pixel position — barrel tip offset from center (adjust if barrel isn't centered in image)
  const cannonPxWidth = typeof window !== "undefined" ? (window.innerWidth >= 768 ? 400 : window.innerWidth >= 640 ? 320 : 240) : 300;
  const cannonPixelLeft = cannonX * (typeof window !== "undefined" ? window.innerWidth : 1000) - cannonPxWidth / 2;

  return (
    <>
      {/* Dark vignette — clear center for earth */}
      <motion.div
        className="fixed inset-0 z-[150]"
        style={{
          background: "radial-gradient(ellipse 45% 40% at 50% 42%, hsla(220, 30%, 8%, 0.05) 0%, hsla(220, 30%, 5%, 0.8) 55%, hsla(220, 30%, 3%, 0.95) 100%)",
          pointerEvents: isActive ? "auto" : "none",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
      />

      {/* Announcement */}
      <AnimatePresence>
        {isAnnounce && (
          <motion.div
            className="fixed inset-0 z-[160] flex flex-col items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="text-center"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div
                className="font-hub-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-wide"
                style={{
                  color: "hsl(var(--pizza-yellow))",
                  textShadow: "0 4px 24px hsla(45, 95%, 55%, 0.5), 0 2px 8px hsla(220, 30%, 10%, 0.3)",
                }}
              >
                🎯 PIZZA BLAST BONUS
              </div>
              <motion.div
                className="mt-3 font-display text-lg sm:text-xl"
                style={{ color: "hsl(var(--primary-foreground))" }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Tap anywhere to launch! 🍕
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pizza emoji canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[170]"
        style={{ contain: "strict" }}
      />

      {/* Puff effects */}
      <AnimatePresence>
        {puffs.map(p => (
          <motion.div
            key={p.id}
            className="fixed pointer-events-none z-[175] text-4xl"
            style={{ left: p.x - 20, top: p.y - 20 }}
            initial={{ scale: 0.3, opacity: 1 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            💨
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Cannon — 2x size, tracks mouse horizontally */}
      <AnimatePresence>
        {(isAnnounce || isActive) && (
          <motion.div
            className="fixed z-[165] pointer-events-none"
            style={{ bottom: 0, left: cannonPixelLeft, width: cannonPxWidth }}
            initial={{ y: 300 }}
            animate={{ y: isActive ? 0 : 20 }}
            exit={{ y: 400 }}
            transition={
              isAnnounce
                ? { type: "spring", stiffness: 200, damping: 18, delay: 0.2 }
                : { type: "spring", stiffness: 250, damping: 22 }
            }
          >
            <motion.img
              src={firing ? cannonOn : cannonDefault}
              alt="Pizza Cannon"
              className="w-[240px] sm:w-[320px] md:w-[400px]"
              animate={firing ? { y: [0, 8, -4, 0], rotate: [0, -2, 1, 0] } : { y: 0 }}
              transition={{ duration: 0.2 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bonus counter */}
      {isActive && (
        <motion.div
          className="fixed z-[180] pointer-events-none"
          style={{ top: "2rem", left: "50%", x: "-50%" }}
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
        >
          <div
            className="flex flex-col items-center gap-1 px-6 py-3 rounded-2xl"
            style={{
              background: "hsla(0, 0%, 0%, 0.7)",
              backdropFilter: "blur(12px)",
            }}
          >
            <span className="font-display font-bold text-2xl sm:text-3xl tabular-nums" style={{ color: "hsl(var(--pizza-yellow))" }}>
              BONUS +{bonusCount}
            </span>
            <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "hsla(0, 0%, 100%, 0.15)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: "hsl(var(--primary))" }}
                animate={{ width: `${(timeLeft / ROUND_DURATION) * 100}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <span className="text-[10px] font-display" style={{ color: "hsla(0, 0%, 100%, 0.6)" }}>
              {(timeLeft / 1000).toFixed(1)}s remaining
            </span>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default PizzaBlastBonus;

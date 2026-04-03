import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import cannonDefault from "@/assets/cannon-default.png";
import cannonOn from "@/assets/cannon-on.png";

const ROUND_DURATION = 5000; // 5 seconds
const PIZZAS_PER_BLAST = 24;
const MAX_VISIBLE_EMOJIS = 60;

interface BlastEmoji {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  rotation: number;
  spin: number;
  size: number;
}

interface Puff {
  id: number;
  x: number;
  y: number;
}

let emojiId = 0;
let puffId = 0;

const PizzaBlastBonus = () => {
  const { state, endBlastRound, increment } = usePizzaCounter();
  const isAnnounce = state.phase === "blast-announce";
  const isActive = state.phase === "blast-active";
  const [firing, setFiring] = useState(false);
  const [puffs, setPuffs] = useState<Puff[]>([]);
  const [bonusCount, setBonusCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const roundStartRef = useRef(0);
  const frameRef = useRef<number>();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const emojisRef = useRef<BlastEmoji[]>([]);
  const bonusCountRef = useRef(0);
  const endBlastRoundRef = useRef(endBlastRound);
  endBlastRoundRef.current = endBlastRound;

  useEffect(() => { bonusCountRef.current = bonusCount; }, [bonusCount]);

  // Start the round when blast-active phase begins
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

  // Canvas-based emoji rendering for performance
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
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const GRAVITY = 0.12;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const alive: BlastEmoji[] = [];

      for (const e of emojisRef.current) {
        e.x += Math.cos(e.angle) * e.speed * 0.3;
        e.y += Math.sin(e.angle) * e.speed * 0.3 + GRAVITY * 4;
        e.speed *= 0.985;
        e.rotation += e.spin;

        if (e.y < h + 40 && e.x > -40 && e.x < w + 40) {
          alive.push(e);
          const alpha = Math.max(0, Math.min(1, 1 - (e.y - h * 0.7) / (h * 0.3)));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(e.x, e.y);
          ctx.rotate(e.rotation);
          ctx.font = `${e.size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
          ctx.fillText("🍕", 0, 0);
          ctx.restore();
        }
      }

      emojisRef.current = alive.slice(-MAX_VISIBLE_EMOJIS);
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

    // Swap to firing image briefly
    setFiring(true);
    setTimeout(() => setFiring(false), 200);

    // Sound
    const audio = new Audio("/sounds/pizza-explosion.mp3");
    audio.volume = 0.5;
    audio.playbackRate = 1.2 + Math.random() * 0.3;
    audio.play().catch(() => {});

    // Add puff
    const newPuff = { id: ++puffId, x: window.innerWidth / 2, y: window.innerHeight - 180 };
    setPuffs(prev => [...prev.slice(-3), newPuff]);
    setTimeout(() => setPuffs(prev => prev.filter(p => p.id !== newPuff.id)), 600);

    // Create emoji burst from cannon position
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight - 140;
    const newEmojis: BlastEmoji[] = [];
    for (let i = 0; i < 12; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.2; // upward spread
      newEmojis.push({
        id: ++emojiId,
        x: cx + (Math.random() - 0.5) * 30,
        y: cy - 20,
        angle,
        speed: 12 + Math.random() * 14,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.15,
        size: 18 + Math.random() * 14,
      });
    }
    emojisRef.current = [...emojisRef.current, ...newEmojis].slice(-MAX_VISIBLE_EMOJIS);

    // Score
    setBonusCount(prev => prev + PIZZAS_PER_BLAST);
    increment(PIZZAS_PER_BLAST);
  }, [isActive, increment]);

  // Handle tap anywhere during active round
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

  return (
    <>
      {/* Dim overlay */}
      <motion.div
        className="fixed inset-0 z-[150]"
        style={{ background: "hsla(220, 30%, 10%, 0.4)", pointerEvents: isActive ? "auto" : "none" }}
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

      {/* Cannon */}
      <AnimatePresence>
        {(isAnnounce || isActive) && (
          <motion.div
            className="fixed z-[165] pointer-events-none"
            style={{ bottom: 0, left: "50%", x: "-50%" }}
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
              className="w-[120px] sm:w-[160px] md:w-[200px]"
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

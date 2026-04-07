import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import bennyChute from "@/assets/benny-chute.png";

// ── Config ──
const ROUND_DURATION = 14000; // 14s total
const EARLY_END = 0.3;       // 0-30% = early sky
const MID_END = 0.7;         // 30-70% = mid sky
// 70-100% = final approach

const SPAWN_INTERVAL_EARLY = 600;
const SPAWN_INTERVAL_MID = 350;
const SPAWN_INTERVAL_FINAL = 280;

const BENNY_SIZE = 100;
const ITEM_SIZE = 38;
const COLLECT_RADIUS = 52;

// ── Collectible types ──
interface Collectible {
  id: number;
  type: "pizza" | "bitcoin" | "basil" | "pepper" | "cheese" | "shroom" | "pineapple" | "bluecheese";
  x: number;       // 0-1 normalized
  y: number;       // 0-1 normalized (moves upward as Benny descends)
  speed: number;   // upward drift speed
  collected: boolean;
  wobble: number;  // phase offset for horizontal sway
}

const REWARD_ITEMS = [
  { type: "pizza" as const, emoji: "🍕", points: 25, weight: 40 },
  { type: "basil" as const, emoji: "🌿", points: 15, weight: 15 },
  { type: "pepper" as const, emoji: "🌶️", points: 20, weight: 12 },
  { type: "cheese" as const, emoji: "🧀", points: 30, weight: 10 },
  { type: "bitcoin" as const, emoji: "₿", points: 0, weight: 8, multiplier: true },
];

const RISK_ITEMS = [
  { type: "shroom" as const, emoji: "🍄", weight: 6 },
  { type: "pineapple" as const, emoji: "🍍", weight: 5 },
  { type: "bluecheese" as const, emoji: "🫕", weight: 4 },
];

let nextId = 0;

function pickItem(phase: "early" | "mid" | "final"): Collectible["type"] {
  const rewards = REWARD_ITEMS;
  const risks = phase === "early" ? [] : RISK_ITEMS;
  const pool = [...rewards, ...risks];
  const totalWeight = pool.reduce((s, i) => s + i.weight, 0);
  let r = Math.random() * totalWeight;
  for (const item of pool) {
    r -= item.weight;
    if (r <= 0) return item.type;
  }
  return "pizza";
}

function getEmoji(type: Collectible["type"]): string {
  const all = [...REWARD_ITEMS, ...RISK_ITEMS];
  return all.find(i => i.type === type)?.emoji ?? "🍕";
}

function getPoints(type: Collectible["type"]): number {
  const item = REWARD_ITEMS.find(i => i.type === type);
  return item?.points ?? 0;
}

function isRisk(type: Collectible["type"]): boolean {
  return RISK_ITEMS.some(i => i.type === type);
}

function isBitcoin(type: Collectible["type"]): boolean {
  return type === "bitcoin";
}

// ── Floating score popup ──
interface FloatingScore {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}
let scoreId = 0;

// ── Particle trail ──
interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  emoji: string;
}
let particleId = 0;

const SkyDrop = () => {
  const { blastState, endSkyDrop } = usePizzaCounter();
  const isIntro = blastState === "skydrop_intro";
  const isActive = blastState === "skydrop_active";
  const isScore = blastState === "skydrop_score";
  const isOutro = blastState === "skydrop_outro";
  const isVisible = isIntro || isActive || isScore || isOutro;

  const [bennyX, setBennyX] = useState(0.5);
  const targetXRef = useRef(0.5);
  const currentXRef = useRef(0.5);
  const [progress, setProgress] = useState(0); // 0→1 descent progress
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [multiplier, setMultiplier] = useState(1);
  const multiplierRef = useRef(1);
  const [items, setItems] = useState<Collectible[]>([]);
  const itemsRef = useRef<Collectible[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const [debuff, setDebuff] = useState<string | null>(null);
  const debuffTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const [phase, setPhase] = useState<"intro" | "early" | "mid" | "final" | "score">("intro");
  const [globeScale, setGlobeScale] = useState(0.3);
  const [showReady, setShowReady] = useState(false);
  const roundStartRef = useRef(0);
  const frameRef = useRef<number>();
  const spawnTimerRef = useRef(0);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);

  // ── Mouse/touch tracking ──
  useEffect(() => {
    if (!isActive && !isIntro) return;
    const onMouse = (e: MouseEvent) => {
      targetXRef.current = e.clientX / window.innerWidth;
    };
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        targetXRef.current = e.touches[0].clientX / window.innerWidth;
      }
    };
    window.addEventListener("mousemove", onMouse);
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [isActive, isIntro]);

  // ── Intro sequence ──
  useEffect(() => {
    if (!isIntro) return;
    setScore(0);
    scoreRef.current = 0;
    setMultiplier(1);
    multiplierRef.current = 1;
    setItems([]);
    itemsRef.current = [];
    setParticles([]);
    particlesRef.current = [];
    setDebuff(null);
    setProgress(0);
    setPhase("intro");
    setGlobeScale(0.3);
    setShowReady(false);
    currentXRef.current = 0.5;
    targetXRef.current = 0.5;
    setBennyX(0.5);

    window.scrollTo({ top: 0, behavior: "smooth" });

    const t1 = setTimeout(() => setShowReady(true), 800);
    const t2 = setTimeout(() => {
      setShowReady(false);
      setPhase("early");
    }, 2200);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isIntro]);

  // ── Background music ──
  useEffect(() => {
    if (isIntro || isActive) {
      const audio = new Audio("/sounds/tarantella.mp3");
      audio.loop = true;
      audio.volume = 0.15;
      audio.currentTime = 20;
      audio.playbackRate = 0.85;
      audio.play().catch(() => {});
      bgMusicRef.current = audio;
      return () => {
        const a = audio;
        const fadeOut = () => {
          if (a.volume > 0.02) { a.volume = Math.max(0, a.volume - 0.015); requestAnimationFrame(fadeOut); }
          else { a.pause(); }
        };
        fadeOut();
        bgMusicRef.current = null;
      };
    }
  }, [isIntro, isActive]);

  // ── Main game loop ──
  useEffect(() => {
    if (!isActive) return;
    roundStartRef.current = Date.now();
    spawnTimerRef.current = 0;

    const loop = () => {
      const elapsed = Date.now() - roundStartRef.current;
      const prog = Math.min(elapsed / ROUND_DURATION, 1);
      setProgress(prog);

      // Phase
      const currentPhase = prog < EARLY_END ? "early" : prog < MID_END ? "mid" : "final";
      setPhase(currentPhase);

      // Globe scale
      setGlobeScale(0.3 + prog * 0.5);

      // Smooth Benny X with easing
      const slippery = debuff === "slippery";
      const reversed = debuff === "reversed";
      let target = targetXRef.current;
      if (reversed) target = 1 - target;
      const ease = slippery ? 0.03 : 0.08;
      currentXRef.current += (target - currentXRef.current) * ease;
      setBennyX(currentXRef.current);

      // Spawn items
      const spawnInterval = currentPhase === "early" ? SPAWN_INTERVAL_EARLY
        : currentPhase === "mid" ? SPAWN_INTERVAL_MID : SPAWN_INTERVAL_FINAL;
      spawnTimerRef.current += 16;
      if (spawnTimerRef.current >= spawnInterval) {
        spawnTimerRef.current = 0;
        const newItem: Collectible = {
          id: nextId++,
          type: pickItem(currentPhase),
          x: 0.08 + Math.random() * 0.84,
          y: 1.1, // start below viewport, will rise
          speed: 0.008 + Math.random() * 0.006,
          collected: false,
          wobble: Math.random() * Math.PI * 2,
        };
        itemsRef.current.push(newItem);
      }

      // Move items upward + check collection
      const bennyScreenX = currentXRef.current;
      const bennyScreenY = 0.28; // Benny's fixed vertical position
      const collectR = COLLECT_RADIUS / window.innerWidth;

      const alive: Collectible[] = [];
      for (const item of itemsRef.current) {
        if (item.collected) continue;
        item.y -= item.speed;
        item.x += Math.sin(Date.now() * 0.003 + item.wobble) * 0.0008;

        // Collection check
        const dx = item.x - bennyScreenX;
        const dy = item.y - bennyScreenY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < collectR) {
          item.collected = true;
          // Handle collection
          if (isBitcoin(item.type)) {
            const newMult = Math.min(multiplierRef.current + 0.5, 4);
            multiplierRef.current = newMult;
            setMultiplier(newMult);
            addFloatingScore(item.x, item.y, `${newMult}x`, "hsl(45, 100%, 55%)");
            playCollectSound("bitcoin");
          } else if (isRisk(item.type)) {
            const debuffType = item.type === "shroom" ? "slippery"
              : item.type === "pineapple" ? "reversed" : "slow";
            setDebuff(debuffType);
            if (debuffTimeoutRef.current) clearTimeout(debuffTimeoutRef.current);
            debuffTimeoutRef.current = setTimeout(() => setDebuff(null), 2500);
            addFloatingScore(item.x, item.y, debuffType === "reversed" ? "REVERSED!" : debuffType === "slippery" ? "SLIPPERY!" : "SLOW!", "hsl(0, 80%, 60%)");
            playCollectSound("risk");
          } else {
            const pts = Math.round(getPoints(item.type) * multiplierRef.current);
            scoreRef.current += pts;
            setScore(scoreRef.current);
            addFloatingScore(item.x, item.y, `+${pts}`, "hsl(140, 70%, 50%)");
            playCollectSound("collect");
          }
          // Spawn particles on collection
          spawnParticles(item.x, item.y);
          continue;
        }

        if (item.y > -0.1) alive.push(item);
      }
      itemsRef.current = alive;
      setItems([...alive]);

      // Update particles
      const aliveP: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy -= 0.0001; // slight upward drift
        p.life -= 16;
        if (p.life > 0) aliveP.push(p);
      }
      particlesRef.current = aliveP;
      setParticles([...aliveP]);

      // Trail particles behind Benny
      if (Math.random() < 0.3) {
        particlesRef.current.push({
          id: particleId++,
          x: currentXRef.current + (Math.random() - 0.5) * 0.03,
          y: bennyScreenY + 0.05 + Math.random() * 0.02,
          vx: (Math.random() - 0.5) * 0.001,
          vy: 0.002 + Math.random() * 0.002,
          life: 800,
          maxLife: 800,
          size: 8 + Math.random() * 12,
          emoji: Math.random() < 0.6 ? "✨" : "🍕",
        });
      }

      // End round
      if (prog >= 1) {
        endSkyDrop(scoreRef.current);
        return;
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [isActive, debuff, endSkyDrop]);

  const addFloatingScore = useCallback((x: number, y: number, text: string, color: string) => {
    const id = scoreId++;
    setFloatingScores(prev => [...prev.slice(-8), { id, x, y, text, color }]);
    setTimeout(() => setFloatingScores(prev => prev.filter(s => s.id !== id)), 1200);
  }, []);

  const spawnParticles = useCallback((x: number, y: number) => {
    for (let i = 0; i < 5; i++) {
      particlesRef.current.push({
        id: particleId++,
        x: x + (Math.random() - 0.5) * 0.02,
        y: y + (Math.random() - 0.5) * 0.02,
        vx: (Math.random() - 0.5) * 0.004,
        vy: (Math.random() - 0.5) * 0.004,
        life: 600,
        maxLife: 600,
        size: 10 + Math.random() * 14,
        emoji: ["✨", "⭐", "🍕"][Math.floor(Math.random() * 3)],
      });
    }
  }, []);

  const playCollectSound = useCallback((type: "collect" | "bitcoin" | "risk") => {
    try {
      const audio = new Audio(
        type === "bitcoin" ? "/sounds/pizza-explosion.mp3"
          : type === "risk" ? "/sounds/globalpizzaparty.ogg"
          : "/sounds/pizza-box-open.mp3"
      );
      audio.volume = type === "bitcoin" ? 0.2 : type === "risk" ? 0.15 : 0.12;
      if (type === "bitcoin") audio.playbackRate = 1.5;
      audio.play().catch(() => {});
    } catch {}
  }, []);

  if (!isVisible) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 1000;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  return (
    <div
      className="fixed inset-0 z-[60] overflow-hidden"
      style={{ touchAction: "none" }}
    >
      {/* Sky gradient background */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `linear-gradient(180deg,
            hsla(210, 80%, ${70 - progress * 20}%, 1) 0%,
            hsla(200, 70%, ${80 - progress * 15}%, 1) 40%,
            hsla(190, 60%, ${85 - progress * 10}%, 1) 70%,
            hsla(30, 40%, ${90 - progress * 15}%, 0.8) 100%
          )`,
        }}
      />

      {/* Cloud layers */}
      {phase !== "intro" && (
        <div className="absolute inset-0 pointer-events-none">
          {[0, 1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: 120 + i * 80,
                height: 40 + i * 15,
                left: `${(i * 23 + progress * 100) % 120 - 10}%`,
                top: `${20 + i * 15 + progress * 40}%`,
                background: "hsla(0, 0%, 100%, 0.25)",
                filter: "blur(20px)",
                transition: "top 0.5s ease",
              }}
            />
          ))}
        </div>
      )}

      {/* Globe at bottom — grows as player descends */}
      <div
        className="absolute left-1/2 pointer-events-none"
        style={{
          bottom: `-${(1 - globeScale) * 30}%`,
          transform: `translateX(-50%) scale(${globeScale})`,
          width: "120vw",
          height: "120vw",
          maxWidth: 1200,
          maxHeight: 1200,
          borderRadius: "50%",
          background: `radial-gradient(circle at 40% 35%,
            hsla(140, 50%, 65%, 0.6) 0%,
            hsla(200, 60%, 55%, 0.5) 40%,
            hsla(210, 70%, 45%, 0.4) 70%,
            hsla(220, 60%, 35%, 0.3) 100%
          )`,
          boxShadow: "0 0 80px 20px hsla(200, 60%, 60%, 0.2), inset 0 -20px 60px hsla(200, 80%, 30%, 0.15)",
          transition: "transform 0.3s ease, bottom 0.3s ease",
        }}
      />

      {/* Collectible items */}
      {items.map(item => (
        <div
          key={item.id}
          className="absolute pointer-events-none"
          style={{
            left: item.x * vw - ITEM_SIZE / 2,
            top: item.y * vh - ITEM_SIZE / 2,
            width: ITEM_SIZE,
            height: ITEM_SIZE,
            fontSize: ITEM_SIZE * 0.75,
            lineHeight: `${ITEM_SIZE}px`,
            textAlign: "center",
            filter: isRisk(item.type) ? "drop-shadow(0 0 6px hsla(0, 80%, 50%, 0.5))" : isBitcoin(item.type) ? "drop-shadow(0 0 8px hsla(45, 100%, 50%, 0.6))" : "drop-shadow(0 0 4px hsla(0, 0%, 100%, 0.4))",
            transform: `rotate(${Math.sin(Date.now() * 0.003 + item.wobble) * 15}deg)`,
          }}
        >
          {isBitcoin(item.type) ? (
            <span
              className="font-bold"
              style={{
                fontSize: ITEM_SIZE * 0.65,
                color: "hsl(38, 100%, 55%)",
                textShadow: "0 0 10px hsla(38, 100%, 50%, 0.6)",
              }}
            >₿</span>
          ) : getEmoji(item.type)}
        </div>
      ))}

      {/* Particles */}
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute pointer-events-none"
          style={{
            left: p.x * vw,
            top: p.y * vh,
            fontSize: p.size,
            opacity: p.life / p.maxLife,
            transform: `scale(${0.5 + (p.life / p.maxLife) * 0.5})`,
          }}
        >
          {p.emoji}
        </div>
      ))}

      {/* Benny */}
      <div
        className="absolute pointer-events-none z-[5]"
        style={{
          left: bennyX * vw - BENNY_SIZE / 2,
          top: vh * 0.28 - BENNY_SIZE / 2,
          width: BENNY_SIZE,
          height: BENNY_SIZE,
          transition: debuff === "slippery" ? "none" : undefined,
          filter: debuff ? "brightness(1.2) saturate(0.7)" : undefined,
        }}
      >
        <img
          src={bennyChute}
          alt="Benny"
          className="w-full h-full object-contain"
          style={{
            transform: `rotate(${Math.sin(Date.now() * 0.002) * 5}deg)`,
          }}
        />
        {/* Debuff indicator */}
        {debuff && (
          <div
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap"
            style={{
              background: "hsla(0, 80%, 50%, 0.85)",
              color: "hsl(0, 0%, 100%)",
            }}
          >
            {debuff === "slippery" ? "🧊 SLIPPERY" : debuff === "reversed" ? "🔄 REVERSED" : "🐌 SLOW"}
          </div>
        )}
      </div>

      {/* Floating scores */}
      <AnimatePresence>
        {floatingScores.map(s => (
          <motion.div
            key={s.id}
            className="absolute pointer-events-none z-[10] font-bold text-lg"
            style={{
              left: s.x * vw,
              top: s.y * vh,
              color: s.color,
              textShadow: "0 2px 8px hsla(0,0%,0%,0.3)",
            }}
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -40, scale: 1.2 }}
            exit={{ opacity: 0, y: -70, scale: 0.8 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {s.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* HUD */}
      {(isActive || isScore) && (
        <div className="absolute top-4 left-0 right-0 z-[15] flex justify-between items-start px-6">
          {/* Score */}
          <div
            className="px-4 py-2 rounded-2xl font-display font-bold"
            style={{
              background: "hsla(0, 0%, 100%, 0.85)",
              backdropFilter: "blur(12px)",
              color: "hsl(var(--foreground))",
              boxShadow: "0 4px 20px hsla(0, 0%, 0%, 0.1)",
            }}
          >
            <div className="text-[10px] uppercase tracking-widest" style={{ color: "hsl(var(--foreground) / 0.5)" }}>
              Score
            </div>
            <div className="text-2xl">{score.toLocaleString()} 🍕</div>
          </div>

          {/* Multiplier */}
          <div
            className="px-4 py-2 rounded-2xl font-display font-bold text-center"
            style={{
              background: multiplier > 1
                ? "hsla(45, 100%, 50%, 0.9)"
                : "hsla(0, 0%, 100%, 0.85)",
              backdropFilter: "blur(12px)",
              color: multiplier > 1 ? "hsl(30, 80%, 20%)" : "hsl(var(--foreground))",
              boxShadow: multiplier > 1
                ? "0 4px 20px hsla(45, 100%, 50%, 0.3)"
                : "0 4px 20px hsla(0, 0%, 0%, 0.1)",
            }}
          >
            <div className="text-[10px] uppercase tracking-widest" style={{ opacity: 0.6 }}>
              Multiplier
            </div>
            <div className="text-2xl">{multiplier}x</div>
          </div>

          {/* Timer */}
          <div
            className="px-4 py-2 rounded-2xl font-display font-bold"
            style={{
              background: "hsla(0, 0%, 100%, 0.85)",
              backdropFilter: "blur(12px)",
              color: "hsl(var(--foreground))",
              boxShadow: "0 4px 20px hsla(0, 0%, 0%, 0.1)",
            }}
          >
            <div className="text-[10px] uppercase tracking-widest" style={{ color: "hsl(var(--foreground) / 0.5)" }}>
              Altitude
            </div>
            <div className="text-2xl">
              {Math.round((1 - progress) * 100)}%
            </div>
          </div>
        </div>
      )}

      {/* Intro overlay */}
      <AnimatePresence>
        {isIntro && (
          <motion.div
            className="absolute inset-0 z-[20] flex flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <div className="text-7xl mb-4">🪂</div>
              <h2
                className="font-hub-display text-4xl sm:text-5xl tracking-tight"
                style={{
                  color: "hsl(0, 0%, 100%)",
                  textShadow: "0 4px 24px hsla(0, 0%, 0%, 0.3)",
                }}
              >
                BENNY'S SKY DROP
              </h2>
              <p
                className="font-display text-sm sm:text-base mt-3 tracking-wide"
                style={{
                  color: "hsla(0, 0%, 100%, 0.8)",
                  textShadow: "0 2px 8px hsla(0, 0%, 0%, 0.2)",
                }}
              >
                Guide Benny · Collect rewards · Avoid hazards
              </p>
            </motion.div>

            {showReady && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-8 font-hub-display text-3xl"
                style={{
                  color: "hsl(45, 100%, 60%)",
                  textShadow: "0 0 20px hsla(45, 100%, 50%, 0.5)",
                }}
              >
                GET READY!
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Score summary */}
      <AnimatePresence>
        {isScore && (
          <motion.div
            className="absolute inset-0 z-[20] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-center px-8 py-10 rounded-3xl"
              style={{
                background: "hsla(0, 0%, 100%, 0.92)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 20px 60px hsla(0, 0%, 0%, 0.2)",
              }}
            >
              <div className="text-5xl mb-3">🪂</div>
              <h3
                className="font-hub-display text-2xl sm:text-3xl mb-1"
                style={{ color: "hsl(var(--foreground))" }}
              >
                SKY DROP COMPLETE
              </h3>
              <p
                className="font-display text-sm mb-4"
                style={{ color: "hsl(var(--foreground) / 0.5)" }}
              >
                Benny delivered the goods!
              </p>
              <div
                className="font-hub-display text-5xl sm:text-6xl mb-2"
                style={{
                  color: "hsl(var(--primary))",
                  textShadow: "0 2px 12px hsla(5, 85%, 50%, 0.3)",
                }}
              >
                {score.toLocaleString()}
              </div>
              <div
                className="font-display text-lg"
                style={{ color: "hsl(var(--foreground) / 0.6)" }}
              >
                pizzas collected 🍕
              </div>
              {multiplier > 1 && (
                <div
                  className="mt-2 font-display text-sm"
                  style={{ color: "hsl(45, 80%, 45%)" }}
                >
                  Max multiplier: {multiplier}x ₿
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase indicator */}
      {isActive && (
        <div
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[15] px-4 py-1.5 rounded-full font-display text-xs tracking-widest uppercase"
          style={{
            background: "hsla(0, 0%, 100%, 0.7)",
            backdropFilter: "blur(8px)",
            color: "hsl(var(--foreground) / 0.5)",
          }}
        >
          {phase === "early" ? "☁️ High Altitude" : phase === "mid" ? "🌤️ Mid Sky" : "🌍 Final Approach"}
        </div>
      )}
    </div>
  );
};

export default SkyDrop;

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { getDeviceTier } from "@/hooks/use-performance";
import bennyChute from "@/assets/skydrop/benny-chute.png";
import rewardCoin from "@/assets/skydrop/reward-coin.png";
import rewardBasil from "@/assets/skydrop/reward-basil.png";
import rewardPepper from "@/assets/skydrop/reward-pepper.png";
import rewardCheese from "@/assets/skydrop/reward-cheese.png";
import rewardChest from "@/assets/skydrop/reward-chest.png";
import damageShroom from "@/assets/skydrop/damage-shroom.png";
import damageBluecheese from "@/assets/skydrop/damage-bluecheese.png";
import damagePepperoni from "@/assets/skydrop/damage-pepperoni.png";
import damagePineapple from "@/assets/skydrop/damage-pineapple.png";
import damageOlives from "@/assets/skydrop/damage-olives.png";

// ── Types ──

type ItemType = "bitcoin" | "coin" | "basil" | "pepper" | "cheese" | "chest"
  | "mushroom" | "blue-cheese" | "pepperoni" | "pineapple" | "olives";

type Debuff = "slow" | "slippery" | "jitter" | "reverse" | "visual";

interface FallingItem {
  id: number;
  type: ItemType;
  x: number;
  y: number;
  speed: number;
  size: number;
  rotation: number;
  spin: number;
  sway: number;
  swayPhase: number;
  collected: boolean;
}

interface Sparkle {
  id: number;
  x: number;
  y: number;
  opacity: number;
  scale: number;
}

interface CollectFlash {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
}

// ── Constants ──

const GAME_DURATION = 18000; // 18s
const PLAYER_WIDTH = 80;
const PLAYER_HEIGHT = 100;
const COLLECT_RADIUS = 50;
const DEBUFF_DURATION = 1500;
const SPAWN_INTERVAL = 280;

const DAMAGE_ITEMS: ItemType[] = ["mushroom", "blue-cheese", "pepperoni", "pineapple", "olives"];

const REWARD_WEIGHTS: { type: ItemType; weight: number }[] = [
  { type: "bitcoin", weight: 35 },
  { type: "coin", weight: 15 },
  { type: "basil", weight: 8 },
  { type: "pepper", weight: 8 },
  { type: "cheese", weight: 6 },
  { type: "chest", weight: 3 },
  { type: "mushroom", weight: 5 },
  { type: "blue-cheese", weight: 5 },
  { type: "pepperoni", weight: 5 },
  { type: "pineapple", weight: 5 },
  { type: "olives", weight: 5 },
];

const TOTAL_WEIGHT = REWARD_WEIGHTS.reduce((s, w) => s + w.weight, 0);

function pickItemType(): ItemType {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const w of REWARD_WEIGHTS) {
    r -= w.weight;
    if (r <= 0) return w.type;
  }
  return "bitcoin";
}

function isDamage(type: ItemType): boolean {
  return DAMAGE_ITEMS.includes(type);
}

function getDebuff(type: ItemType): Debuff | null {
  switch (type) {
    case "mushroom": return "slow";
    case "blue-cheese": return "slippery";
    case "pepperoni": return "jitter";
    case "pineapple": return "reverse";
    case "olives": return "visual";
    default: return null;
  }
}

function getItemEmoji(type: ItemType): string {
  switch (type) {
    case "bitcoin": return "₿";
    case "coin": return "";
    case "basil": return "";
    case "pepper": return "";
    case "cheese": return "";
    case "chest": return "";
    case "mushroom": return "🍄";
    case "blue-cheese": return "🧀";
    case "pepperoni": return "🌶️";
    case "pineapple": return "🍍";
    case "olives": return "🫒";
    default: return "❓";
  }
}

function getItemImage(type: ItemType): string | null {
  switch (type) {
    case "coin": return rewardCoin;
    case "basil": return rewardBasil;
    case "pepper": return rewardPepper;
    case "cheese": return rewardCheese;
    case "chest": return rewardChest;
    case "mushroom": return damageShroom;
    case "blue-cheese": return damageBluecheese;
    case "pepperoni": return damagePepperoni;
    case "pineapple": return damagePineapple;
    case "olives": return damageOlives;
    default: return null;
  }
}

function getScoreValue(type: ItemType, combo: number): number {
  switch (type) {
    case "bitcoin": return Math.round(50 * (1 + combo * 0.5));
    case "coin": return 25;
    case "chest": return 200;
    default: return 0;
  }
}

let itemId = 0;
let sparkleId = 0;
let flashId = 0;

// ── Component ──

const SkyDropGame = () => {
  const { state, endSkyDrop } = usePizzaCounter();
  const isActive = state.phase === "skydrop-active";
  const isAnnounce = state.phase === "skydrop-announce";

  const [playerX, setPlayerX] = useState(0.5);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const [flashes, setFlashes] = useState<CollectFlash[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [activeDebuff, setActiveDebuff] = useState<Debuff | null>(null);
  const [hasMagnet, setHasMagnet] = useState(false);
  const [hasShield, setHasShield] = useState(false);
  const [hasSpeedBoost, setHasSpeedBoost] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [, setEntryPhase] = useState<"idle" | "announce" | "ready">("idle");
  const [skyProgress, setSkyProgress] = useState(0);

  const playerXRef = useRef(0.5);
  const targetXRef = useRef(0.5);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const itemsRef = useRef<FallingItem[]>([]);
  const frameRef = useRef<number>();
  const startTimeRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const debuffTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const magnetTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const shieldTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const speedTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const endSkyDropRef = useRef(endSkyDrop);
  endSkyDropRef.current = endSkyDrop;

  // Entry sequence
  useEffect(() => {
    if (isAnnounce) {
      setEntryPhase("announce");
      setScore(0);
      setCombo(0);
      setItems([]);
      setSparkles([]);
      setFlashes([]);
      setActiveDebuff(null);
      setHasMagnet(false);
      setHasShield(false);
      setHasSpeedBoost(false);
      setShowSummary(false);
      setSkyProgress(0);
      scoreRef.current = 0;
      comboRef.current = 0;
      itemsRef.current = [];
      window.scrollTo({ top: 0, behavior: "smooth" });

      const t = setTimeout(() => setEntryPhase("ready"), 1500);
      return () => clearTimeout(t);
    }
    if (!isActive && !isAnnounce) {
      setEntryPhase("idle");
    }
  }, [isAnnounce, isActive]);

  // Mouse/touch tracking
  useEffect(() => {
    if (!isActive) return;
    const onMove = (clientX: number) => {
      const vw = window.innerWidth;
      targetXRef.current = clientX / vw;
    };
    const mouse = (e: MouseEvent) => onMove(e.clientX);
    const touch = (e: TouchEvent) => { if (e.touches[0]) onMove(e.touches[0].clientX); };
    window.addEventListener("mousemove", mouse);
    window.addEventListener("touchmove", touch, { passive: true });
    return () => {
      window.removeEventListener("mousemove", mouse);
      window.removeEventListener("touchmove", touch);
    };
  }, [isActive]);

  // Main game loop
  useEffect(() => {
    if (!isActive) return;

    startTimeRef.current = performance.now();
    lastSpawnRef.current = 0;
    setTimeLeft(GAME_DURATION);
    const vw = window.innerWidth;

    const tier = getDeviceTier();
    const maxItems = tier === "low" ? 12 : tier === "mid" ? 18 : 25;

    const loop = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remaining);
      setSkyProgress(Math.min(1, elapsed / GAME_DURATION));

      // Smooth player movement with debuff effects
      const currentX = playerXRef.current;
      let targetX = targetXRef.current;
      const debuff = activeDebuff;

      if (debuff === "reverse") targetX = 1 - targetX;

      let lerpSpeed = hasSpeedBoost ? 0.18 : 0.1;
      if (debuff === "slow") lerpSpeed = 0.04;
      if (debuff === "slippery") lerpSpeed = 0.25; // overshoot effect

      let newX = currentX + (targetX - currentX) * lerpSpeed;
      if (debuff === "jitter") newX += (Math.random() - 0.5) * 0.03;
      newX = Math.max(0.05, Math.min(0.95, newX));
      playerXRef.current = newX;
      setPlayerX(newX);

      // Spawn items
      if (elapsed - lastSpawnRef.current > SPAWN_INTERVAL && itemsRef.current.length < maxItems) {
        lastSpawnRef.current = elapsed;
        const type = pickItemType();
        const isBitcoin = type === "bitcoin";
        const item: FallingItem = {
          id: ++itemId,
          type,
          x: 0.08 + Math.random() * 0.84,
          y: -0.05,
          speed: (0.3 + Math.random() * 0.3) * (isBitcoin ? 0.85 : 1),
          size: isBitcoin ? 48 : isDamage(type) ? 36 : 40,
          rotation: Math.random() * 360,
          spin: (Math.random() - 0.5) * 4,
          sway: 0.01 + Math.random() * 0.02,
          swayPhase: Math.random() * Math.PI * 2,
          collected: false,
        };
        itemsRef.current.push(item);
      }

      // Update items
      const px = playerXRef.current;
      const py = 0.78; // player Y in normalized coords
      const collectR = COLLECT_RADIUS / Math.max(vw, 1);
      const magnetR = collectR * 3;
      const newFlashes: CollectFlash[] = [];
      const newSparkles: Sparkle[] = [];

      for (const item of itemsRef.current) {
        if (item.collected) continue;

        // Gravity + sway
        item.y += item.speed * 0.008;
        item.x += Math.sin(elapsed * 0.002 * item.sway * 10 + item.swayPhase) * item.sway * 0.3;
        item.rotation += item.spin;

        // Magnet effect
        if (hasMagnet && !isDamage(item.type)) {
          const dx = px - item.x;
          const dy = py - item.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < magnetR && dist > collectR * 0.5) {
            item.x += dx * 0.08;
            item.y += dy * 0.08;
          }
        }

        // Collision detection
        const dx = px - item.x;
        const dy = py - item.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < collectR) {
          item.collected = true;
          const screenX = item.x * vw;
          const screenY = item.y * window.innerHeight;

          if (isDamage(item.type)) {
            // Damage item
            if (hasShield) {
              // Shield absorbs
              setHasShield(false);
              newFlashes.push({ id: ++flashId, x: screenX, y: screenY, text: "BLOCKED!", color: "hsl(120, 70%, 50%)" });
            } else {
              const debuffType = getDebuff(item.type);
              if (debuffType) {
                setActiveDebuff(debuffType);
                if (debuffTimeoutRef.current) clearTimeout(debuffTimeoutRef.current);
                debuffTimeoutRef.current = setTimeout(() => setActiveDebuff(null), DEBUFF_DURATION);
              }
              // Reset combo on damage
              comboRef.current = 0;
              setCombo(0);
              newFlashes.push({ id: ++flashId, x: screenX, y: screenY, text: getItemEmoji(item.type), color: "hsl(0, 70%, 50%)" });
            }
          } else {
            // Reward item
            const points = getScoreValue(item.type, comboRef.current);

            if (item.type === "bitcoin") {
              comboRef.current++;
              setCombo(comboRef.current);
            }

            if (item.type === "basil") {
              setHasShield(true);
              if (shieldTimeoutRef.current) clearTimeout(shieldTimeoutRef.current);
              shieldTimeoutRef.current = setTimeout(() => setHasShield(false), 5000);
              newFlashes.push({ id: ++flashId, x: screenX, y: screenY, text: "🛡️ SHIELD!", color: "hsl(120, 60%, 45%)" });
            } else if (item.type === "pepper") {
              setHasSpeedBoost(true);
              if (speedTimeoutRef.current) clearTimeout(speedTimeoutRef.current);
              speedTimeoutRef.current = setTimeout(() => setHasSpeedBoost(false), 3000);
              newFlashes.push({ id: ++flashId, x: screenX, y: screenY, text: "⚡ SPEED!", color: "hsl(30, 90%, 50%)" });
            } else if (item.type === "cheese") {
              setHasMagnet(true);
              if (magnetTimeoutRef.current) clearTimeout(magnetTimeoutRef.current);
              magnetTimeoutRef.current = setTimeout(() => setHasMagnet(false), 4000);
              newFlashes.push({ id: ++flashId, x: screenX, y: screenY, text: "🧲 MAGNET!", color: "hsl(50, 90%, 50%)" });
            } else if (points > 0) {
              newFlashes.push({ id: ++flashId, x: screenX, y: screenY, text: `+${points}`, color: item.type === "chest" ? "hsl(45, 90%, 55%)" : "hsl(45, 95%, 60%)" });
            }

            scoreRef.current += points;
            setScore(scoreRef.current);

            // Sparkles
            for (let i = 0; i < 3; i++) {
              newSparkles.push({
                id: ++sparkleId,
                x: screenX + (Math.random() - 0.5) * 40,
                y: screenY + (Math.random() - 0.5) * 40,
                opacity: 1,
                scale: 0.5 + Math.random() * 0.5,
              });
            }
          }
        }
      }

      // Remove collected + off-screen items
      itemsRef.current = itemsRef.current.filter(i => !i.collected && i.y < 1.1);
      setItems([...itemsRef.current]);

      if (newFlashes.length > 0) {
        setFlashes(prev => [...prev.slice(-8), ...newFlashes]);
        setTimeout(() => setFlashes(prev => prev.filter(f => !newFlashes.find(n => n.id === f.id))), 900);
      }
      if (newSparkles.length > 0) {
        setSparkles(prev => [...prev.slice(-12), ...newSparkles]);
        setTimeout(() => setSparkles(prev => prev.filter(s => !newSparkles.find(n => n.id === s.id))), 600);
      }

      // End game
      if (remaining <= 0) {
        setShowSummary(true);
        setTimeout(() => {
          endSkyDropRef.current(scoreRef.current);
          setShowSummary(false);
        }, 3500);
        return;
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      if (debuffTimeoutRef.current) clearTimeout(debuffTimeoutRef.current);
      if (magnetTimeoutRef.current) clearTimeout(magnetTimeoutRef.current);
      if (shieldTimeoutRef.current) clearTimeout(shieldTimeoutRef.current);
      if (speedTimeoutRef.current) clearTimeout(speedTimeoutRef.current);
    };
  }, [isActive, activeDebuff, hasMagnet, hasShield, hasSpeedBoost]);

  if (!isActive && !isAnnounce && !showSummary) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 400;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden touch-none select-none"
      style={{ cursor: "none" }}
    >
      {/* Sky background with gradient transition */}
      <div
        className="absolute inset-0 transition-colors duration-[2000ms]"
        style={{
          background: `linear-gradient(
            180deg,
            hsl(210, 80%, ${70 - skyProgress * 30}%) 0%,
            hsl(200, 70%, ${80 - skyProgress * 25}%) 40%,
            hsl(30, ${20 + skyProgress * 40}%, ${85 - skyProgress * 15}%) 80%,
            hsl(20, ${30 + skyProgress * 30}%, ${75 - skyProgress * 20}%) 100%
          )`,
        }}
      />

      {/* Clouds layer */}
      <div className="absolute inset-0 pointer-events-none" style={{ opacity: 1 - skyProgress * 0.6 }}>
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${120 + i * 60}px`,
              height: `${40 + i * 15}px`,
              left: `${(i * 17 + 5) % 100}%`,
              top: `${10 + i * 12}%`,
              background: "hsla(0, 0%, 100%, 0.6)",
              filter: "blur(8px)",
              animation: `skydrop-cloud ${12 + i * 3}s ease-in-out infinite`,
              animationDelay: `${-i * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Visual disruption overlay for olives debuff */}
      {activeDebuff === "visual" && (
        <div className="absolute inset-0 pointer-events-none z-[110]" style={{
          background: "radial-gradient(ellipse at center, transparent 40%, hsla(120, 30%, 20%, 0.25) 100%)",
          animation: "skydrop-visual-pulse 0.4s ease-in-out infinite",
        }} />
      )}

      {/* Announce overlay */}
      <AnimatePresence>
        {isAnnounce && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center z-[120]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-center"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", damping: 12 }}
            >
              <img src={bennyChute} alt="Benny" className="w-32 h-32 mx-auto mb-4 drop-shadow-lg" style={{ animation: "skydrop-float 2s ease-in-out infinite" }} />
              <h2 className="text-3xl sm:text-4xl font-black text-white drop-shadow-lg mb-2">
                BENNY'S SKY DROP
              </h2>
              <p className="text-lg text-white/80 drop-shadow">Collect tokens. Dodge the junk.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD */}
      {isActive && !showSummary && (
        <div className="absolute top-4 left-0 right-0 flex justify-between items-start px-4 sm:px-8 z-[115]">
          {/* Score */}
          <div className="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-2">
            <div className="text-xs text-white/60 uppercase tracking-wider">Score</div>
            <div className="text-2xl font-black text-white tabular-nums">{score.toLocaleString()}</div>
          </div>

          {/* Combo */}
          {combo > 0 && (
            <motion.div
              className="bg-amber-500/80 backdrop-blur-sm rounded-xl px-4 py-2"
              initial={{ scale: 0.5 }}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 0.3 }}
              key={combo}
            >
              <div className="text-xs text-white/80 uppercase tracking-wider">Combo</div>
              <div className="text-2xl font-black text-white">x{combo}</div>
            </motion.div>
          )}

          {/* Timer */}
          <div className="bg-black/40 backdrop-blur-sm rounded-xl px-4 py-2">
            <div className="text-xs text-white/60 uppercase tracking-wider">Time</div>
            <div className={`text-2xl font-black tabular-nums ${timeLeft < 5000 ? "text-red-400" : "text-white"}`}>
              {(timeLeft / 1000).toFixed(1)}s
            </div>
          </div>
        </div>
      )}

      {/* Power-up indicators */}
      {isActive && (hasShield || hasMagnet || hasSpeedBoost) && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 flex gap-2 z-[115]">
          {hasShield && <span className="bg-green-500/80 text-white text-xs px-2 py-1 rounded-full">🛡️ Shield</span>}
          {hasMagnet && <span className="bg-yellow-500/80 text-white text-xs px-2 py-1 rounded-full">🧲 Magnet</span>}
          {hasSpeedBoost && <span className="bg-orange-500/80 text-white text-xs px-2 py-1 rounded-full">⚡ Speed</span>}
        </div>
      )}

      {/* Debuff indicator */}
      {activeDebuff && (
        <motion.div
          className="absolute top-20 right-4 bg-red-500/80 text-white text-xs px-3 py-1 rounded-full z-[115]"
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
        >
          {activeDebuff === "slow" && "🍄 Slowed!"}
          {activeDebuff === "slippery" && "🧀 Slippery!"}
          {activeDebuff === "jitter" && "🌶️ Jittery!"}
          {activeDebuff === "reverse" && "🍍 Reversed!"}
          {activeDebuff === "visual" && "🫒 Disrupted!"}
        </motion.div>
      )}

      {/* Falling items */}
      {isActive && items.map((item) => {
        const img = getItemImage(item.type);
        const emoji = getItemEmoji(item.type);
        const isBitcoin = item.type === "bitcoin";
        const x = item.x * vw;
        const y = item.y * vh;

        return (
          <div
            key={item.id}
            className="absolute will-change-transform"
            style={{
              left: x - item.size / 2,
              top: y - item.size / 2,
              width: item.size,
              height: item.size,
              transform: `rotate(${item.rotation}deg)`,
            }}
          >
            {isBitcoin ? (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  fontSize: item.size * 0.7,
                  filter: "drop-shadow(0 0 8px hsla(45, 100%, 50%, 0.6))",
                  animation: "skydrop-spin 1.5s linear infinite",
                }}
              >
                ₿
              </div>
            ) : img ? (
              <img src={img} alt={item.type} className="w-full h-full object-contain drop-shadow-md" />
            ) : isDamage(item.type) ? (
              <div className="w-full h-full flex items-center justify-center" style={{ fontSize: item.size * 0.65 }}>
                {emoji}
              </div>
            ) : null}
          </div>
        );
      })}

      {/* Player (Benny) */}
      {isActive && !showSummary && (
        <div
          className="absolute will-change-transform z-[105]"
          style={{
            left: playerX * vw - PLAYER_WIDTH / 2,
            top: vh * 0.78 - PLAYER_HEIGHT / 2,
            width: PLAYER_WIDTH,
            height: PLAYER_HEIGHT,
          }}
        >
          {/* Shield glow */}
          {hasShield && (
            <div className="absolute -inset-3 rounded-full border-2 border-green-400/50" style={{
              background: "radial-gradient(circle, hsla(120, 60%, 50%, 0.15), transparent)",
              animation: "skydrop-pulse 1.5s ease-in-out infinite",
            }} />
          )}
          <img
            src={bennyChute}
            alt="Benny"
            className="w-full h-full object-contain drop-shadow-lg"
            style={{
              animation: "skydrop-float 2.5s ease-in-out infinite",
              filter: activeDebuff ? "hue-rotate(30deg) brightness(0.9)" : undefined,
            }}
          />
          {/* Trail sparkles */}
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                left: `${30 + (Math.random() - 0.5) * 30}%`,
                bottom: `${-10 - i * 8}px`,
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "hsla(45, 100%, 70%, 0.7)",
                animation: `skydrop-sparkle-trail ${0.6 + i * 0.2}s ease-out infinite`,
                animationDelay: `${-i * 0.15}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Collect flashes */}
      <AnimatePresence>
        {flashes.map((f) => (
          <motion.div
            key={f.id}
            className="absolute z-[116] font-black text-lg pointer-events-none"
            style={{ left: f.x, top: f.y, color: f.color, textShadow: "0 1px 4px rgba(0,0,0,0.4)" }}
            initial={{ y: 0, opacity: 1, scale: 0.5 }}
            animate={{ y: -50, opacity: 0, scale: 1.2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {f.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Sparkles */}
      <AnimatePresence>
        {sparkles.map((s) => (
          <motion.div
            key={s.id}
            className="absolute w-2 h-2 rounded-full pointer-events-none z-[116]"
            style={{ left: s.x, top: s.y, background: "hsla(45, 100%, 70%, 0.9)" }}
            initial={{ opacity: 1, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        ))}
      </AnimatePresence>

      {/* Summary overlay */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[130]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white/95 rounded-3xl p-8 mx-4 max-w-sm w-full text-center shadow-2xl"
              initial={{ scale: 0.6, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", damping: 15 }}
            >
              <img src={bennyChute} alt="Benny" className="w-20 h-20 mx-auto mb-4" />
              <h3 className="text-2xl font-black text-foreground mb-4">SKY DROP COMPLETE!</h3>

              <div className="space-y-2 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Base Score</span>
                  <span className="font-bold">{score.toLocaleString()} 🍕</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Best Combo</span>
                  <span className="font-bold">x{combo}</span>
                </div>
                <div className="h-px bg-border my-2" />
                <div className="flex justify-between items-center">
                  <span className="font-bold text-foreground">Total Pizzas</span>
                  <span className="text-2xl font-black text-primary">{score.toLocaleString()}</span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">Adding to global count...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CSS animations */}
      <style>{`
        @keyframes skydrop-float {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-8px) rotate(2deg); }
        }
        @keyframes skydrop-spin {
          from { transform: rotateY(0deg); }
          to { transform: rotateY(360deg); }
        }
        @keyframes skydrop-pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.05); }
        }
        @keyframes skydrop-cloud {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(30px); }
        }
        @keyframes skydrop-sparkle-trail {
          0% { opacity: 0.7; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(20px) scale(0); }
        }
        @keyframes skydrop-visual-pulse {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
};

export default SkyDropGame;

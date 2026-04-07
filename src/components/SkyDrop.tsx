import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import bennyChute from "@/assets/benny-chute.png";
import rewardCoin from "@/assets/reward-coin.png";
import rewardBasil from "@/assets/reward-basil.png";
import rewardPepper from "@/assets/reward-pepper.png";
import rewardCheese from "@/assets/reward-cheese.png";
import rewardChest from "@/assets/reward-chest.png";
import damageShroom from "@/assets/damage-shroom.png";
import damageBluecheese from "@/assets/damage-bluecheese.png";
import damagePepperoni from "@/assets/damage-pepperoni.png";
import damagePineapple from "@/assets/damage-pineapple.png";
import damageOlives from "@/assets/damage-olives.png";

// ── Config ──
const ROUND_DURATION = 14000;
const EARLY_END = 0.3;
const MID_END = 0.7;

const SPAWN_INTERVAL_EARLY = 600;
const SPAWN_INTERVAL_MID = 350;
const SPAWN_INTERVAL_FINAL = 280;

const BENNY_SIZE = 110;
const ITEM_SIZE = 38;
const CHEST_SIZE = 48;
const COLLECT_RADIUS = 52;

const INTRO_TITLE_DUR = 1200;
const INTRO_BENNY_ENTER = 400;

// ── Scoring constants ──
const SURVIVAL_PER_SEC = 35;
const REWARD_POINTS = 75;
const CHEST_POINTS = 300;
const LANDING_BONUS = 500;
const DAMAGE_PER_HIT = 40;
const MAX_BITCOIN = 8;
const COMBO_PER_BTC = 40;
const MAX_COMBO_BONUS = 400;

// ── Collectible types ──
type ItemType = "pizza" | "bitcoin" | "basil" | "pepper" | "cheese" | "chest" | "shroom" | "pineapple" | "bluecheese" | "pepperoni" | "olives";

type BuffType = "combo-shield" | "speed-boost" | "magnet";
const DAMAGE_ITEMS: ItemType[] = ["shroom", "bluecheese", "pepperoni", "pineapple", "olives"];

interface Collectible {
  id: number; type: ItemType;
  x: number; y: number; speed: number; collected: boolean; wobble: number;
}

const REWARD_TYPES: ItemType[] = ["pizza", "basil", "pepper", "cheese"];
const BITCOIN_SIZE = 44;

// ── Bitcoin arc spawner ──
// Spawns bitcoins in deliberate arc/path patterns instead of random positions
let btcArcState = { active: false, remaining: 0, baseX: 0.5, direction: 1, step: 0 };

function startBtcArc() {
  const count = 3 + Math.floor(Math.random() * 3); // 3–5 in an arc
  btcArcState = {
    active: true,
    remaining: count,
    baseX: 0.15 + Math.random() * 0.7,
    direction: Math.random() < 0.5 ? 1 : -1,
    step: 0,
  };
}

function nextBtcArcX(): number | null {
  if (!btcArcState.active || btcArcState.remaining <= 0) return null;
  const { baseX, direction, step } = btcArcState;
  // Arc: sweep horizontally with slight curve
  const offset = direction * step * 0.08;
  const x = Math.min(0.88, Math.max(0.12, baseX + offset));
  btcArcState.step++;
  btcArcState.remaining--;
  if (btcArcState.remaining <= 0) btcArcState.active = false;
  return x;
}

// Bitcoin arc trigger chance per spawn tick
let btcArcCooldown = 0;

function pickItem(phase: "early" | "mid" | "final"): { type: ItemType; x?: number } {
  const r = Math.random();
  if (phase !== "early") {
    const dmgRoll = Math.random();
    if (dmgRoll < 0.20) {
      // Pick a random damage item
      return { type: DAMAGE_ITEMS[Math.floor(Math.random() * DAMAGE_ITEMS.length)] };
    }
  }

  // Check if we're in an active bitcoin arc
  const arcX = nextBtcArcX();
  if (arcX !== null) return { type: "bitcoin", x: arcX };

  // Start a new arc periodically
  btcArcCooldown--;
  if (btcArcCooldown <= 0 && r < 0.15) {
    startBtcArc();
    btcArcCooldown = phase === "early" ? 8 : phase === "mid" ? 5 : 4;
    const firstX = nextBtcArcX();
    if (firstX !== null) return { type: "bitcoin", x: firstX };
  }

  // Solo bitcoin (rarer)
  if (r < 0.10) return { type: "bitcoin" };
  if (phase === "final" && r < 0.18) return { type: "chest" };
  if (phase === "mid" && r < 0.16) return { type: "chest" };
  return { type: REWARD_TYPES[Math.floor(Math.random() * REWARD_TYPES.length)] };
}

function getEmoji(type: ItemType): string {
  switch (type) {
    case "pizza": return "🍕"; case "basil": return "🌿"; case "pepper": return "🌶️";
    case "cheese": return "🧀"; case "bitcoin": return "₿"; case "chest": return "📦";
    case "shroom": return "🍄"; case "pineapple": return "🍍"; case "bluecheese": return "🫕";
  }
}

function getItemImage(type: ItemType): string | null {
  switch (type) {
    case "pizza": return rewardCoin;
    case "basil": return rewardBasil;
    case "pepper": return rewardPepper;
    case "cheese": return rewardCheese;
    case "chest": return rewardChest;
    case "bitcoin": return rewardCoin; // bitcoin uses its own render
    default: return null; // risk items keep emoji
  }
}

function isRisk(type: ItemType): boolean {
  return type === "shroom" || type === "pineapple" || type === "bluecheese" || type === "pepperoni" || type === "olives";
}

function getDamageImage(type: ItemType): string | null {
  switch (type) {
    case "shroom": return damageShroom;
    case "bluecheese": return damageBluecheese;
    case "pepperoni": return damagePepperoni;
    case "pineapple": return damagePineapple;
    case "olives": return damageOlives;
    default: return null;
  }
}

function getDamageDebuff(type: ItemType): string {
  switch (type) {
    case "shroom": return "slow";
    case "bluecheese": return "slippery";
    case "pepperoni": return "jitter";
    case "pineapple": return "reversed";
    case "olives": return "haze";
    default: return "slow";
  }
}

function getDebuffLabel(debuff: string): string {
  switch (debuff) {
    case "slow": return "🐌 SLOW";
    case "slippery": return "🧊 SLIPPERY";
    case "jitter": return "🌶️ JITTER";
    case "reversed": return "🔄 REVERSED";
    case "haze": return "🫒 HAZE";
    default: return "💥 HIT";
  }
}

interface FloatingScore { id: number; x: number; y: number; text: string; color: string; }
let scoreId = 0;

interface Particle {
  id: number; x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; emoji: string;
}
let particleId = 0;
let nextId = 0;

interface RainDrop { id: number; x: number; y: number; speed: number; size: number; opacity: number; }
let rainId = 0;

// ── Score breakdown for animated display ──
interface ScoreBreakdown {
  survivalTime: number;    // seconds survived
  survivalPoints: number;
  rewardCount: number;
  rewardPoints: number;
  chestCount: number;
  chestPoints: number;
  landingBonus: number;
  damageCount: number;
  damagePoints: number;
  subtotal: number;        // after damage (min 0)
  bitcoinCount: number;
  bitcoinMultiplier: number;
  afterMultiplier: number;
  comboStreak: number;
  comboBonus: number;
  finalTotal: number;
}

function computeBreakdown(
  survivalSec: number, rewards: number, chests: number,
  damageHits: number, bitcoins: number, comboStreak: number
): ScoreBreakdown {
  const survivalPoints = Math.round(survivalSec * SURVIVAL_PER_SEC);
  const rewardPoints = rewards * REWARD_POINTS;
  const chestPoints = chests * CHEST_POINTS;
  const landingBonus = LANDING_BONUS;
  const damagePoints = damageHits * DAMAGE_PER_HIT;

  const rawSubtotal = survivalPoints + rewardPoints + chestPoints + landingBonus - damagePoints;
  const subtotal = Math.max(0, rawSubtotal);

  const clampedBtc = Math.min(bitcoins, MAX_BITCOIN);
  const bitcoinMultiplier = 1 + clampedBtc;
  const afterMultiplier = Math.round(subtotal * bitcoinMultiplier);

  const comboBonus = Math.min(comboStreak * COMBO_PER_BTC, MAX_COMBO_BONUS);
  const finalTotal = afterMultiplier + comboBonus;

  return {
    survivalTime: survivalSec,
    survivalPoints, rewardCount: rewards, rewardPoints,
    chestCount: chests, chestPoints,
    landingBonus, damageCount: damageHits, damagePoints,
    subtotal, bitcoinCount: clampedBtc, bitcoinMultiplier,
    afterMultiplier, comboStreak, comboBonus, finalTotal,
  };
}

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
  const [progress, setProgress] = useState(0);
  const [items, setItems] = useState<Collectible[]>([]);
  const itemsRef = useRef<Collectible[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const [debuff, setDebuff] = useState<string | null>(null);
  const debuffTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const [activeBuff, setActiveBuff] = useState<BuffType | null>(null);
  const buffTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const comboShieldRef = useRef(false); // basil: absorb next damage
  const [phase, setPhase] = useState<"intro" | "early" | "mid" | "final">("intro");
  const [globeScale, setGlobeScale] = useState(0.3);
  const roundStartRef = useRef(0);
  const frameRef = useRef<number>();
  const spawnTimerRef = useRef(0);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const endSkyDropRef = useRef(endSkyDrop);
  endSkyDropRef.current = endSkyDrop;

  // ── Scoring trackers ──
  const rewardCountRef = useRef(0);
  const chestCountRef = useRef(0);
  const damageCountRef = useRef(0);
  const bitcoinCountRef = useRef(0);
  const comboStreakRef = useRef(0); // consecutive bitcoins without damage
  const maxComboRef = useRef(0);

  // Live HUD display
  const [hudScore, setHudScore] = useState(0);
  const [hudMultiplier, setHudMultiplier] = useState(1);

  // Intro
  const [introPhase, setIntroPhase] = useState<"sky-shift" | "title" | "benny-enter" | "go">("sky-shift");
  const [bennyEnterY, setBennyEnterY] = useState(-150);

  // Score breakdown
  const [breakdown, setBreakdown] = useState<ScoreBreakdown | null>(null);
  const [breakdownStep, setBreakdownStep] = useState(0);
  const [exitRain, setExitRain] = useState<RainDrop[]>([]);

  // ── Mouse/touch tracking ──
  useEffect(() => {
    if (!isActive && !isIntro) return;
    const onMouse = (e: MouseEvent) => { targetXRef.current = e.clientX / window.innerWidth; };
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) targetXRef.current = e.touches[0].clientX / window.innerWidth;
    };
    window.addEventListener("mousemove", onMouse);
    window.addEventListener("touchmove", onTouch, { passive: true });
    return () => { window.removeEventListener("mousemove", onMouse); window.removeEventListener("touchmove", onTouch); };
  }, [isActive, isIntro]);

  // ── Intro sequence ──
  useEffect(() => {
    if (!isIntro) return;
    setHudScore(0); setHudMultiplier(1);
    rewardCountRef.current = 0; chestCountRef.current = 0;
    damageCountRef.current = 0; bitcoinCountRef.current = 0;
    comboStreakRef.current = 0; maxComboRef.current = 0;
    setItems([]); itemsRef.current = [];
    setParticles([]); particlesRef.current = [];
    setDebuff(null); setActiveBuff(null); comboShieldRef.current = false;
    setProgress(0); setPhase("intro");
    setGlobeScale(0.3); setExitRain([]); setBreakdown(null); setBreakdownStep(0);
    currentXRef.current = 0.5; targetXRef.current = 0.5; setBennyX(0.5);
    setBennyEnterY(-150);

    window.scrollTo({ top: 0, behavior: "smooth" });
    setIntroPhase("sky-shift");
    const t1 = setTimeout(() => setIntroPhase("title"), 200);
    const t2 = setTimeout(() => {
      setIntroPhase("benny-enter");
      const start = Date.now();
      const animateBenny = () => {
        const elapsed = Date.now() - start;
        const t = Math.min(elapsed / INTRO_BENNY_ENTER, 1);
        const eased = 1 - (1 - t) * (1 - t) * (1 - t);
        setBennyEnterY(-150 + eased * 150);
        if (t < 1) requestAnimationFrame(animateBenny);
      };
      requestAnimationFrame(animateBenny);
    }, 200 + INTRO_TITLE_DUR * 0.6);
    const t3 = setTimeout(() => { setIntroPhase("go"); setPhase("early"); }, 200 + INTRO_TITLE_DUR);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [isIntro]);

  // ── Background music ──
  useEffect(() => {
    if (isIntro || isActive) {
      const audio = new Audio("/sounds/tarantella.mp3");
      audio.loop = true; audio.volume = 0.15; audio.currentTime = 20; audio.playbackRate = 0.85;
      audio.play().catch(() => {});
      bgMusicRef.current = audio;
      return () => {
        const a = audio;
        const fadeOut = () => {
          if (a.volume > 0.02) { a.volume = Math.max(0, a.volume - 0.015); requestAnimationFrame(fadeOut); }
          else { a.pause(); }
        };
        fadeOut(); bgMusicRef.current = null;
      };
    }
  }, [isIntro, isActive]);

  // ── Main game loop ──
  useEffect(() => {
    if (!isActive) return;
    roundStartRef.current = Date.now();
    spawnTimerRef.current = 0;
    btcArcState = { active: false, remaining: 0, baseX: 0.5, direction: 1, step: 0 };
    btcArcCooldown = 0;

    const loop = () => {
      const elapsed = Date.now() - roundStartRef.current;
      const prog = Math.min(elapsed / ROUND_DURATION, 1);
      setProgress(prog);

      const currentPhase = prog < EARLY_END ? "early" : prog < MID_END ? "mid" : "final";
      setPhase(currentPhase);
      setGlobeScale(0.3 + prog * 0.5);

      // Smooth Benny X
      const slippery = debuff === "slippery";
      const reversed = debuff === "reversed";
      const jitter = debuff === "jitter";
      const speedBoosted = activeBuff === "speed-boost";
      let target = targetXRef.current;
      if (reversed) target = 1 - target;
      if (jitter) target += (Math.sin(Date.now() * 0.02) * 0.04); // rapid micro-oscillation
      const ease = slippery ? 0.03 : speedBoosted ? 0.18 : debuff === "slow" ? 0.04 : 0.08;
      currentXRef.current += (target - currentXRef.current) * ease;
      setBennyX(Math.min(0.95, Math.max(0.05, currentXRef.current)));

      // Spawn items
      const spawnInterval = currentPhase === "early" ? SPAWN_INTERVAL_EARLY
        : currentPhase === "mid" ? SPAWN_INTERVAL_MID : SPAWN_INTERVAL_FINAL;
      spawnTimerRef.current += 16;
      if (spawnTimerRef.current >= spawnInterval) {
        spawnTimerRef.current = 0;
        const picked = pickItem(currentPhase);
        itemsRef.current.push({
          id: nextId++, type: picked.type,
          x: picked.x ?? (0.08 + Math.random() * 0.84), y: 1.1,
          speed: picked.type === "bitcoin" ? 0.007 + Math.random() * 0.004 : 0.008 + Math.random() * 0.006,
          collected: false,
          wobble: Math.random() * Math.PI * 2,
        });
      }

      // Move items + collection
      const bennyScreenX = currentXRef.current;
      const bennyScreenY = 0.28;
      const magnetActive = activeBuff === "magnet";
      const baseCollectR = COLLECT_RADIUS / window.innerWidth;
      const collectR = magnetActive ? baseCollectR * 2.2 : baseCollectR;
      const alive: Collectible[] = [];

      for (const item of itemsRef.current) {
        if (item.collected) continue;
        item.y -= item.speed;
        item.x += Math.sin(Date.now() * 0.003 + item.wobble) * 0.0008;

        // Magnet: pull items toward Benny
        if (magnetActive && !isRisk(item.type)) {
          const mdx = bennyScreenX - item.x;
          const mdy = bennyScreenY - item.y;
          const dist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (dist < baseCollectR * 4 && dist > 0.001) {
            const pull = 0.015 / Math.max(dist, 0.02);
            item.x += mdx * pull;
            item.y += mdy * pull;
          }
        }

        const dx = item.x - bennyScreenX;
        const dy = item.y - bennyScreenY;
        if (Math.sqrt(dx * dx + dy * dy) < collectR) {
          item.collected = true;

          if (item.type === "bitcoin") {
            bitcoinCountRef.current = Math.min(bitcoinCountRef.current + 1, MAX_BITCOIN);
            comboStreakRef.current += 1;
            maxComboRef.current = Math.max(maxComboRef.current, comboStreakRef.current);
            const mult = 1 + bitcoinCountRef.current;
            setHudMultiplier(mult);
            const comboLabel = comboStreakRef.current > 1 ? ` 🔥${comboStreakRef.current}` : "";
            addFloatingScore(item.x, item.y, `${mult}x ₿${comboLabel}`, "hsl(45, 100%, 55%)");
            playCollectSound("bitcoin");
            for (let b = 0; b < 6; b++) {
              particlesRef.current.push({
                id: particleId++,
                x: item.x + (Math.random() - 0.5) * 0.03,
                y: item.y + (Math.random() - 0.5) * 0.03,
                vx: (Math.random() - 0.5) * 0.006,
                vy: (Math.random() - 0.5) * 0.006,
                life: 900, maxLife: 900,
                size: 14 + Math.random() * 10,
                emoji: ["₿", "✨", "⭐", "💛"][Math.floor(Math.random() * 4)],
              });
            }
          } else if (item.type === "chest") {
            chestCountRef.current += 1;
            addFloatingScore(item.x, item.y, `+${CHEST_POINTS}`, "hsl(280, 70%, 65%)");
            playCollectSound("bitcoin");
          } else if (isRisk(item.type)) {
            // Check combo shield (basil protection)
            if (comboShieldRef.current) {
              comboShieldRef.current = false;
              setActiveBuff(null);
              addFloatingScore(item.x, item.y, "SHIELDED 🛡️", "hsl(140, 70%, 50%)");
              playCollectSound("collect");
            } else {
              damageCountRef.current += 1;
              comboStreakRef.current = 0;
              const debuffType = getDamageDebuff(item.type);
              setDebuff(debuffType);
              if (debuffTimeoutRef.current) clearTimeout(debuffTimeoutRef.current);
              debuffTimeoutRef.current = setTimeout(() => setDebuff(null), debuffType === "jitter" ? 1800 : 2200);
              addFloatingScore(item.x, item.y, `-${DAMAGE_PER_HIT} 💥`, "hsl(0, 80%, 60%)");
              playCollectSound("risk");
            }
          } else if (item.type === "basil") {
            // Basil: combo shield — protects combo for next damage OR 2s
            rewardCountRef.current += 1;
            comboShieldRef.current = true;
            setActiveBuff("combo-shield");
            if (buffTimeoutRef.current) clearTimeout(buffTimeoutRef.current);
            buffTimeoutRef.current = setTimeout(() => {
              comboShieldRef.current = false;
              setActiveBuff(prev => prev === "combo-shield" ? null : prev);
            }, 2000);
            addFloatingScore(item.x, item.y, "+75 🛡️", "hsl(140, 65%, 45%)");
            playCollectSound("collect");
          } else if (item.type === "pepper") {
            // Pepper: speed boost for 1.5s
            rewardCountRef.current += 1;
            setActiveBuff("speed-boost");
            if (buffTimeoutRef.current) clearTimeout(buffTimeoutRef.current);
            buffTimeoutRef.current = setTimeout(() => {
              setActiveBuff(prev => prev === "speed-boost" ? null : prev);
            }, 1500);
            addFloatingScore(item.x, item.y, "+75 ⚡", "hsl(15, 85%, 55%)");
            playCollectSound("collect");
          } else if (item.type === "cheese") {
            // Cheese: magnet for 2s
            rewardCountRef.current += 1;
            setActiveBuff("magnet");
            if (buffTimeoutRef.current) clearTimeout(buffTimeoutRef.current);
            buffTimeoutRef.current = setTimeout(() => {
              setActiveBuff(prev => prev === "magnet" ? null : prev);
            }, 2000);
            addFloatingScore(item.x, item.y, "+75 🧲", "hsl(45, 70%, 55%)");
            playCollectSound("collect");
          } else {
            // Pizza (coin) — standard +75
            rewardCountRef.current += 1;
            addFloatingScore(item.x, item.y, `+${REWARD_POINTS}`, "hsl(45, 80%, 55%)");
            playCollectSound("collect");
          }
          spawnParticles(item.x, item.y);

          // Update live HUD score (rough estimate for feel)
          const survSec = elapsed / 1000;
          const rough = computeBreakdown(
            survSec, rewardCountRef.current, chestCountRef.current,
            damageCountRef.current, bitcoinCountRef.current, maxComboRef.current
          );
          setHudScore(rough.finalTotal);
          continue;
        }
        if (item.y > -0.1) alive.push(item);
      }
      itemsRef.current = alive;
      setItems([...alive]);

      // Particles
      const aliveP: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx; p.y += p.vy; p.vy -= 0.0001; p.life -= 16;
        if (p.life > 0) aliveP.push(p);
      }
      particlesRef.current = aliveP;
      setParticles([...aliveP]);

      // Trail
      if (Math.random() < 0.3) {
        particlesRef.current.push({
          id: particleId++,
          x: currentXRef.current + (Math.random() - 0.5) * 0.03,
          y: bennyScreenY + 0.05 + Math.random() * 0.02,
          vx: (Math.random() - 0.5) * 0.001, vy: 0.002 + Math.random() * 0.002,
          life: 800, maxLife: 800, size: 8 + Math.random() * 12,
          emoji: Math.random() < 0.6 ? "✨" : "🍕",
        });
      }

      // Update live HUD periodically
      if (Math.random() < 0.05) {
        const survSec = elapsed / 1000;
        const rough = computeBreakdown(
          survSec, rewardCountRef.current, chestCountRef.current,
          damageCountRef.current, bitcoinCountRef.current, maxComboRef.current
        );
        setHudScore(rough.finalTotal);
      }

      // End round
      if (prog >= 1) {
        const survSec = ROUND_DURATION / 1000;
        const final = computeBreakdown(
          survSec, rewardCountRef.current, chestCountRef.current,
          damageCountRef.current, bitcoinCountRef.current, maxComboRef.current
        );
        setBreakdown(final);
        endSkyDropRef.current(final.finalTotal);
        return;
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [isActive, debuff, activeBuff]);

  // ── Score phase: animated breakdown sequence ──
  useEffect(() => {
    if (!isScore || !breakdown) return;

    // Stagger each breakdown line
    const steps = 7; // survival, rewards, chests, landing, damage, multiplier, combo
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= steps; i++) {
      timers.push(setTimeout(() => setBreakdownStep(i), i * 350));
    }

    // Pizza rain after all steps revealed
    timers.push(setTimeout(() => {
      const drops: RainDrop[] = [];
      for (let i = 0; i < 80; i++) {
        drops.push({
          id: rainId++, x: Math.random() * 100, y: -(Math.random() * 40 + 5),
          speed: 1.5 + Math.random() * 3, size: 16 + Math.random() * 20,
          opacity: 0.5 + Math.random() * 0.5,
        });
      }
      setExitRain(drops);
    }, (steps + 1) * 350));

    return () => timers.forEach(clearTimeout);
  }, [isScore, breakdown]);

  // Rain animation
  useEffect(() => {
    if (exitRain.length === 0) return;
    const raf = requestAnimationFrame(function rainLoop() {
      setExitRain(prev => {
        const next = prev.map(d => ({
          ...d, y: d.y + d.speed * 0.4,
          opacity: d.y > 80 ? Math.max(0, d.opacity - 0.02) : d.opacity,
        })).filter(d => d.y < 120);
        if (next.length > 0) requestAnimationFrame(rainLoop);
        return next;
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [exitRain.length > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const addFloatingScore = useCallback((x: number, y: number, text: string, color: string) => {
    const id = scoreId++;
    setFloatingScores(prev => [...prev.slice(-8), { id, x, y, text, color }]);
    setTimeout(() => setFloatingScores(prev => prev.filter(s => s.id !== id)), 1200);
  }, []);

  const spawnParticles = useCallback((x: number, y: number) => {
    for (let i = 0; i < 5; i++) {
      particlesRef.current.push({
        id: particleId++,
        x: x + (Math.random() - 0.5) * 0.02, y: y + (Math.random() - 0.5) * 0.02,
        vx: (Math.random() - 0.5) * 0.004, vy: (Math.random() - 0.5) * 0.004,
        life: 600, maxLife: 600, size: 10 + Math.random() * 14,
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

  const bennyTopOffset = isIntro ? bennyEnterY : 0;
  const showBenny = isIntro ? introPhase === "benny-enter" || introPhase === "go" : (isActive || isScore);
  const showGameplay = isActive || (isIntro && introPhase === "go");

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden" style={{ touchAction: "none" }}>

      {/* Sky gradient */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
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
      <div className="absolute inset-0 pointer-events-none">
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="absolute rounded-full" style={{
            width: 100 + i * 70, height: 35 + i * 12,
            left: `${(i * 19 + progress * 80 + i * 7) % 130 - 15}%`,
            top: `${15 + i * 12 + progress * 50}%`,
            background: `hsla(0, 0%, 100%, ${0.15 + (1 - progress) * 0.15})`,
            filter: `blur(${16 + i * 4}px)`, transition: "top 0.3s linear",
          }} />
        ))}
      </div>

      {/* Globe */}
      <div className="absolute left-1/2 pointer-events-none" style={{
        bottom: `-${(1 - globeScale) * 30}%`,
        transform: `translateX(-50%) scale(${globeScale})`,
        width: "120vw", height: "120vw", maxWidth: 1200, maxHeight: 1200, borderRadius: "50%",
        background: `radial-gradient(circle at 40% 35%, hsla(140,50%,65%,0.6) 0%, hsla(200,60%,55%,0.5) 40%, hsla(210,70%,45%,0.4) 70%, hsla(220,60%,35%,0.3) 100%)`,
        boxShadow: "0 0 80px 20px hsla(200,60%,60%,0.2), inset 0 -20px 60px hsla(200,80%,30%,0.15)",
        transition: "transform 0.3s ease, bottom 0.3s ease",
      }} />

      {/* Collectible items */}
      {showGameplay && items.map(item => {
        const isBtc = item.type === "bitcoin";
        const isChest = item.type === "chest";
        const size = isBtc ? BITCOIN_SIZE : isChest ? CHEST_SIZE : ITEM_SIZE;
        const now = Date.now();
        const btcSpin = isBtc ? (now * 0.06 + item.wobble * 60) % 360 : 0;
        const btcPulse = isBtc ? 0.85 + Math.sin(now * 0.004 + item.wobble) * 0.15 : 0;
        const itemImg = getItemImage(item.type);
        const wobbleRotate = Math.sin(now * 0.003 + item.wobble) * 12;
        return (
          <div key={item.id} className="absolute pointer-events-none" style={{
            left: item.x * vw - size / 2,
            top: item.y * vh - size / 2,
            width: size, height: size,
          }}>
            {isBtc ? (
              /* ── Premium Bitcoin with coin asset ── */
              <div style={{
                width: size, height: size,
                borderRadius: "50%",
                boxShadow: `0 0 ${14 + btcPulse * 10}px ${4 + btcPulse * 4}px hsla(45,100%,55%,${0.4 + btcPulse * 0.25})`,
                transform: `scale(${0.95 + btcPulse * 0.08})`,
                transition: "transform 0.05s linear",
              }}>
                <img src={rewardCoin} alt="₿" className="w-full h-full object-contain"
                  style={{ filter: `drop-shadow(0 0 6px hsla(45,100%,60%,0.7))` }} />
              </div>
            ) : isRisk(item.type) ? (
              /* ── Damage items with assets ── */
              <img src={getDamageImage(item.type) || ""} alt={item.type}
                className="w-full h-full object-contain"
                style={{
                  filter: "drop-shadow(0 0 6px hsla(0,80%,50%,0.5))",
                  transform: `rotate(${wobbleRotate}deg)`,
                }} />
            ) : itemImg ? (
              /* ── Reward items with actual assets ── */
              <img src={itemImg} alt={item.type}
                className="w-full h-full object-contain"
                style={{
                  filter: isChest
                    ? "drop-shadow(0 0 10px hsla(45,90%,50%,0.5))"
                    : "drop-shadow(0 0 4px hsla(0,0%,100%,0.5))",
                  transform: `rotate(${wobbleRotate}deg)`,
                }} />
            ) : (
              <div style={{
                fontSize: size * 0.75, lineHeight: `${size}px`, textAlign: "center",
                transform: `rotate(${wobbleRotate}deg)`,
              }}>
                {getEmoji(item.type)}
              </div>
            )}
          </div>
        );
      })}

      {/* Particles */}
      {particles.map(p => (
        <div key={p.id} className="absolute pointer-events-none" style={{
          left: p.x * vw, top: p.y * vh, fontSize: p.size,
          opacity: p.life / p.maxLife,
          transform: `scale(${0.5 + (p.life / p.maxLife) * 0.5})`,
        }}>{p.emoji}</div>
      ))}

      {/* Benny */}
      {showBenny && (
        <div className="absolute pointer-events-none z-[5]" style={{
          left: bennyX * vw - BENNY_SIZE / 2,
          top: vh * 0.28 - BENNY_SIZE / 2 + bennyTopOffset,
          width: BENNY_SIZE, height: BENNY_SIZE,
          filter: debuff === "jitter" ? "brightness(1.1) saturate(0.6) hue-rotate(10deg)"
            : debuff ? "brightness(1.2) saturate(0.7)"
            : activeBuff === "speed-boost" ? "brightness(1.1) hue-rotate(-10deg)"
            : activeBuff === "magnet" ? "brightness(1.05) saturate(1.2)"
            : undefined,
          transition: "top 0.1s ease-out, filter 0.3s ease",
        }}>
          <img src={bennyChute} alt="Benny" className="w-full h-full object-contain"
            style={{ transform: `rotate(${Math.sin(Date.now() * 0.002) * 5}deg)` }} />
          {/* Magnet aura */}
          {activeBuff === "magnet" && (
            <div className="absolute inset-[-16px] rounded-full pointer-events-none" style={{
              border: "2px solid hsla(45,80%,60%,0.3)",
              background: "hsla(45,70%,60%,0.06)",
              animation: "pulse 1s ease-in-out infinite",
            }} />
          )}
          {/* Buff indicator */}
          {activeBuff && !debuff && (
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap"
              style={{
                background: activeBuff === "combo-shield" ? "hsla(140,70%,40%,0.85)"
                  : activeBuff === "speed-boost" ? "hsla(15,85%,50%,0.85)"
                  : "hsla(45,80%,45%,0.85)",
                color: "hsl(0,0%,100%)",
              }}>
              {activeBuff === "combo-shield" ? "🛡️ SHIELD" : activeBuff === "speed-boost" ? "⚡ SPEED" : "🧲 MAGNET"}
            </div>
          )}
          {/* Debuff indicator */}
          {debuff && (
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap"
              style={{ background: "hsla(0,80%,50%,0.85)", color: "hsl(0,0%,100%)" }}>
              {getDebuffLabel(debuff)}
            </div>
          )}
        </div>
      )}

      {/* Haze overlay (olives debuff) */}
      {debuff === "haze" && showGameplay && (
        <div className="absolute inset-0 pointer-events-none z-[8]" style={{
          background: "radial-gradient(ellipse at center, transparent 30%, hsla(60,20%,30%,0.35) 100%)",
          transition: "opacity 0.4s ease",
        }} />
      )}

      <AnimatePresence>
        {floatingScores.map(s => (
          <motion.div key={s.id} className="absolute pointer-events-none z-[10] font-bold text-lg"
            style={{ left: s.x * vw, top: s.y * vh, color: s.color, textShadow: "0 2px 8px hsla(0,0%,0%,0.3)" }}
            initial={{ opacity: 0, y: 0, scale: 0.5 }} animate={{ opacity: 1, y: -40, scale: 1.2 }}
            exit={{ opacity: 0, y: -70, scale: 0.8 }} transition={{ duration: 0.8, ease: "easeOut" }}>
            {s.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* HUD */}
      <AnimatePresence>
        {isActive && (
          <motion.div className="absolute top-4 left-0 right-0 z-[15] flex justify-between items-start px-6"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
            <div className="px-4 py-2 rounded-2xl font-display font-bold"
              style={{ background: "hsla(0,0%,100%,0.85)", backdropFilter: "blur(12px)", color: "hsl(var(--foreground))", boxShadow: "0 4px 20px hsla(0,0%,0%,0.1)" }}>
              <div className="text-[10px] uppercase tracking-widest" style={{ color: "hsl(var(--foreground) / 0.5)" }}>Score</div>
              <div className="text-2xl">{hudScore.toLocaleString()} 🍕</div>
            </div>
            <div className="px-4 py-2 rounded-2xl font-display font-bold text-center"
              style={{
                background: hudMultiplier > 1 ? "hsla(45,100%,50%,0.9)" : "hsla(0,0%,100%,0.85)",
                backdropFilter: "blur(12px)",
                color: hudMultiplier > 1 ? "hsl(30,80%,20%)" : "hsl(var(--foreground))",
                boxShadow: hudMultiplier > 1 ? "0 0 24px 4px hsla(45,100%,55%,0.4), 0 4px 20px hsla(45,100%,50%,0.3)" : "0 4px 20px hsla(0,0%,0%,0.1)",
                transition: "all 0.3s ease",
              }}>
              <div className="text-[10px] uppercase tracking-widest" style={{ opacity: 0.6 }}>₿ Multiplier</div>
              <div className="text-2xl">x{hudMultiplier}</div>
              {hudMultiplier > 1 && (
                <div className="text-[9px] mt-0.5" style={{ opacity: 0.7 }}>
                  {bitcoinCountRef.current}/{MAX_BITCOIN} ₿
                </div>
              )}
            </div>
            <div className="px-4 py-2 rounded-2xl font-display font-bold"
              style={{ background: "hsla(0,0%,100%,0.85)", backdropFilter: "blur(12px)", color: "hsl(var(--foreground))", boxShadow: "0 4px 20px hsla(0,0%,0%,0.1)" }}>
              <div className="text-[10px] uppercase tracking-widest" style={{ color: "hsl(var(--foreground) / 0.5)" }}>Altitude</div>
              <div className="text-2xl">{Math.round((1 - progress) * 100)}%</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Intro title card */}
      <AnimatePresence>
        {isIntro && (introPhase === "title" || introPhase === "benny-enter") && (
          <motion.div className="absolute inset-0 z-[20] flex flex-col items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <motion.div initial={{ scale: 0.7, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.1, opacity: 0, y: -30 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="text-center">
              <div className="text-6xl sm:text-7xl mb-3">🪂</div>
              <h2 className="font-hub-display text-3xl sm:text-5xl tracking-tight"
                style={{ color: "hsl(0,0%,100%)", textShadow: "0 4px 24px hsla(0,0%,0%,0.3)" }}>
                BENNY'S SKY DROP
              </h2>
              <p className="font-display text-xs sm:text-sm mt-2 tracking-wide"
                style={{ color: "hsla(0,0%,100%,0.7)", textShadow: "0 2px 8px hsla(0,0%,0%,0.2)" }}>
                Guide Benny · Collect rewards · Avoid hazards
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exit pizza rain */}
      {exitRain.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-[18]">
          {exitRain.map(d => (
            <div key={d.id} className="absolute" style={{
              left: `${d.x}%`, top: `${d.y}%`, fontSize: d.size, opacity: d.opacity,
            }}>🍕</div>
          ))}
        </div>
      )}

      {/* ── Score Breakdown Panel ── */}
      <AnimatePresence>
        {(isScore || isOutro) && breakdown && (
          <motion.div className="absolute inset-0 z-[20] flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <motion.div
              initial={{ scale: 0.7, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-[340px] sm:w-[400px] px-6 sm:px-8 py-8 rounded-3xl"
              style={{
                background: "hsla(0,0%,100%,0.94)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 20px 60px hsla(0,0%,0%,0.2)",
              }}
            >
              {/* Header */}
              <div className="text-center mb-5">
                <div className="text-4xl mb-1">🪂</div>
                <h3 className="font-hub-display text-xl sm:text-2xl" style={{ color: "hsl(var(--foreground))" }}>
                  SKY DROP COMPLETE
                </h3>
              </div>

              {/* Breakdown lines */}
              <div className="space-y-1.5 font-display text-sm">
                <BreakdownLine step={1} current={breakdownStep} label="Survival" emoji="⏱️"
                  detail={`${breakdown.survivalTime.toFixed(0)}s × ${SURVIVAL_PER_SEC}/s`}
                  value={breakdown.survivalPoints} />
                <BreakdownLine step={2} current={breakdownStep} label="Rewards" emoji="🍕"
                  detail={`${breakdown.rewardCount} items`}
                  value={breakdown.rewardPoints} />
                <BreakdownLine step={3} current={breakdownStep} label="Chests" emoji="📦"
                  detail={`${breakdown.chestCount} found`}
                  value={breakdown.chestPoints} />
                <BreakdownLine step={4} current={breakdownStep} label="Landing" emoji="🌍"
                  detail="safe landing"
                  value={breakdown.landingBonus} />
                {breakdown.damageCount > 0 && (
                  <BreakdownLine step={5} current={breakdownStep} label="Damage" emoji="💥"
                    detail={`${breakdown.damageCount} hits`}
                    value={-breakdown.damagePoints} negative />
                )}

                {/* Subtotal bar */}
                {breakdownStep >= 5 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex justify-between items-center pt-1 mt-1"
                    style={{ borderTop: "1px solid hsla(0,0%,0%,0.08)" }}>
                    <span style={{ color: "hsl(var(--foreground) / 0.5)" }}>Subtotal</span>
                    <span className="font-bold" style={{ color: "hsl(var(--foreground))" }}>
                      {breakdown.subtotal.toLocaleString()}
                    </span>
                  </motion.div>
                )}

                {/* Multiplier */}
                {breakdownStep >= 6 && breakdown.bitcoinCount > 0 && (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex justify-between items-center py-1 px-2 -mx-2 rounded-lg"
                    style={{ background: "hsla(45,100%,50%,0.12)" }}>
                    <span style={{ color: "hsl(45,80%,40%)" }}>
                      ₿ Bitcoin ×{breakdown.bitcoinMultiplier}
                    </span>
                    <span className="font-bold" style={{ color: "hsl(45,80%,40%)" }}>
                      {breakdown.afterMultiplier.toLocaleString()}
                    </span>
                  </motion.div>
                )}

                {/* Combo bonus */}
                {breakdownStep >= 7 && breakdown.comboBonus > 0 && (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex justify-between items-center py-1 px-2 -mx-2 rounded-lg"
                    style={{ background: "hsla(280,60%,50%,0.08)" }}>
                    <span style={{ color: "hsl(280,60%,45%)" }}>
                      🔥 Combo ×{breakdown.comboStreak}
                    </span>
                    <span className="font-bold" style={{ color: "hsl(280,60%,45%)" }}>
                      +{breakdown.comboBonus.toLocaleString()}
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Final total */}
              {breakdownStep >= 7 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: [0.8, 1.08, 1] }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="text-center mt-5 pt-4"
                  style={{ borderTop: "2px solid hsla(0,0%,0%,0.08)" }}
                >
                  <div className="font-hub-display text-4xl sm:text-5xl"
                    style={{ color: "hsl(var(--primary))", textShadow: "0 2px 12px hsla(5,85%,50%,0.3)" }}>
                    {breakdown.finalTotal.toLocaleString()}
                  </div>
                  <div className="font-display text-base mt-1" style={{ color: "hsl(var(--foreground) / 0.5)" }}>
                    pizzas delivered 🍕
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Phase indicator */}
      {isActive && (
        <motion.div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[15] px-4 py-1.5 rounded-full font-display text-xs tracking-widest uppercase"
          style={{ background: "hsla(0,0%,100%,0.7)", backdropFilter: "blur(8px)", color: "hsl(var(--foreground) / 0.5)" }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          {phase === "early" ? "☁️ High Altitude" : phase === "mid" ? "🌤️ Mid Sky" : "🌍 Final Approach"}
        </motion.div>
      )}
    </div>
  );
};

// ── Breakdown line component ──
function BreakdownLine({ step, current, label, emoji, detail, value, negative }: {
  step: number; current: number; label: string; emoji: string;
  detail: string; value: number; negative?: boolean;
}) {
  if (current < step) return null;
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="flex justify-between items-center"
    >
      <div className="flex items-center gap-2">
        <span>{emoji}</span>
        <span style={{ color: "hsl(var(--foreground) / 0.7)" }}>{label}</span>
        <span className="text-[11px]" style={{ color: "hsl(var(--foreground) / 0.35)" }}>{detail}</span>
      </div>
      <span className="font-bold tabular-nums" style={{
        color: negative ? "hsl(0,70%,50%)" : "hsl(var(--foreground))",
      }}>
        {negative ? "" : "+"}{value.toLocaleString()}
      </span>
    </motion.div>
  );
}

export default SkyDrop;

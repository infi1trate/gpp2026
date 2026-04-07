import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import bennyChute from "@/assets/benny-chute.png";
import cloud1 from "@/assets/cloud1.png";
import cloud2 from "@/assets/cloud2.png";

// ── Sprite imports ──
import sprCoin from "@/assets/reward-coin.png";
import sprBasil from "@/assets/reward-basil.png";
import sprPepper from "@/assets/reward-pepper.png";
import sprCheese from "@/assets/reward-cheese.png";
import sprChest from "@/assets/reward-chest.png";
import sprShroom from "@/assets/damage-shroom.png";
import sprBluecheese from "@/assets/damage-bluecheese.png";
import sprPepperoni from "@/assets/damage-pepperoni.png";
import sprPineapple from "@/assets/damage-pineapple.png";
import sprOlives from "@/assets/damage-olives.png";

// ── Config ──
const ROUND_DURATION = 14000;
const EARLY_END = 0.3;
const MID_END = 0.7;

const BENNY_W = 480;
const BENNY_H = 576;
const ITEM_SIZE_BASE = 120;
const CHEST_SIZE_BASE = 160;
const BITCOIN_SIZE_BASE = 170;
const DAMAGE_SIZE_BASE = 110;
const COLLECT_RADIUS = 180;
const BENNY_Y_FRAC = 0.20; // Benny sits at 20% from top of viewport

const INTRO_TOTAL_DUR = 1200;
const INTRO_BENNY_ENTER = 700;
const OUTRO_DUR = 2800;

// ── Scoring ──
const SURVIVAL_PER_SEC = 35;
const REWARD_POINTS = 75;
const CHEST_POINTS = 300;
const LANDING_BONUS = 500;
const DAMAGE_PER_HIT = 40;
const MAX_BITCOIN = 8;
const COMBO_PER_BTC = 40;
const MAX_COMBO_BONUS = 400;

// ── Item types ──
type ItemType = "coin" | "bitcoin" | "basil" | "pepper" | "cheese" | "chest" | "shroom" | "pineapple" | "bluecheese" | "pepperoni" | "olives";

const REWARD_TYPES: ItemType[] = ["coin", "basil", "pepper", "cheese"];
const RISK_TYPES: ItemType[] = ["shroom", "pineapple", "bluecheese", "pepperoni", "olives"];

function isRisk(t: ItemType): boolean {
  return RISK_TYPES.includes(t);
}

const SPRITE_MAP: Record<ItemType, string> = {
  coin: sprCoin,
  basil: sprBasil,
  pepper: sprPepper,
  cheese: sprCheese,
  chest: sprChest,
  bitcoin: sprCoin, // Bitcoin uses the coin sprite with enhanced glow/spin
  shroom: sprShroom,
  bluecheese: sprBluecheese,
  pepperoni: sprPepperoni,
  pineapple: sprPineapple,
  olives: sprOlives,
};

interface Collectible {
  id: number; type: ItemType;
  x: number; y: number; speed: number; collected: boolean; wobble: number;
  depth: number; // 0 = foreground, 1 = midground, 2 = background
}

// ── Lane system ──
const LANES = [0.12, 0.28, 0.50, 0.72, 0.88];
const LANE_JITTER = 0.04;
function laneX(lane: number): number {
  return LANES[lane] + (Math.random() - 0.5) * LANE_JITTER * 2;
}

// ── Spawn patterns ──
interface SpawnEntry { type: ItemType; lane: number; delay: number; }

function btcArcPattern(startLane: number, dir: 1 | -1): SpawnEntry[] {
  const count = 3 + Math.floor(Math.random() * 2);
  const entries: SpawnEntry[] = [];
  for (let i = 0; i < count; i++) {
    const lane = Math.min(4, Math.max(0, startLane + dir * i));
    entries.push({ type: "bitcoin", lane, delay: i * 180 });
  }
  return entries;
}

function rewardCluster(): SpawnEntry[] {
  const center = 1 + Math.floor(Math.random() * 3);
  return [
    { type: REWARD_TYPES[Math.floor(Math.random() * 4)], lane: center - 1, delay: 0 },
    { type: REWARD_TYPES[Math.floor(Math.random() * 4)], lane: center, delay: 100 },
    { type: REWARD_TYPES[Math.floor(Math.random() * 4)], lane: center + 1, delay: 200 },
  ].filter(e => e.lane >= 0 && e.lane <= 4);
}

function riskCorridor(): SpawnEntry[] {
  const safeLane = 1 + Math.floor(Math.random() * 3);
  const entries: SpawnEntry[] = [{ type: "bitcoin", lane: safeLane, delay: 0 }];
  if (safeLane > 0) entries.push({ type: RISK_TYPES[Math.floor(Math.random() * RISK_TYPES.length)], lane: safeLane - 1, delay: 50 });
  if (safeLane < 4) entries.push({ type: RISK_TYPES[Math.floor(Math.random() * RISK_TYPES.length)], lane: safeLane + 1, delay: 50 });
  return entries;
}

function chestPattern(): SpawnEntry[] {
  const lane = 1 + Math.floor(Math.random() * 3);
  const entries: SpawnEntry[] = [{ type: "chest", lane, delay: 0 }];
  if (lane > 0) entries.push({ type: "coin", lane: lane - 1, delay: 80 });
  if (lane < 4) entries.push({ type: "coin", lane: lane + 1, delay: 80 });
  return entries;
}

function gauntlet(): SpawnEntry[] {
  const entries: SpawnEntry[] = [];
  const safeIdx = Math.floor(Math.random() * 5);
  for (let i = 0; i < 5; i++) {
    entries.push({
      type: i === safeIdx ? "bitcoin" : (Math.random() < 0.5 ? RISK_TYPES[Math.floor(Math.random() * RISK_TYPES.length)] : REWARD_TYPES[Math.floor(Math.random() * 4)]),
      lane: i, delay: 0,
    });
  }
  return entries;
}

// ── Pattern queue ──
interface QueuedSpawn { type: ItemType; x: number; spawnAt: number; }
let spawnQueue: QueuedSpawn[] = [];
let patternCooldown = 0;

function enqueuePattern(pattern: SpawnEntry[], now: number) {
  for (const entry of pattern) {
    spawnQueue.push({ type: entry.type, x: laneX(entry.lane), spawnAt: now + entry.delay });
  }
}

function scheduleNextPattern(phase: "early" | "mid" | "final", now: number) {
  const r = Math.random();
  if (phase === "early") {
    // Bitcoin-heavy early phase
    if (r < 0.45) { enqueuePattern(btcArcPattern(Math.random() < 0.5 ? 0 : 4, Math.random() < 0.5 ? 1 : -1), now); patternCooldown = 800; }
    else if (r < 0.75) { enqueuePattern(rewardCluster(), now); patternCooldown = 700; }
    else { enqueuePattern([{ type: "bitcoin", lane: Math.floor(Math.random() * 5), delay: 0 }], now); patternCooldown = 500; }
  } else if (phase === "mid") {
    if (r < 0.35) { enqueuePattern(btcArcPattern(Math.random() < 0.5 ? 0 : 4, Math.random() < 0.5 ? 1 : -1), now); patternCooldown = 700; }
    else if (r < 0.50) { enqueuePattern(riskCorridor(), now); patternCooldown = 700; }
    else if (r < 0.58) { enqueuePattern(chestPattern(), now); patternCooldown = 900; }
    else if (r < 0.80) { enqueuePattern(rewardCluster(), now); patternCooldown = 600; }
    else { enqueuePattern([{ type: "bitcoin", lane: Math.floor(Math.random() * 5), delay: 0 }], now); patternCooldown = 400; }
  } else {
    if (r < 0.15) { enqueuePattern(gauntlet(), now); patternCooldown = 700; }
    else if (r < 0.45) { enqueuePattern(btcArcPattern(Math.random() < 0.5 ? 0 : 4, Math.random() < 0.5 ? 1 : -1), now); patternCooldown = 600; }
    else if (r < 0.55) { enqueuePattern(riskCorridor(), now); patternCooldown = 500; }
    else if (r < 0.65) { enqueuePattern(chestPattern(), now); patternCooldown = 800; }
    else { enqueuePattern(rewardCluster(), now); patternCooldown = 500; }
  }
}

// ── Score breakdown ──
interface ScoreBreakdown {
  survivalTime: number; survivalPoints: number;
  rewardCount: number; rewardPoints: number;
  chestCount: number; chestPoints: number;
  landingBonus: number;
  damageCount: number; damagePoints: number;
  subtotal: number;
  bitcoinCount: number; bitcoinMultiplier: number; afterMultiplier: number;
  comboStreak: number; comboBonus: number;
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
    survivalTime: survivalSec, survivalPoints,
    rewardCount: rewards, rewardPoints,
    chestCount: chests, chestPoints, landingBonus,
    damageCount: damageHits, damagePoints, subtotal,
    bitcoinCount: clampedBtc, bitcoinMultiplier, afterMultiplier,
    comboStreak, comboBonus, finalTotal,
  };
}

// ── Floating score + particle helpers ──
interface FloatingScore { id: number; x: number; y: number; text: string; color: string; }
let scoreId = 0;

interface Particle {
  id: number; x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
}
let particleId = 0;
let nextId = 0;

interface RainDrop { id: number; x: number; y: number; speed: number; size: number; opacity: number; }
let rainId = 0;

// ── Cloud data using hero cloud assets ──
interface ParallaxCloud {
  id: number; src: string; x: number; baseY: number; w: number;
  speed: number; opacity: number; layer: "high" | "mid" | "low";
  drift: number; // horizontal drift direction
}

function generateClouds(): ParallaxCloud[] {
  const clouds: ParallaxCloud[] = [];
  let id = 0;

  // High altitude — sparse, slow, wispy, wide
  for (let i = 0; i < 5; i++) {
    clouds.push({
      id: id++, src: i % 2 === 0 ? cloud1 : cloud2,
      x: Math.random() * 120 - 10, baseY: -10 + Math.random() * 40,
      w: 260 + Math.random() * 220, speed: 0.15 + Math.random() * 0.15,
      opacity: 0.12 + Math.random() * 0.10, layer: "high",
      drift: (Math.random() - 0.5) * 0.25,
    });
  }

  // Mid altitude — moderate density, layered parallax
  for (let i = 0; i < 8; i++) {
    clouds.push({
      id: id++, src: i % 2 === 0 ? cloud2 : cloud1,
      x: Math.random() * 130 - 15, baseY: 20 + Math.random() * 40,
      w: 200 + Math.random() * 240, speed: 0.35 + Math.random() * 0.30,
      opacity: 0.18 + Math.random() * 0.14, layer: "mid",
      drift: (Math.random() - 0.5) * 0.45,
    });
  }

  // Low altitude — dense, fast, thick, partially occluding
  for (let i = 0; i < 12; i++) {
    clouds.push({
      id: id++, src: i % 2 === 0 ? cloud1 : cloud2,
      x: Math.random() * 140 - 20, baseY: 50 + Math.random() * 60,
      w: 240 + Math.random() * 320, speed: 0.55 + Math.random() * 0.55,
      opacity: 0.22 + Math.random() * 0.18, layer: "low",
      drift: (Math.random() - 0.5) * 0.7,
    });
  }

  return clouds;
}

// ═══════════════════════════════════════════════
// ── COMPONENT ──
// ═══════════════════════════════════════════════

const SkyDrop = () => {
  const { blastState, endSkyDrop, setSkydropProgress } = usePizzaCounter();

  // ── Strict mode ownership ──
  const isBlastMode = blastState === "bonus_blast_intro" || blastState === "bonus_blast_active" || blastState === "bonus_blast_outro";
  const isIntro = blastState === "skydrop_intro";
  const isActive = blastState === "skydrop_active";
  const isScore = blastState === "skydrop_score";
  const isOutro = blastState === "skydrop_outro";
  const isVisible = !isBlastMode && (isIntro || isActive || isScore || isOutro);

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
  const debuffRef = useRef<string | null>(null);
  const debuffTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const [phase, setPhase] = useState<"intro" | "early" | "mid" | "final">("intro");
  const roundStartRef = useRef(0);
  const frameRef = useRef<number>();
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const endSkyDropRef = useRef(endSkyDrop);
  endSkyDropRef.current = endSkyDrop;

  // ── Scoring trackers ──
  const chuteOpenRef = useRef(false);
  const rewardCountRef = useRef(0);
  const chestCountRef = useRef(0);
  const damageCountRef = useRef(0);
  const bitcoinCountRef = useRef(0);
  const comboStreakRef = useRef(0);
  const maxComboRef = useRef(0);

  const [hudScore, setHudScore] = useState(0);
  const [hudMultiplier, setHudMultiplier] = useState(1);

  // Intro
  const [introPhase, setIntroPhase] = useState<"sky-shift" | "benny-drop" | "go">("sky-shift");
  const [bennyEnterY, setBennyEnterY] = useState(-250);
  const [chuteOpen, setChuteOpen] = useState(false);

  // Outro
  const [outroPhase, setOutroPhase] = useState<"idle" | "fade-items" | "descend" | "merge" | "rain" | "done">("idle");
  const [outroBennyY, setOutroBennyY] = useState(BENNY_Y_FRAC);
  const [outroBennyScale, setOutroBennyScale] = useState(1);

  // Score merge — Benny falls into globe before score card
  const [scoreMergePhase, setScoreMergePhase] = useState<"idle" | "descend" | "bubble" | "card">("idle");
  const [scoreBennyY, setScoreBennyY] = useState(BENNY_Y_FRAC);
  const [scoreBennyScale, setScoreBennyScale] = useState(1);
  const [scoreBennyOpacity, setScoreBennyOpacity] = useState(1);

  // Score breakdown
  const [breakdown, setBreakdown] = useState<ScoreBreakdown | null>(null);
  const [breakdownStep, setBreakdownStep] = useState(0);
  const [exitRain, setExitRain] = useState<RainDrop[]>([]);

  // Parallax clouds
  const clouds = useMemo(() => generateClouds(), []);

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

  // ── Intro sequence — staged, cinematic entry ──
  useEffect(() => {
    if (!isIntro) return;
    setHudScore(0); setHudMultiplier(1);
    rewardCountRef.current = 0; chestCountRef.current = 0;
    damageCountRef.current = 0; bitcoinCountRef.current = 0;
    comboStreakRef.current = 0; maxComboRef.current = 0;
    setItems([]); itemsRef.current = [];
    setParticles([]); particlesRef.current = [];
    setDebuff(null); debuffRef.current = null; setProgress(0); setPhase("intro");
    setExitRain([]); setBreakdown(null); setBreakdownStep(0);
    setScoreMergePhase("idle"); setScoreBennyY(BENNY_Y_FRAC); setScoreBennyScale(1); setScoreBennyOpacity(1);
    currentXRef.current = 0.5; targetXRef.current = 0.5; setBennyX(0.5);
    setBennyEnterY(-350);
    setChuteOpen(false);
    setOutroPhase("idle"); setOutroBennyY(BENNY_Y_FRAC); setOutroBennyScale(1);

    window.scrollTo({ top: 0, behavior: "smooth" });
    setIntroPhase("sky-shift");

    // Phase 1 (0–400ms): Sky shift — globe eases to bottom-center via skydropProgress
    const introStart = Date.now();
    let introRaf: number;
    const animateIntro = () => {
      const elapsed = Date.now() - introStart;

      // Smooth globe staging over first 600ms
      if (elapsed < 600) {
        const t = elapsed / 600;
        const eased = 1 - (1 - t) * (1 - t); // ease-out quad
        setSkydropProgress(eased * 0.05); // subtle initial position
      }

      if (elapsed < INTRO_TOTAL_DUR) {
        introRaf = requestAnimationFrame(animateIntro);
      }
    };
    introRaf = requestAnimationFrame(animateIntro);

    // Phase 2 (300ms): Benny drops in from above with smooth cubic ease
    const t1 = setTimeout(() => {
      setIntroPhase("benny-drop");
      setChuteOpen(false);
      chuteOpenRef.current = false;
      const start = Date.now();
      const animateBenny = () => {
        const elapsed = Date.now() - start;
        const t = Math.min(elapsed / INTRO_BENNY_ENTER, 1);
        // Smooth cubic ease-out
        const eased = 1 - (1 - t) * (1 - t) * (1 - t);
        setBennyEnterY(-350 + eased * 350);
        // Open chute at 45% through descent
        if (t > 0.45 && !chuteOpenRef.current) { setChuteOpen(true); chuteOpenRef.current = true; }
        if (t < 1) requestAnimationFrame(animateBenny);
      };
      requestAnimationFrame(animateBenny);
    }, 350);

    // Phase 3: Go — gameplay begins
    const t2 = setTimeout(() => { setIntroPhase("go"); setPhase("early"); }, INTRO_TOTAL_DUR);

    return () => {
      clearTimeout(t1); clearTimeout(t2);
      cancelAnimationFrame(introRaf);
    };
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
    spawnQueue = [];
    patternCooldown = 0;

    let lastRenderTime = 0;
    const RENDER_INTERVAL = 32; // ~30fps for React state, RAF stays at 60fps for refs

    const loop = () => {
      const now = Date.now();
      const elapsed = now - roundStartRef.current;
      const prog = Math.min(elapsed / ROUND_DURATION, 1);
      setProgress(prog);
      setSkydropProgress(prog);
      const currentPhase = prog < EARLY_END ? "early" : prog < MID_END ? "mid" : "final";
      setPhase(currentPhase);

      // Smooth Benny X — higher ease factor for snappier response
      const currentDebuff = debuffRef.current;
      const slippery = currentDebuff === "slippery";
      const reversed = currentDebuff === "reversed";
      let target = targetXRef.current;
      if (reversed) target = 1 - target;
      const ease = slippery ? 0.05 : 0.12;
      currentXRef.current += (target - currentXRef.current) * ease;
      setBennyX(currentXRef.current);

      // Pattern-based spawning
      const spawnNow = elapsed;
      patternCooldown -= 16;
      if (patternCooldown <= 0 && spawnQueue.length === 0) {
        scheduleNextPattern(currentPhase, spawnNow);
      }

      // Drain spawn queue
      const pending = spawnQueue.filter(s => s.spawnAt <= spawnNow);
      spawnQueue = spawnQueue.filter(s => s.spawnAt > spawnNow);
      for (const s of pending) {
        const depth = Math.random() < 0.15 ? 2 : Math.random() < 0.35 ? 1 : 0;
        const depthSpeedMult = depth === 2 ? 0.65 : depth === 1 ? 0.82 : 1;
        itemsRef.current.push({
          id: nextId++, type: s.type,
          x: s.x, y: -0.15,
          speed: (s.type === "bitcoin" ? 0.007 + Math.random() * 0.004 : 0.008 + Math.random() * 0.006) * depthSpeedMult,
          collected: false, wobble: Math.random() * Math.PI * 2,
          depth,
        });
      }

      // Move items + collection
      // Benny is rendered at top: vh * BENNY_Y_FRAC
      // In item coords (y=1 at top, y=0 at bottom), that's y = 1 - BENNY_Y_FRAC
      const bennyScreenX = currentXRef.current;
      const bennyScreenY = 1 - BENNY_Y_FRAC;
      const collectR = COLLECT_RADIUS / window.innerWidth;
      const alive: Collectible[] = [];

      for (const item of itemsRef.current) {
        if (item.collected) continue;
        item.y += item.speed;
        item.x += Math.sin(Date.now() * 0.003 + item.wobble) * 0.0008;

        // Only foreground items are collectible
        if (item.depth > 0) {
          if (item.y < 1.2) alive.push(item);
          continue;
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
            const comboLabel = comboStreakRef.current > 1 ? ` x${comboStreakRef.current}` : "";
            addFloatingScore(item.x, item.y, `${mult}x BTC${comboLabel}`, "hsl(45, 100%, 55%)");
            playCollectSound("bitcoin");
            spawnGlowParticles(item.x, item.y, "hsl(45,100%,65%)");
          } else if (item.type === "chest") {
            chestCountRef.current += 1;
            addFloatingScore(item.x, item.y, `+${CHEST_POINTS}`, "hsl(280, 70%, 65%)");
            playCollectSound("bitcoin");
          } else if (isRisk(item.type)) {
            damageCountRef.current += 1;
            comboStreakRef.current = 0;
            const debuffType = item.type === "shroom" ? "slow" : item.type === "pineapple" ? "reversed" : item.type === "bluecheese" ? "slippery" : item.type === "pepperoni" ? "jitter" : "haze";
            setDebuff(debuffType); debuffRef.current = debuffType;
            if (debuffTimeoutRef.current) clearTimeout(debuffTimeoutRef.current);
            debuffTimeoutRef.current = setTimeout(() => { setDebuff(null); debuffRef.current = null; }, 2500);
            addFloatingScore(item.x, item.y, `-${DAMAGE_PER_HIT}`, "hsl(0, 80%, 60%)");
            playCollectSound("risk");
          } else {
            rewardCountRef.current += 1;
            addFloatingScore(item.x, item.y, `+${REWARD_POINTS}`, "hsl(140, 70%, 50%)");
            playCollectSound("collect");
          }
          spawnParticles(item.x, item.y);

          const survSec = elapsed / 1000;
          const rough = computeBreakdown(survSec, rewardCountRef.current, chestCountRef.current, damageCountRef.current, bitcoinCountRef.current, maxComboRef.current);
          setHudScore(rough.finalTotal);
          continue;
        }
        if (item.y < 1.2) alive.push(item);
      }
      itemsRef.current = alive;

      // Particles
      const aliveP: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx; p.y += p.vy; p.vy -= 0.0001; p.life -= 16;
        if (p.life > 0) aliveP.push(p);
      }
      particlesRef.current = aliveP;

      // Throttle React state updates to ~30fps to reduce reconciliation overhead
      const shouldRender = now - lastRenderTime > RENDER_INTERVAL;
      if (shouldRender) {
        lastRenderTime = now;
        setItems([...alive]);
        setParticles([...aliveP]);
      }

      // Periodic HUD update
      if (Math.random() < 0.05) {
        const survSec = elapsed / 1000;
        const rough = computeBreakdown(survSec, rewardCountRef.current, chestCountRef.current, damageCountRef.current, bitcoinCountRef.current, maxComboRef.current);
        setHudScore(rough.finalTotal);
      }

      // End round
      if (prog >= 1) {
        const survSec = ROUND_DURATION / 1000;
        const final = computeBreakdown(survSec, rewardCountRef.current, chestCountRef.current, damageCountRef.current, bitcoinCountRef.current, maxComboRef.current);
        setBreakdown(final);
        endSkyDropRef.current(final.finalTotal);
        return;
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [isActive]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Score transition: Benny merge → speech bubble → score card ──
  useEffect(() => {
    if (!isScore || !breakdown) return;
    // Reset merge state
    setScoreMergePhase("descend");
    setScoreBennyY(BENNY_Y_FRAC);
    setScoreBennyScale(1);
    setScoreBennyOpacity(1);
    setItems([]); itemsRef.current = [];

    // Phase 1 (0–1200ms): Benny descends toward globe, shrinks, globe rises
    const mergeStart = Date.now();
    let mergeRaf: number;
    const animateMerge = () => {
      const elapsed = Date.now() - mergeStart;
      const t = Math.min(elapsed / 1200, 1);
      const eased = t * t * (3 - 2 * t); // smoothstep
      setScoreBennyY(BENNY_Y_FRAC + eased * 0.55);
      setScoreBennyScale(1 - eased * 0.75);
      setScoreBennyOpacity(t > 0.7 ? 1 - ((t - 0.7) / 0.3) : 1);
      // Drive globe upward during merge
      setSkydropProgress(Math.min(1, progress + eased * (1 - progress)));
      if (t < 1) { mergeRaf = requestAnimationFrame(animateMerge); }
    };
    mergeRaf = requestAnimationFrame(animateMerge);

    // Phase 2 (1200ms): Speech bubble "Molto Bene!"
    const t1 = setTimeout(() => {
      setScoreMergePhase("bubble");
    }, 1200);

    // Phase 3 (2200ms): Score card appears
    const t2 = setTimeout(() => {
      setScoreMergePhase("card");
      setBreakdownStep(0);
      // Stagger breakdown lines
      const steps = 7;
      const stepTimers: ReturnType<typeof setTimeout>[] = [];
      for (let i = 1; i <= steps; i++) {
        stepTimers.push(setTimeout(() => setBreakdownStep(i), i * 350));
      }
      stepTimers.push(setTimeout(() => {
        const drops: RainDrop[] = [];
        for (let i = 0; i < 80; i++) {
          drops.push({ id: rainId++, x: Math.random() * 100, y: -(Math.random() * 40 + 5), speed: 1.5 + Math.random() * 3, size: 16 + Math.random() * 20, opacity: 0.5 + Math.random() * 0.5 });
        }
        setExitRain(drops);
      }, (steps + 1) * 350));
      // Store for cleanup
      stepTimersRef.current = stepTimers;
    }, 2200);

    return () => {
      cancelAnimationFrame(mergeRaf);
      clearTimeout(t1); clearTimeout(t2);
      stepTimersRef.current.forEach(clearTimeout);
    };
  }, [isScore, breakdown]); // eslint-disable-line react-hooks/exhaustive-deps

  const stepTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // ── Outro cinematic sequence: score card fades → globe returns → hero restores ──
  const [outroCardOpacity, setOutroCardOpacity] = useState(1);
  const [outroGlobeReturn, setOutroGlobeReturn] = useState(0); // 0→1 drives globe back to hero position

  useEffect(() => {
    if (!isOutro) return;
    setOutroPhase("fade-items");
    setItems([]); itemsRef.current = [];

    // Phase 1 (0–800ms): Score card fades out gracefully
    const fadeStart = Date.now();
    let fadeRaf: number;
    const animateFade = () => {
      const t = Math.min((Date.now() - fadeStart) / 800, 1);
      setOutroCardOpacity(1 - t * t); // ease-in fade
      if (t < 1) fadeRaf = requestAnimationFrame(animateFade);
    };
    fadeRaf = requestAnimationFrame(animateFade);

    // Phase 2 (600–3200ms): Globe smoothly returns to hero position
    const returnStart = setTimeout(() => {
      setOutroPhase("descend");
      const globeStart = Date.now();
      let globeRaf: number;
      const animateReturn = () => {
        const elapsed = Date.now() - globeStart;
        const t = Math.min(elapsed / 2600, 1);
        // Smooth ease-out curve for cinematic return
        const eased = 1 - Math.pow(1 - t, 3);
        setOutroGlobeReturn(eased);
        // Drive skydropProgress back toward 0 (hero position)
        setSkydropProgress(Math.max(0, 1 - eased));
        if (t < 1) globeRaf = requestAnimationFrame(animateReturn);
        else setOutroPhase("done");
      };
      globeRaf = requestAnimationFrame(animateReturn);
      return () => cancelAnimationFrame(globeRaf);
    }, 600);

    // Phase 3 (1800ms): Celebratory pizza rain during return
    const rainTimer = setTimeout(() => {
      const drops: RainDrop[] = [];
      for (let i = 0; i < 60; i++) {
        drops.push({ id: rainId++, x: Math.random() * 100, y: -(Math.random() * 50 + 5), speed: 1 + Math.random() * 2, size: 14 + Math.random() * 18, opacity: 0.4 + Math.random() * 0.4 });
      }
      setExitRain(drops);
    }, 1200);

    return () => {
      cancelAnimationFrame(fadeRaf);
      clearTimeout(returnStart);
      clearTimeout(rainTimer);
    };
  }, [isOutro]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset outro state when returning to hero
  useEffect(() => {
    if (blastState === "hero_default") {
      setOutroCardOpacity(1);
      setOutroGlobeReturn(0);
      setOutroPhase("idle");
      setOutroBennyY(BENNY_Y_FRAC);
      setOutroBennyScale(1);
    }
  }, [blastState]);

  // Rain animation
  useEffect(() => {
    if (exitRain.length === 0) return;
    const raf = requestAnimationFrame(function rainLoop() {
      setExitRain(prev => {
        const next = prev.map(d => ({ ...d, y: d.y + d.speed * 0.4, opacity: d.y > 80 ? Math.max(0, d.opacity - 0.02) : d.opacity })).filter(d => d.y < 120);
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

  const spawnParticles = useCallback((x: number, y: number, color = "hsla(45,80%,70%,0.9)") => {
    for (let i = 0; i < 5; i++) {
      particlesRef.current.push({
        id: particleId++,
        x: x + (Math.random() - 0.5) * 0.02, y: y + (Math.random() - 0.5) * 0.02,
        vx: (Math.random() - 0.5) * 0.004, vy: (Math.random() - 0.5) * 0.004,
        life: 600, maxLife: 600, size: 4 + Math.random() * 6,
        color,
      });
    }
  }, []);

  const spawnGlowParticles = useCallback((x: number, y: number, color: string) => {
    for (let b = 0; b < 6; b++) {
      particlesRef.current.push({
        id: particleId++,
        x: x + (Math.random() - 0.5) * 0.03, y: y + (Math.random() - 0.5) * 0.03,
        vx: (Math.random() - 0.5) * 0.006, vy: (Math.random() - 0.5) * 0.006,
        life: 900, maxLife: 900, size: 6 + Math.random() * 8,
        color,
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

  // During score merge, Benny uses scoreBennyY/Scale
  const isScoreMerging = isScore && (scoreMergePhase === "descend");
  const bennyTopOffset = isIntro ? bennyEnterY
    : isOutro ? (outroBennyY - BENNY_Y_FRAC) * vh
    : isScoreMerging ? (scoreBennyY - BENNY_Y_FRAC) * vh
    : 0;
  const bennyScale = isOutro ? outroBennyScale
    : isScoreMerging ? scoreBennyScale
    : (progress > MID_END ? 1 - (progress - MID_END) / (1 - MID_END) * 0.35 : 1);
  const bennyOpacity = isScoreMerging ? scoreBennyOpacity : 1;
  const showBenny = isIntro ? introPhase === "benny-drop" || introPhase === "go"
    : isOutro ? (outroPhase === "fade-items" || outroPhase === "descend")
    : isScoreMerging ? true
    : (isActive);
  const showGameplay = isActive || (isIntro && introPhase === "go");

  // ── Debuff screen effects ──
  const screenFilter = debuff === "haze"
    ? "blur(1.5px) brightness(0.92)"
    : debuff === "jitter"
    ? undefined
    : undefined;
  const screenTransform = debuff === "jitter"
    ? `translate(${Math.sin(Date.now() * 0.02) * 2}px, ${Math.cos(Date.now() * 0.025) * 1.5}px)`
    : undefined;

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden" style={{ touchAction: "none" }}>

      {/* ── Sky gradient — shifts from deep sky to warm atmosphere ── */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: `linear-gradient(180deg,
            hsla(210, 85%, ${55 - progress * 15}%, 0.95) 0%,
            hsla(205, 75%, ${68 - progress * 12}%, 0.9) 25%,
            hsla(200, 65%, ${78 - progress * 10}%, 0.8) 50%,
            hsla(195, 55%, ${85 - progress * 8}%, ${0.6 - progress * 0.3}) 75%,
            hsla(40, 50%, ${92 - progress * 12}%, ${0.3 - progress * 0.2}) 100%
          )`,
        }}
      />

      {/* ── Parallax cloud layers using hero cloud assets ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ filter: screenFilter, transform: screenTransform }}>
        {clouds.map(cloud => {
          const scrollY = -(progress * 180 * cloud.speed);
          const driftX = cloud.drift * progress * 80;
          const y = cloud.baseY + scrollY;
          // Wrap clouds so they continuously scroll through viewport
          const wrappedY = ((((y % 200) + 200) % 200) - 50);

          // Progressive opacity: high-alt clouds fade as we descend, low-alt clouds intensify
          let phaseOpacity = cloud.opacity;
          if (cloud.layer === "high") {
            // Visible early, fade out mid-late
            phaseOpacity = cloud.opacity * Math.max(0, 1 - progress * 1.8);
          } else if (cloud.layer === "mid") {
            // Peak in mid phase
            const midCurve = 1 - Math.abs(progress - 0.5) * 2;
            phaseOpacity = cloud.opacity + midCurve * 0.15;
          } else {
            // Low: ramp up strongly in final approach
            phaseOpacity = cloud.opacity + progress * 0.35;
          }
          const finalOpacity = Math.min(Math.max(phaseOpacity, 0), 0.72);

          // Scale clouds slightly larger as we descend (atmospheric compression)
          const scaleBoost = cloud.layer === "low" ? 1 + progress * 0.3 : cloud.layer === "mid" ? 1 + progress * 0.12 : 1;

          // Low clouds render above player for partial occlusion (z-6), others behind
          const zLayer = cloud.layer === "low" ? 6 : cloud.layer === "mid" ? 2 : 1;
          // Low clouds get slight blur for depth
          const blurPx = cloud.layer === "high" ? 1.5 : cloud.layer === "mid" ? 0.5 : 0;

          return (
            <img
              key={cloud.id}
              src={cloud.src}
              alt=""
              className="absolute will-change-transform select-none"
              draggable={false}
              style={{
                left: `${cloud.x + driftX}%`,
                top: `${wrappedY}%`,
                width: cloud.w * scaleBoost,
                opacity: finalOpacity,
                zIndex: zLayer,
                filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                transition: "opacity 0.6s ease",
              }}
            />
          );
        })}
      </div>

      {/* ── Altitude wind streaks — subtle motion lines ── */}
      {isActive && progress < 0.8 && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[0, 1, 2, 3, 4].map(i => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                left: `${10 + i * 20}%`,
                top: 0,
                width: 1,
                height: "30%",
                background: `linear-gradient(180deg, transparent, hsla(0,0%,100%,${0.06 + i * 0.02}), transparent)`,
              }}
              animate={{ y: ["0%", "130%"] }}
              transition={{ duration: 1.5 + i * 0.3, repeat: Infinity, ease: "linear", delay: i * 0.2 }}
            />
          ))}
        </div>
      )}

      {/* Globe is visible behind this overlay via HeroSection — no fake glow needed */}

      {/* ── Collectible items with sprite rendering ── */}
      {showGameplay && items.map(item => {
        const isBtc = item.type === "bitcoin";
        const isDmg = isRisk(item.type);
        // Depth-based scale: foreground=1, mid=0.75, back=0.55
        const depthScale = item.depth === 2 ? 0.55 : item.depth === 1 ? 0.75 : 1;
        const depthBlur = item.depth === 2 ? 2.5 : item.depth === 1 ? 1 : 0;
        const depthOpacity = item.depth === 2 ? 0.6 : item.depth === 1 ? 0.8 : 1;
        // Base sizes by type
        const baseSize = isBtc ? BITCOIN_SIZE_BASE : item.type === "chest" ? CHEST_SIZE_BASE : isDmg ? DAMAGE_SIZE_BASE : ITEM_SIZE_BASE;
        const size = baseSize * depthScale;
        const now = Date.now();
        const btcSpin = isBtc ? (now * 0.06 + item.wobble * 60) % 360 : 0;
        const btcPulse = isBtc ? 0.85 + Math.sin(now * 0.004 + item.wobble) * 0.15 : 0;
        const wobbleRotate = Math.sin(now * 0.003 + item.wobble) * 8;

        return (
          <div key={item.id} className="absolute pointer-events-none" style={{
            left: item.x * vw - size / 2,
            top: (1 - item.y) * vh - size / 2,
            width: size, height: size,
            opacity: depthOpacity,
            zIndex: item.depth === 0 ? 4 : item.depth === 1 ? 2 : 1,
          }}>
            <img
              src={SPRITE_MAP[item.type]}
              alt={item.type}
              className="w-full h-full object-contain select-none"
              draggable={false}
              style={{
                transform: isBtc
                  ? `rotateY(${btcSpin}deg) scale(${0.95 + btcPulse * 0.08})`
                  : `rotate(${wobbleRotate}deg)`,
                filter: [
                  depthBlur > 0 ? `blur(${depthBlur}px)` : "",
                  isBtc
                    ? `drop-shadow(0 0 ${10 + btcPulse * 8}px hsla(45,100%,55%,${0.5 + btcPulse * 0.3}))`
                    : isDmg
                    ? "drop-shadow(0 0 6px hsla(0,80%,50%,0.4))"
                    : item.type === "chest"
                    ? "drop-shadow(0 0 10px hsla(280,70%,50%,0.4))"
                    : "drop-shadow(0 0 5px hsla(0,0%,100%,0.5))",
                ].filter(Boolean).join(" "),
              }}
            />
          </div>
        );
      })}

      {/* ── Particles (colored dots, no emoji) ── */}
      {particles.map(p => (
        <div key={p.id} className="absolute pointer-events-none rounded-full" style={{
          left: p.x * vw - p.size / 2, top: (1 - p.y) * vh - p.size / 2,
          width: p.size, height: p.size,
          background: p.color,
          opacity: p.life / p.maxLife,
          transform: `scale(${0.5 + (p.life / p.maxLife) * 0.5})`,
          boxShadow: `0 0 ${p.size}px ${p.size * 0.5}px ${p.color}`,
        }} />
      ))}

      {/* ── Benny ── */}
      {showBenny && (
        <div className="absolute pointer-events-none z-[5]" style={{
          left: bennyX * vw - (BENNY_W * bennyScale) / 2,
          top: vh * BENNY_Y_FRAC - (BENNY_H * bennyScale) / 2 + bennyTopOffset,
          width: BENNY_W * bennyScale, height: BENNY_H * bennyScale,
          opacity: bennyOpacity,
          filter: debuff ? "brightness(1.15) saturate(0.75)" : undefined,
          transition: "top 0.1s ease-out, width 0.3s ease-out, height 0.3s ease-out, opacity 0.3s ease-out",
        }}>
          <img src={bennyChute} alt="Benny" className="w-full h-full object-contain"
            style={{ transform: `rotate(${Math.sin(Date.now() * 0.002) * 5}deg)` }} />
          {debuff && (
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap"
              style={{ background: "hsla(0,80%,50%,0.85)", color: "hsl(0,0%,100%)" }}>
              {debuff === "slippery" ? "SLIPPERY" : debuff === "reversed" ? "REVERSED" : debuff === "slow" ? "SLOW" : debuff === "jitter" ? "JITTER" : "HAZE"}
            </div>
          )}
        </div>
      )}

      {/* ── Floating scores ── */}
      <AnimatePresence>
        {floatingScores.map(s => (
          <motion.div key={s.id} className="absolute pointer-events-none z-[10] font-bold text-lg"
            style={{ left: s.x * vw, top: (1 - s.y) * vh, color: s.color, textShadow: "0 2px 8px hsla(0,0%,0%,0.3)" }}
            initial={{ opacity: 0, y: 0, scale: 0.5 }} animate={{ opacity: 1, y: -40, scale: 1.2 }}
            exit={{ opacity: 0, y: -70, scale: 0.8 }} transition={{ duration: 0.8, ease: "easeOut" }}>
            {s.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* ── Arcade HUD ── */}
      <AnimatePresence>
        {isActive && (
          <motion.div className="absolute top-0 left-0 right-0 z-[15] pointer-events-none"
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>

            <div className="flex justify-between items-start px-3 sm:px-5 pt-3 sm:pt-4 gap-2 sm:gap-3">

              {/* ── Score — Top Left ── */}
              <motion.div
                className="flex flex-col items-start px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-2xl min-w-[100px] sm:min-w-[130px]"
                style={{
                  background: "hsla(0,0%,100%,0.88)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "0 8px 32px hsla(0,0%,0%,0.06), 0 2px 8px hsla(0,0%,0%,0.04), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                  border: "1px solid hsla(0,0%,100%,0.4)",
                }}>
                <span className="font-hub text-[8px] sm:text-[9px] uppercase tracking-[0.2em]"
                  style={{ color: "hsl(var(--foreground) / 0.35)" }}>Score</span>
                <motion.span
                  key={hudScore}
                  className="font-hub-display text-2xl sm:text-3xl tabular-nums leading-none mt-0.5"
                  style={{ color: "hsl(var(--foreground))" }}
                  initial={{ scale: 1.2, y: -2 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}>
                  {hudScore.toLocaleString()}
                </motion.span>
                <div className="w-full h-[2px] rounded-full mt-1.5 overflow-hidden"
                  style={{ background: "hsla(var(--foreground) / 0.06)" }}>
                  <motion.div className="h-full rounded-full"
                    style={{ background: "hsl(var(--primary))", width: `${Math.min((hudScore / 25000) * 100, 100)}%` }}
                    transition={{ duration: 0.3 }} />
                </div>
              </motion.div>

              {/* ── Bitcoin Multiplier — Top Center ── */}
              <motion.div
                className="flex flex-col items-center px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl min-w-[110px] sm:min-w-[150px] relative overflow-hidden"
                animate={{
                  scale: hudMultiplier > 1 ? [1, 1.06, 1] : 1,
                }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  background: hudMultiplier > 1
                    ? "linear-gradient(135deg, hsla(40,100%,55%,0.92), hsla(45,100%,48%,0.92))"
                    : "hsla(0,0%,100%,0.88)",
                  backdropFilter: "blur(20px)",
                  boxShadow: hudMultiplier > 1
                    ? "0 0 36px 8px hsla(45,100%,55%,0.25), 0 8px 32px hsla(45,90%,40%,0.15), inset 0 1px 0 hsla(45,100%,85%,0.6)"
                    : "0 8px 32px hsla(0,0%,0%,0.06), 0 2px 8px hsla(0,0%,0%,0.04), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                  border: hudMultiplier > 1
                    ? "1px solid hsla(40,80%,65%,0.5)"
                    : "1px solid hsla(0,0%,100%,0.4)",
                  transition: "background 0.4s ease, box-shadow 0.4s ease, border 0.4s ease",
                }}>
                {/* Shimmer sweep on active multiplier */}
                {hudMultiplier > 1 && (
                  <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none">
                    <div className="absolute inset-0" style={{
                      background: "linear-gradient(105deg, transparent 30%, hsla(45,100%,95%,0.45) 48%, hsla(45,100%,95%,0.45) 52%, transparent 70%)",
                      animation: "shimmer-sweep 2.5s ease-in-out infinite",
                    }} />
                  </div>
                )}
                <span className="font-hub text-[8px] sm:text-[9px] uppercase tracking-[0.2em] relative z-[1]"
                  style={{ color: hudMultiplier > 1 ? "hsla(30,80%,18%,0.7)" : "hsl(var(--foreground) / 0.35)" }}>
                  ₿ Multiplier
                </span>
                <motion.span
                  key={hudMultiplier}
                  className="font-hub-display text-3xl sm:text-4xl leading-none mt-0.5 relative z-[1]"
                  style={{ color: hudMultiplier > 1 ? "hsl(25,90%,15%)" : "hsl(var(--foreground))" }}
                  initial={{ scale: 1.4, rotate: -5 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 350, damping: 12 }}>
                  ×{hudMultiplier}
                </motion.span>
                {/* Bitcoin pip tracker */}
                <div className="flex items-center gap-[3px] mt-1.5 relative z-[1]">
                  {Array.from({ length: MAX_BITCOIN }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="rounded-full"
                      initial={false}
                      animate={{
                        scale: i < bitcoinCountRef.current ? [1, 1.4, 1] : 1,
                        background: i < bitcoinCountRef.current
                          ? hudMultiplier > 1 ? "hsl(25,85%,20%)" : "hsl(var(--foreground))"
                          : hudMultiplier > 1 ? "hsla(30,50%,40%,0.3)" : "hsla(var(--foreground) / 0.12)",
                      }}
                      transition={{ duration: 0.3, delay: i < bitcoinCountRef.current ? 0.05 : 0 }}
                      style={{ width: 6, height: 6 }}
                    />
                  ))}
                </div>
              </motion.div>

              {/* ── Altitude — Top Right ── */}
              <motion.div
                className="flex flex-col items-end px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-2xl min-w-[100px] sm:min-w-[130px]"
                style={{
                  background: "hsla(0,0%,100%,0.88)",
                  backdropFilter: "blur(20px)",
                  boxShadow: "0 8px 32px hsla(0,0%,0%,0.06), 0 2px 8px hsla(0,0%,0%,0.04), inset 0 1px 0 hsla(0,0%,100%,0.7)",
                  border: "1px solid hsla(0,0%,100%,0.4)",
                }}>
                <span className="font-hub text-[8px] sm:text-[9px] uppercase tracking-[0.2em]"
                  style={{ color: "hsl(var(--foreground) / 0.35)" }}>Altitude</span>
                <motion.span
                  className="font-hub-display text-2xl sm:text-3xl tabular-nums leading-none mt-0.5"
                  style={{ color: "hsl(var(--foreground))" }}>
                  {Math.round((1 - progress) * 100)}%
                </motion.span>
                {/* Phase label with color-coded dot */}
                <div className="flex items-center gap-1.5 mt-1.5">
                  <motion.div
                    className="rounded-full"
                    animate={{
                      background: phase === "early"
                        ? "hsl(200,70%,55%)"
                        : phase === "mid"
                        ? "hsl(45,85%,50%)"
                        : "hsl(5,75%,55%)",
                      boxShadow: phase === "final"
                        ? "0 0 8px 2px hsla(5,75%,55%,0.4)"
                        : "none",
                    }}
                    style={{ width: 6, height: 6 }}
                    transition={{ duration: 0.4 }}
                  />
                  <motion.span
                    key={phase}
                    className="font-hub text-[7px] sm:text-[8px] uppercase tracking-[0.25em] font-bold"
                    initial={{ opacity: 0, x: 4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      color: phase === "early"
                        ? "hsl(200,60%,50%)"
                        : phase === "mid"
                        ? "hsl(45,70%,42%)"
                        : "hsl(5,65%,48%)",
                    }}>
                    {phase === "early" ? "HIGH ALT" : phase === "mid" ? "MID SKY" : "APPROACH"}
                  </motion.span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mid-screen combo indicator ── */}
      <AnimatePresence>
        {isActive && comboStreakRef.current >= 3 && (
          <motion.div
            key={`combo-${comboStreakRef.current}`}
            className="absolute left-1/2 top-[36%] -translate-x-1/2 z-[16] pointer-events-none text-center"
            initial={{ opacity: 0, scale: 0.4, y: 15 }}
            animate={{ opacity: 1, scale: [0.4, 1.2, 1], y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: -25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <span className="font-hub-display"
              style={{
                color: "hsl(45,100%,65%)",
                textShadow: "0 0 24px hsla(45,100%,55%,0.5), 0 0 48px hsla(45,100%,50%,0.2), 0 4px 16px hsla(0,0%,0%,0.25)",
                fontSize: "clamp(1.8rem, 5vw, 3rem)",
              }}>
              {comboStreakRef.current}× COMBO
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Intro — subtle floating title ── */}
      <AnimatePresence>
        {isIntro && introPhase === "benny-drop" && (
          <motion.div className="absolute inset-0 z-[20] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 1.05 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="text-center">
              <h2 className="font-hub-display text-2xl sm:text-4xl tracking-tight"
                style={{ color: "hsl(0,0%,100%)", textShadow: "0 4px 24px hsla(0,0%,0%,0.35), 0 1px 3px hsla(0,0%,0%,0.2)" }}>
                SKY DROP BONUS
              </h2>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Parachute open animation on Benny ── */}
      {showBenny && isIntro && chuteOpen && (
        <motion.div
          className="absolute pointer-events-none z-[6]"
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          style={{
            left: bennyX * vw - (BENNY_W * bennyScale) / 2,
            top: vh * BENNY_Y_FRAC - (BENNY_H * bennyScale) / 2 + bennyTopOffset - 20,
            width: BENNY_W * bennyScale,
          }}
        />
      )}

      {/* ── Exit pizza rain ── */}
      {exitRain.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-[18]">
          {exitRain.map(d => (
            <img key={d.id} src={sprCoin} alt="" className="absolute object-contain" style={{
              left: `${d.x}%`, top: `${d.y}%`, width: d.size, height: d.size, opacity: d.opacity,
            }} />
          ))}
        </div>
      )}

      {/* ── "Molto Bene!" speech bubble — appears briefly after Benny merge ── */}
      <AnimatePresence>
        {isScore && scoreMergePhase === "bubble" && (
          <motion.div
            className="fixed z-[22] pointer-events-none"
            style={{ left: "50%", top: "42%", transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -15 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="px-5 py-3 rounded-2xl font-hub-display text-lg sm:text-xl whitespace-nowrap"
              style={{
                background: "hsla(40, 60%, 95%, 0.95)",
                color: "hsl(var(--foreground))",
                boxShadow: "0 4px 24px hsla(0, 0%, 0%, 0.15)",
                border: "1px solid hsla(40, 40%, 80%, 0.5)",
              }}
            >
              Molto Bene! 🍕
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Score Breakdown Panel ── */}
      <AnimatePresence>
        {((isScore && scoreMergePhase === "card") || isOutro) && breakdown && (
          <motion.div className="absolute inset-0 z-[20] flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: isOutro ? outroCardOpacity : 1 }}
            exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <motion.div
              initial={{ scale: 0.7, opacity: 0, y: 30 }}
              animate={{ scale: isOutro ? 0.92 : 1, opacity: isOutro ? outroCardOpacity : 1, y: isOutro ? -20 * outroGlobeReturn : 0 }}
              exit={{ scale: 0.85, opacity: 0, y: -30 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="w-[340px] sm:w-[400px] px-6 sm:px-8 py-8 rounded-3xl"
              style={{ background: "hsla(0,0%,100%,0.94)", backdropFilter: "blur(20px)", boxShadow: "0 20px 60px hsla(0,0%,0%,0.2)" }}
            >
              <div className="text-center mb-5">
                <img src={bennyChute} alt="Benny" className="h-10 mx-auto mb-1 object-contain" />
                <h3 className="font-hub-display text-xl sm:text-2xl" style={{ color: "hsl(var(--foreground))" }}>SKY DROP COMPLETE</h3>
              </div>

              <div className="space-y-1.5 font-display text-sm">
                <BreakdownLine step={1} current={breakdownStep} label="Survival" detail={`${breakdown.survivalTime.toFixed(0)}s × ${SURVIVAL_PER_SEC}/s`} value={breakdown.survivalPoints} />
                <BreakdownLine step={2} current={breakdownStep} label="Rewards" detail={`${breakdown.rewardCount} items`} value={breakdown.rewardPoints} />
                <BreakdownLine step={3} current={breakdownStep} label="Chests" detail={`${breakdown.chestCount} found`} value={breakdown.chestPoints} />
                <BreakdownLine step={4} current={breakdownStep} label="Landing" detail="safe landing" value={breakdown.landingBonus} />
                {breakdown.damageCount > 0 && (
                  <BreakdownLine step={5} current={breakdownStep} label="Damage" detail={`${breakdown.damageCount} hits`} value={-breakdown.damagePoints} negative />
                )}

                {breakdownStep >= 5 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="flex justify-between items-center pt-1 mt-1"
                    style={{ borderTop: "1px solid hsla(0,0%,0%,0.08)" }}>
                    <span style={{ color: "hsl(var(--foreground) / 0.5)" }}>Subtotal</span>
                    <span className="font-bold" style={{ color: "hsl(var(--foreground))" }}>{breakdown.subtotal.toLocaleString()}</span>
                  </motion.div>
                )}

                {breakdownStep >= 6 && breakdown.bitcoinCount > 0 && (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex justify-between items-center py-1 px-2 -mx-2 rounded-lg"
                    style={{ background: "hsla(45,100%,50%,0.12)" }}>
                    <span style={{ color: "hsl(45,80%,40%)" }}>Bitcoin ×{breakdown.bitcoinMultiplier}</span>
                    <span className="font-bold" style={{ color: "hsl(45,80%,40%)" }}>{breakdown.afterMultiplier.toLocaleString()}</span>
                  </motion.div>
                )}

                {breakdownStep >= 7 && breakdown.comboBonus > 0 && (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex justify-between items-center py-1 px-2 -mx-2 rounded-lg"
                    style={{ background: "hsla(280,60%,50%,0.08)" }}>
                    <span style={{ color: "hsl(280,60%,45%)" }}>Combo ×{breakdown.comboStreak}</span>
                    <span className="font-bold" style={{ color: "hsl(280,60%,45%)" }}>+{breakdown.comboBonus.toLocaleString()}</span>
                  </motion.div>
                )}
              </div>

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
                    pizzas delivered
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Phase indicator ── */}
      {isActive && (
        <motion.div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[15] px-4 py-1.5 rounded-full font-display text-xs tracking-widest uppercase"
          style={{ background: "hsla(0,0%,100%,0.75)", backdropFilter: "blur(8px)", color: "hsl(var(--foreground) / 0.5)" }}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          {phase === "early" ? "High Altitude" : phase === "mid" ? "Mid Sky" : "Final Approach"}
        </motion.div>
      )}
    </div>
  );
};

// ── Breakdown line component ──
function BreakdownLine({ step, current, label, detail, value, negative }: {
  step: number; current: number; label: string;
  detail: string; value: number; negative?: boolean;
}) {
  if (current < step) return null;
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }} className="flex justify-between items-center">
      <div className="flex items-center gap-2">
        <span style={{ color: "hsl(var(--foreground) / 0.7)" }}>{label}</span>
        <span className="text-[11px]" style={{ color: "hsl(var(--foreground) / 0.35)" }}>{detail}</span>
      </div>
      <span className="font-bold tabular-nums" style={{ color: negative ? "hsl(0,70%,50%)" : "hsl(var(--foreground))" }}>
        {negative ? "" : "+"}{value.toLocaleString()}
      </span>
    </motion.div>
  );
}

export default SkyDrop;

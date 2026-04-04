import pizzabox from "@/assets/pizzabox.png";
import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { usePizzaCounter } from "@/contexts/PizzaCounterContext";
import { addCityPizzas } from "@/lib/cityPizzas";
import { useDeviceTier, usePrefersReducedMotion } from "@/hooks/use-performance";
import SpeechBubble, { getRandomCopy } from "./SpeechBubble";
import { useIsMobile } from "@/hooks/use-mobile";
import { progression, PHRASES_TIER1, PHRASES_TIER2, PHRASES_TIER3 } from "@/lib/progression";

// ── Cadence ranges (ms) per engagement level ──
const CADENCE: Record<string, [number, number]> = {
  idle: [1600, 2100],
  light: [1200, 1600],
  active: [700, 1000],
  nearBonus: [500, 800],
};

// ── Reward values ──
const BOX_REWARD = 8;
const SPEECH_REWARD_MIN = 10;
const SPEECH_REWARD_MAX = 12;
const LUCKY_REWARD = 20;

// ── Reaction phrases (base) ──
const PHRASES_LIGHT = ["nice!", "yum!", "keep going!", "hot!", "🍕!", "tasty!", "more!", "go go go!"];
const PHRASES_MEDIUM = ["SLICE MODE!", "ON FIRE!", "PIZZA STORM!", "FULL SEND!", "DELICIOUS!!", "FEEDING THE WORLD!"];
const PHRASES_HEAVY = ["🔥 ABSOLUTE HEAT!", "🌍 WORLDWIDE DELIVERY!", "💥 PIZZA NUKE!", "🏆 LEGENDARY!", "⚡ UNSTOPPABLE!"];

interface SpawnedBox {
  id: number;
  left: number; // percentage
  type: "normal" | "speech" | "lucky";
  speechText?: string;
  size: number; // px
  duration: number; // fall duration seconds
  mirrored: boolean;
  startAngle: number;
  spawnTime: number;
  swayDuration: number; // sway animation duration seconds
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

interface FloatingReaction {
  id: number;
  x: number;
  y: number;
  text: string;
  size: "sm" | "md" | "lg";
}

const CONFETTI_COLORS = [
  "hsl(5, 85%, 50%)",
  "hsl(45, 95%, 55%)",
  "hsl(25, 90%, 55%)",
  "hsl(200, 80%, 55%)",
  "hsl(340, 75%, 55%)",
];

const MAX_ACTIVE_BURSTS = 2;
let particleIdCounter = 0;
let boxIdCounter = 0;
let reactionIdCounter = 0;

function createBurst(x: number, y: number, tier: string, isHeavy = false): Burst {
  const particles: BurstParticle[] = [];
  const sliceCount = isHeavy ? 8 : tier === "low" ? 3 : tier === "mid" ? 5 : 6;
  const confettiCount = isHeavy ? 16 : tier === "low" ? 4 : tier === "mid" ? 8 : 12;

  for (let i = 0; i < sliceCount; i++) {
    const angle = (i / sliceCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
    const force = isHeavy ? 1.5 : 1;
    particles.push({
      id: ++particleIdCounter, x: 0, y: 0, type: "slice", emoji: "🍕",
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (60 + Math.random() * 100) * force,
      dy: Math.sin(angle) * (60 + Math.random() * 80) * force - 40,
    });
  }
  for (let i = 0; i < confettiCount; i++) {
    const angle = (i / confettiCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
    const force = isHeavy ? 1.4 : 1;
    particles.push({
      id: ++particleIdCounter, x: 0, y: 0, type: "confetti",
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * 360,
      dx: Math.cos(angle) * (80 + Math.random() * 140) * force,
      dy: Math.sin(angle) * (80 + Math.random() * 100) * force - 50,
    });
  }
  return { id: ++particleIdCounter, x, y, particles };
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

// Safe spawn zones: avoid center 30-70% where globe/CTAs are
function getSpawnLeft(isMobile: boolean): number {
  if (isMobile) {
    // On mobile, use full width but avoid exact center
    return Math.random() < 0.5 ? randRange(2, 25) : randRange(75, 95);
  }
  // Desktop: use side lanes
  return Math.random() < 0.5 ? randRange(1, 12) : randRange(88, 97);
}

const FallingPizzaBoxes = () => {
  const [boxes, setBoxes] = useState<SpawnedBox[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const burstCount = useRef(0);
  const {
    increment, selectedCitySlug, state, milestoneProgress, bonusReady,
    engagementLevel, comboCount, isRecoveryBias, isHotHand, sessionAge,
  } = usePizzaCounter();
  const blastActive = state.phase === "blast-announce" || state.phase === "blast-active";
  const tier = useDeviceTier();
  const reduced = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const spawnTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const hitCountRef = useRef(0);
  const maxBoxes = isMobile ? 3 : 5;
  const tierConfig = useMemo(() => progression.getConfig(), []);
  const progTier = useMemo(() => progression.getTier(), []);

  // Build enriched phrase pools based on tier
  const phrasesLight = useMemo(() => {
    const pool = [...PHRASES_LIGHT];
    if (progTier >= 1) pool.push(...PHRASES_TIER1);
    return pool;
  }, [progTier]);
  const phrasesMedium = useMemo(() => {
    const pool = [...PHRASES_MEDIUM];
    if (progTier >= 2) pool.push(...PHRASES_TIER2);
    return pool;
  }, [progTier]);
  const phrasesHeavy = useMemo(() => {
    const pool = [...PHRASES_HEAVY];
    if (progTier >= 3) pool.push(...PHRASES_TIER3);
    return pool;
  }, [progTier]);

  // ── Dynamic box spawning ──
  useEffect(() => {
    if (reduced || blastActive) {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
      return;
    }

    const scheduleNext = () => {
      const [min, max] = CADENCE[engagementLevel] || CADENCE.idle;

      // Session generosity: first 30s, spawn faster
      let adjustedMin = min;
      let adjustedMax = max;
      if (sessionAge < 30000 && sessionAge > 0) {
        adjustedMin = min * 0.75;
        adjustedMax = max * 0.8;
      }

      // Hot hand bias: slightly faster
      if (isHotHand) {
        adjustedMin *= 0.85;
        adjustedMax *= 0.9;
      }

      // Recovery bias: more accessible
      if (isRecoveryBias) {
        adjustedMin *= 0.8;
        adjustedMax *= 0.85;
      }

      // Near-bonus burst pattern: short burst then pause
      if (engagementLevel === "nearBonus") {
        // Random burst of 2-3 fast spawns, then a brief pause
        adjustedMax = Math.min(adjustedMax, 900);
      }

      const delay = randRange(adjustedMin, adjustedMax);

      spawnTimerRef.current = setTimeout(() => {
        setBoxes(prev => {
          if (prev.length >= maxBoxes) return prev;

          // Determine box type
          let type: "normal" | "speech" | "lucky" = "normal";

          // Lucky box: only during active combo, small chance (boosted by tier)
          const luckyChance = (isHotHand ? 0.08 : 0.04) * tierConfig.luckyBoxChanceBoost;
          if (comboCount >= 5 && Math.random() < luckyChance) {
            type = "lucky";
          }
          // Speech bubble: ~20% base, scaling up near milestone, capped at 3 visible
          else {
            const currentSpeechCount = prev.filter(b => b.type === "speech").length;
            const baseSpeech = isRecoveryBias ? 0.35 : milestoneProgress > 0.9 ? 0.33 : milestoneProgress > 0.5 ? 0.25 : 0.2;
            if (currentSpeechCount < 3 && Math.random() < baseSpeech * tierConfig.speechBubbleChanceBoost) {
              type = "speech";
            }
          }

          const newBox: SpawnedBox = {
            id: ++boxIdCounter,
            left: getSpawnLeft(!!isMobile),
            type,
            speechText: type === "speech" ? getRandomCopy() : undefined,
            size: isMobile ? randRange(36, 48) : randRange(55, 120),
            duration: randRange(16, 24),
            mirrored: Math.random() > 0.5,
            startAngle: randRange(-18, 18),
            spawnTime: Date.now(),
            swayDuration: randRange(2, 4.5),
          };

          return [...prev, newBox];
        });

        scheduleNext();
      }, delay);
    };

    scheduleNext();

    return () => {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    };
  }, [engagementLevel, reduced, blastActive, isMobile, maxBoxes, isHotHand, isRecoveryBias, sessionAge, comboCount, milestoneProgress]);

  // ── Auto-cleanup expired boxes ──
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      setBoxes(prev => prev.filter(b => now - b.spawnTime < b.duration * 1000));
    }, 2000);
    return () => clearInterval(cleanup);
  }, []);

  // ── Click handler with reward tiers ──
  const handleClick = useCallback((e: React.MouseEvent, box: SpawnedBox) => {
    if (burstCount.current >= MAX_ACTIVE_BURSTS) return;
    if (blastActive) return;

    // Compute reward
    let reward = BOX_REWARD;
    if (box.type === "lucky") {
      reward = LUCKY_REWARD;
    } else if (box.type === "speech") {
      // 50% chance of combo protection vs extra reward
      if (Math.random() < 0.5) {
        reward = Math.round(randRange(SPEECH_REWARD_MIN, SPEECH_REWARD_MAX));
      } else {
        reward = BOX_REWARD; // normal reward but extends combo timeout by 0.5s
        // Combo protection is handled by the increment resetting the timer
        // We just give the normal reward here — the 0.5s protection is implicit
        // since clicking extends the 3s window
        reward = Math.round(randRange(SPEECH_REWARD_MIN, SPEECH_REWARD_MAX));
      }
    }

    // Hot hand reward boost
    if (isHotHand && reward === BOX_REWARD) {
      reward = Math.random() < 0.15 ? 10 : BOX_REWARD;
    }

    increment(reward);
    if (selectedCitySlug) addCityPizzas(selectedCitySlug, reward);
    hitCountRef.current += 1;

    // Track in progression system
    progression.trackBoxClick(box.type);
    progression.trackPizzas(reward);
    progression.trackCombo(comboCount);

    // Audio — heavier hits get louder (payload interval from tier)
    const [payMin, payMax] = tierConfig.payloadInterval;
    const payloadMod = payMin + Math.floor(Math.random() * (payMax - payMin));
    const isPayload = hitCountRef.current > 0 && hitCountRef.current % payloadMod === 0;
    const audio = new Audio("/sounds/pizza-explosion.mp3");
    audio.volume = isPayload ? 0.45 : box.type === "lucky" ? 0.4 : 0.25;
    if (isPayload) audio.playbackRate = progTier >= 3 ? 0.75 : 0.85;
    audio.play().catch(() => {});

    // Reaction phrases (using tier-enriched pools)
    const hits = hitCountRef.current;
    if (isPayload) {
      showReaction(e, phrasesHeavy[Math.floor(Math.random() * phrasesHeavy.length)], "lg");
    } else if (hits % (3 + Math.floor(Math.random() * 3)) === 0) {
      if (hits % (8 + Math.floor(Math.random() * 5)) === 0) {
        showReaction(e, phrasesMedium[Math.floor(Math.random() * phrasesMedium.length)], "md");
      } else {
        showReaction(e, phrasesLight[Math.floor(Math.random() * phrasesLight.length)], "sm");
      }
    }

    // Burst effect
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (!reduced) {
      const burst = createBurst(cx, cy, tier, isPayload);
      burstCount.current++;
      setBursts(prev => [...prev, burst]);
      setTimeout(() => {
        setBursts(prev => prev.filter(b => b.id !== burst.id));
        burstCount.current--;
      }, 2000);
    }

    // Remove clicked box immediately
    setBoxes(prev => prev.filter(b => b.id !== box.id));
  }, [blastActive, increment, selectedCitySlug, tier, reduced, isHotHand, tierConfig, progTier, phrasesLight, phrasesMedium, phrasesHeavy, comboCount]);

  const showReaction = useCallback((e: React.MouseEvent, text: string, size: "sm" | "md" | "lg") => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const reaction: FloatingReaction = {
      id: ++reactionIdCounter,
      x: rect.left + rect.width / 2,
      y: rect.top - 10,
      text,
      size,
    };
    setReactions(prev => [...prev, reaction]);
    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== reaction.id));
    }, 1400);
  }, []);

  return (
    <>
      {/* Dynamic falling boxes */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[45]" aria-hidden="true" style={{ contain: "layout style" }}>
        {boxes.map(box => (
          <div
            key={box.id}
            className="absolute will-change-transform"
            style={{
              left: `${box.left}%`,
              animation: `pizzabox-fall ${box.duration}s linear 1 forwards`,
              pointerEvents: "auto",
              cursor: "pointer",
              padding: "24px",
              margin: "-24px",
            }}
            onClick={(e) => handleClick(e, box)}
          >
            {/* Speech bubble */}
            {box.type === "speech" && box.speechText && state.phase === "active" && (
              <SpeechBubble text={box.speechText} />
            )}
            <div className="relative">
              {/* Lucky box gold glow */}
              {box.type === "lucky" && (
                <div
                  className="absolute inset-[-6px] rounded-lg pointer-events-none"
                  style={{
                    boxShadow: "0 0 14px hsla(42, 90%, 58%, 0.6), 0 0 6px hsla(42, 90%, 58%, 0.35)",
                    border: "1.5px solid hsla(42, 90%, 58%, 0.5)",
                    animation: "bonus-box-glow 1.5s ease-in-out infinite",
                  }}
                />
              )}
              {/* Bonus-ready gold edge on some boxes */}
              {bonusReady && box.type === "normal" && box.id % 4 === 0 && (
                <div
                  className="absolute inset-[-4px] rounded-lg pointer-events-none"
                  style={{
                    boxShadow: "0 0 10px hsla(42, 90%, 58%, 0.35), 0 0 3px hsla(42, 90%, 58%, 0.2)",
                    border: "1px solid hsla(42, 90%, 58%, 0.3)",
                    animation: "bonus-box-glow 2.5s ease-in-out infinite",
                  }}
                />
              )}
              <img
                src={pizzabox}
                alt=""
                className="animate-pizzabox-sway transition-transform duration-200 hover:scale-110"
                style={{
                  width: `${box.size}px`,
                  transform: `${box.mirrored ? "scaleX(-1)" : ""} rotate(${box.startAngle}deg)`,
                  animationDuration: `${randRange(2, 4.5)}s`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Burst effects layer */}
      {bursts.length > 0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[60]" aria-hidden="true">
          {bursts.map(burst => (
            <div key={burst.id} style={{ position: "absolute", left: burst.x, top: burst.y }}>
              {burst.particles.map(p => (
                <span
                  key={p.id}
                  className="absolute will-change-transform"
                  style={{
                    animation: p.type === "slice"
                      ? "pizza-burst-slice 1.4s cubic-bezier(0.22, 0.61, 0.36, 1) forwards"
                      : "pizza-burst-confetti 1.2s cubic-bezier(0.22, 0.61, 0.36, 1) forwards",
                    ["--dx" as string]: `${p.dx}px`,
                    ["--dy" as string]: `${p.dy}px`,
                    ["--rot" as string]: `${p.rotation}deg`,
                    fontSize: p.type === "slice" ? "28px" : "0",
                    left: "-10px",
                    top: "-10px",
                  }}
                >
                  {p.type === "slice" ? p.emoji : (
                    <span style={{
                      display: "block", width: "6px", height: "6px",
                      borderRadius: "1px", backgroundColor: p.color,
                      transform: `rotate(${p.rotation}deg)`,
                    }} />
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Floating reaction phrases */}
      {reactions.length > 0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[65]" aria-hidden="true">
          {reactions.map(r => (
            <div
              key={r.id}
              className="absolute font-display font-bold whitespace-nowrap"
              style={{
                left: r.x,
                top: r.y,
                transform: "translate(-50%, 0)",
                fontSize: r.size === "lg" ? "20px" : r.size === "md" ? "15px" : "12px",
                color: r.size === "lg" ? "hsl(var(--primary))" : r.size === "md" ? "hsl(var(--pizza-yellow))" : "hsl(var(--foreground))",
                textShadow: r.size === "lg"
                  ? "0 2px 8px hsla(5, 85%, 50%, 0.5)"
                  : "0 1px 4px hsla(0, 0%, 0%, 0.2)",
                animation: "reaction-float 1.3s ease-out forwards",
              }}
            >
              {r.text}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default FallingPizzaBoxes;

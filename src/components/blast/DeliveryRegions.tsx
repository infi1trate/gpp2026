import { useState, useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Region {
  id: number;
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  fillColor: string;
  borderColor: string;
  deliveryCount: number;
  label?: string;
  // Organic shape: slightly irregular ellipse
  scaleX: number;
  scaleY: number;
  rotation: number;
}

export interface DeliveryRegionsRef {
  checkHit: (x: number, y: number) => number;
  notifyHit: (x: number, y: number) => void;
}

const REGION_RADIUS = 80;
let regionIdCounter = 0;

// Warm flat palette — soft tones for "receiving" regions
const REGION_PALETTES = [
  { fill: "hsla(5, 65%, 55%, 0.14)", border: "hsla(5, 70%, 58%, 0.30)" },
  { fill: "hsla(25, 75%, 55%, 0.14)", border: "hsla(25, 80%, 58%, 0.30)" },
  { fill: "hsla(45, 80%, 55%, 0.12)", border: "hsla(45, 85%, 60%, 0.28)" },
  { fill: "hsla(15, 70%, 50%, 0.14)", border: "hsla(15, 75%, 55%, 0.30)" },
];

const REGION_LABELS = [
  "Feeding São Paulo", "Tokyo is eating", "Rome is live", "NYC hungry",
  "Paris wants more", "Lagos is ready", "Mumbai loves it", "London vibes",
  "Seoul cooking", "Cairo delivery", "Berlin served", "Sydney stoked",
];

const DeliveryRegions = forwardRef<DeliveryRegionsRef, { active: boolean }>(({ active }, ref) => {
  const [regions, setRegions] = useState<Region[]>([]);
  const regionsRef = useRef<Region[]>([]);
  const [absorptions, setAbsorptions] = useState<{ id: number; regionId: number }[]>([]);
  const absorptionId = useRef(0);

  useEffect(() => { regionsRef.current = regions; }, [regions]);

  const spawnRegion = useCallback(() => {
    const palette = REGION_PALETTES[Math.floor(Math.random() * REGION_PALETTES.length)];
    const showLabel = Math.random() < 0.25;
    const region: Region = {
      id: ++regionIdCounter,
      x: (Math.random() - 0.5) * 140,
      y: (Math.random() - 0.5) * 110,
      driftX: (Math.random() - 0.5) * 16,
      driftY: (Math.random() - 0.5) * 14,
      fillColor: palette.fill,
      borderColor: palette.border,
      deliveryCount: 0,
      label: showLabel ? REGION_LABELS[Math.floor(Math.random() * REGION_LABELS.length)] : undefined,
      // Organic irregularity
      scaleX: 0.85 + Math.random() * 0.3,
      scaleY: 0.85 + Math.random() * 0.3,
      rotation: Math.random() * 30 - 15,
    };
    setRegions(prev => [...prev, region].slice(-2));

    const lifetime = 3000 + Math.random() * 2000;
    setTimeout(() => {
      setRegions(prev => prev.filter(r => r.id !== region.id));
    }, lifetime);
  }, []);

  useEffect(() => {
    if (!active) { setRegions([]); return; }

    const t1 = setTimeout(spawnRegion, 800);
    const interval = setInterval(() => {
      if (regionsRef.current.length < 2) spawnRegion();
    }, 2400);

    return () => { clearTimeout(t1); clearInterval(interval); setRegions([]); };
  }, [active, spawnRegion]);

  useImperativeHandle(ref, () => ({
    checkHit: (hitX: number, hitY: number) => {
      const cx = document.documentElement.clientWidth / 2;
      const cy = window.innerHeight / 2;
      for (const region of regionsRef.current) {
        const dist = Math.sqrt((hitX - (cx + region.x)) ** 2 + (hitY - (cy + region.y)) ** 2);
        if (dist < REGION_RADIUS) return dist < REGION_RADIUS * 0.5 ? 3 : 2;
      }
      return 0;
    },
    notifyHit: (hitX: number, hitY: number) => {
      const cx = document.documentElement.clientWidth / 2;
      const cy = window.innerHeight / 2;
      setRegions(prev => prev.map(region => {
        const dist = Math.sqrt((hitX - (cx + region.x)) ** 2 + (hitY - (cy + region.y)) ** 2);
        if (dist < REGION_RADIUS) {
          const aid = ++absorptionId.current;
          setAbsorptions(prev => [...prev.slice(-4), { id: aid, regionId: region.id }]);
          setTimeout(() => setAbsorptions(prev => prev.filter(a => a.id !== aid)), 400);
          return { ...region, deliveryCount: region.deliveryCount + 1 };
        }
        return region;
      }));
    },
  }), []);

  const cx = typeof window !== "undefined" ? document.documentElement.clientWidth / 2 : 500;
  const cy = typeof window !== "undefined" ? window.innerHeight / 2 : 400;

  return (
    <div className="fixed inset-0 pointer-events-none z-[156]" aria-hidden="true">
      <AnimatePresence>
        {regions.map(region => {
          const isAbsorbing = absorptions.some(a => a.regionId === region.id);
          // Gentle breathing — slows slightly as it fills
          const breathDuration = Math.max(1.2, 2.0 - region.deliveryCount * 0.06);
          // Fill saturation increases with deliveries
          const fillIntensity = Math.min(1.8, 1 + region.deliveryCount * 0.08);

          return (
            <motion.div
              key={region.id}
              className="absolute"
              style={{
                left: cx + region.x,
                top: cy + region.y,
                width: REGION_RADIUS * 2,
                height: REGION_RADIUS * 2,
                transform: `translate(-50%, -50%) rotate(${region.rotation}deg) scaleX(${region.scaleX}) scaleY(${region.scaleY})`,
              }}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{
                scale: [1, 1.02, 1],
                opacity: 1,
                x: [0, region.driftX, region.driftX * 0.6],
                y: [0, region.driftY, region.driftY * 0.4],
              }}
              exit={{ scale: 0.3, opacity: 0, transition: { duration: 0.4, ease: "easeInOut" } }}
              transition={{
                scale: { repeat: Infinity, duration: breathDuration, ease: "easeInOut" },
                opacity: { duration: 0.5 },
                x: { duration: 4, ease: "easeInOut" },
                y: { duration: 4, ease: "easeInOut" },
              }}
            >
              {/* Soft fill — organic shape via border-radius */}
              <motion.div
                className="absolute inset-0"
                style={{
                  borderRadius: "45% 55% 50% 50% / 50% 45% 55% 50%",
                  background: region.fillColor,
                  opacity: isAbsorbing ? fillIntensity * 1.3 : fillIntensity,
                }}
                animate={isAbsorbing ? { scale: [1, 1.06, 1] } : {}}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
              {/* Soft border ring */}
              <div
                className="absolute inset-0"
                style={{
                  borderRadius: "45% 55% 50% 50% / 50% 45% 55% 50%",
                  border: `1.5px solid ${region.borderColor}`,
                  opacity: Math.min(0.8, 0.4 + region.deliveryCount * 0.05),
                }}
              />
              {/* Inner dotted accent */}
              <div
                className="absolute"
                style={{
                  top: '22%', left: '22%', right: '22%', bottom: '22%',
                  borderRadius: "50% 45% 55% 48%",
                  border: `1px dashed ${region.borderColor}`,
                  opacity: 0.2 + Math.min(0.2, region.deliveryCount * 0.03),
                }}
              />
              {/* Absorption ripple — gentle outward wave */}
              <AnimatePresence>
                {isAbsorbing && (
                  <motion.div
                    className="absolute inset-[-10%]"
                    style={{
                      borderRadius: "50%",
                      border: `1px solid ${region.borderColor}`,
                    }}
                    initial={{ opacity: 0.5, scale: 0.9 }}
                    animate={{ opacity: 0, scale: 1.3 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                )}
              </AnimatePresence>
              {/* Tiny pizza icons on delivery — brief pop */}
              <AnimatePresence>
                {isAbsorbing && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 1, scale: 0.5 }}
                    animate={{ opacity: 0, scale: 1.1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <span className="text-lg">🍕</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </AnimatePresence>
      {/* Region labels — subtle, rare */}
      <AnimatePresence>
        {regions.filter(r => r.label && r.deliveryCount >= 2).map(region => (
          <motion.div
            key={`label-${region.id}`}
            className="absolute pointer-events-none"
            style={{
              left: cx + region.x,
              top: cy + region.y + REGION_RADIUS + 12,
              transform: "translate(-50%, 0)",
            }}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 0.7, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.4 }}
          >
            <span
              className="font-display text-xs font-medium whitespace-nowrap"
              style={{
                color: "hsla(0, 0%, 100%, 0.6)",
                textShadow: "0 1px 4px hsla(0, 0%, 0%, 0.5)",
              }}
            >
              {region.label}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
});

DeliveryRegions.displayName = "DeliveryRegions";
export default DeliveryRegions;

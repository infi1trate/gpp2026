import { useState, useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Zone {
  id: number;
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  color: string;
  strokeColor: string;
  hitCount: number;
}

export interface TargetZonesRef {
  checkHit: (x: number, y: number) => number;
  notifyHit: (x: number, y: number) => void;
}

const ZONE_RADIUS = 75;
let zoneIdCounter = 0;

// Warm flat palette variations
const ZONE_PALETTES = [
  { fill: "hsla(5, 75%, 55%, 0.18)", stroke: "hsla(5, 80%, 58%, 0.45)" },
  { fill: "hsla(25, 85%, 55%, 0.18)", stroke: "hsla(25, 90%, 58%, 0.45)" },
  { fill: "hsla(45, 90%, 55%, 0.16)", stroke: "hsla(45, 95%, 60%, 0.4)" },
  { fill: "hsla(15, 80%, 50%, 0.18)", stroke: "hsla(15, 85%, 55%, 0.45)" },
];

const TargetZones = forwardRef<TargetZonesRef, { active: boolean }>(({ active }, ref) => {
  const [zones, setZones] = useState<Zone[]>([]);
  const zonesRef = useRef<Zone[]>([]);
  const [hitFlashes, setHitFlashes] = useState<{ id: number; zoneId: number }[]>([]);
  const hitFlashId = useRef(0);

  useEffect(() => { zonesRef.current = zones; }, [zones]);

  const spawnZone = useCallback(() => {
    // Bias toward center hemisphere — clamp within 60% of globe radius
    const palette = ZONE_PALETTES[Math.floor(Math.random() * ZONE_PALETTES.length)];
    const zone: Zone = {
      id: ++zoneIdCounter,
      x: (Math.random() - 0.5) * 140,   // tighter spread
      y: (Math.random() - 0.5) * 110,
      driftX: (Math.random() - 0.5) * 20,
      driftY: (Math.random() - 0.5) * 18,
      color: palette.fill,
      strokeColor: palette.stroke,
      hitCount: 0,
    };
    setZones(prev => [...prev, zone].slice(-2));

    const lifetime = 2500 + Math.random() * 1500;
    setTimeout(() => {
      setZones(prev => prev.filter(z => z.id !== zone.id));
    }, lifetime);
  }, []);

  useEffect(() => {
    if (!active) { setZones([]); return; }

    const t1 = setTimeout(spawnZone, 800);
    const interval = setInterval(() => {
      if (zonesRef.current.length < 2) spawnZone();
    }, 2200);

    return () => { clearTimeout(t1); clearInterval(interval); setZones([]); };
  }, [active, spawnZone]);

  useImperativeHandle(ref, () => ({
    checkHit: (hitX: number, hitY: number) => {
      const cx = document.documentElement.clientWidth / 2;
      const cy = window.innerHeight / 2;
      for (const zone of zonesRef.current) {
        const dist = Math.sqrt((hitX - (cx + zone.x)) ** 2 + (hitY - (cy + zone.y)) ** 2);
        if (dist < ZONE_RADIUS) return dist < ZONE_RADIUS * 0.5 ? 3 : 2;
      }
      return 0;
    },
    notifyHit: (hitX: number, hitY: number) => {
      const cx = document.documentElement.clientWidth / 2;
      const cy = window.innerHeight / 2;
      setZones(prev => prev.map(zone => {
        const dist = Math.sqrt((hitX - (cx + zone.x)) ** 2 + (hitY - (cy + zone.y)) ** 2);
        if (dist < ZONE_RADIUS) {
          // Trigger hit flash
          const fid = ++hitFlashId.current;
          setHitFlashes(prev => [...prev.slice(-4), { id: fid, zoneId: zone.id }]);
          setTimeout(() => setHitFlashes(prev => prev.filter(f => f.id !== fid)), 300);
          return { ...zone, hitCount: zone.hitCount + 1 };
        }
        return zone;
      }));
    },
  }), []);

  const cx = typeof window !== "undefined" ? document.documentElement.clientWidth / 2 : 500;
  const cy = typeof window !== "undefined" ? window.innerHeight / 2 : 400;

  return (
    <div className="fixed inset-0 pointer-events-none z-[156]" aria-hidden="true">
      <AnimatePresence>
        {zones.map(zone => {
          const isFlashing = hitFlashes.some(f => f.zoneId === zone.id);
          // Pulse speeds up with hits
          const pulseDuration = Math.max(0.8, 1.6 - zone.hitCount * 0.1);

          return (
            <motion.div
              key={zone.id}
              className="absolute"
              style={{
                left: cx + zone.x,
                top: cy + zone.y,
                width: ZONE_RADIUS * 2,
                height: ZONE_RADIUS * 2,
                transform: "translate(-50%, -50%)",
              }}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{
                scale: [1, 1.03, 1],
                opacity: 1,
                x: [0, zone.driftX, zone.driftX * 0.6],
                y: [0, zone.driftY, zone.driftY * 0.4],
              }}
              exit={{ scale: 0.3, opacity: 0, transition: { duration: 0.25 } }}
              transition={{
                scale: { repeat: Infinity, duration: pulseDuration, ease: "easeInOut" },
                opacity: { duration: 0.3 },
                x: { duration: 3, ease: "easeInOut" },
                y: { duration: 3, ease: "easeInOut" },
              }}
            >
              {/* Flat fill circle */}
              <motion.div
                className="absolute inset-0 rounded-full"
                style={{
                  background: zone.color,
                  // Intensify fill on hit
                  opacity: isFlashing ? 1.6 : 1,
                }}
                animate={isFlashing ? { scale: [1, 0.92, 1.04, 1] } : {}}
                transition={{ duration: 0.2 }}
              />
              {/* Thin stroke ring */}
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  border: `2px solid ${zone.strokeColor}`,
                  // Brighter stroke on repeated hits
                  opacity: Math.min(1, 0.6 + zone.hitCount * 0.08),
                }}
              />
              {/* Inner accent ring */}
              <div
                className="absolute rounded-full"
                style={{
                  top: '20%', left: '20%', right: '20%', bottom: '20%',
                  border: `1.5px solid ${zone.strokeColor}`,
                  opacity: 0.3 + Math.min(0.3, zone.hitCount * 0.05),
                }}
              />
              {/* Hit flash — radial burst lines */}
              <AnimatePresence>
                {isFlashing && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 1, scale: 0.8 }}
                    animate={{ opacity: 0, scale: 1.4 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {[0, 45, 90, 135].map(deg => (
                      <div
                        key={deg}
                        className="absolute"
                        style={{
                          width: 2,
                          height: ZONE_RADIUS * 0.6,
                          background: zone.strokeColor,
                          transform: `rotate(${deg}deg)`,
                          opacity: 0.7,
                        }}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
});

TargetZones.displayName = "TargetZones";
export default TargetZones;

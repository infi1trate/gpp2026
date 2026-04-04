import { useState, useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Zone {
  id: number;
  x: number;
  y: number;
  driftX: number;
  driftY: number;
}

export interface TargetZonesRef {
  checkHit: (x: number, y: number) => number;
}

const ZONE_RADIUS = 75;
let zoneIdCounter = 0;

const TargetZones = forwardRef<TargetZonesRef, { active: boolean }>(({ active }, ref) => {
  const [zones, setZones] = useState<Zone[]>([]);
  const zonesRef = useRef<Zone[]>([]);

  useEffect(() => { zonesRef.current = zones; }, [zones]);

  const spawnZone = useCallback(() => {
    const zone: Zone = {
      id: ++zoneIdCounter,
      x: (Math.random() - 0.5) * 180,
      y: (Math.random() - 0.5) * 140,
      driftX: (Math.random() - 0.5) * 30,
      driftY: (Math.random() - 0.5) * 25,
    };
    setZones(prev => [...prev, zone].slice(-2));

    const lifetime = 2000 + Math.random() * 2000;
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
    }
  }), []);

  const cx = typeof window !== "undefined" ? document.documentElement.clientWidth / 2 : 500;
  const cy = typeof window !== "undefined" ? window.innerHeight / 2 : 400;

  return (
    <div className="fixed inset-0 pointer-events-none z-[156]" aria-hidden="true">
      <AnimatePresence>
        {zones.map(zone => (
          <motion.div
            key={zone.id}
            className="absolute rounded-full"
            style={{
              left: cx + zone.x,
              top: cy + zone.y,
              width: ZONE_RADIUS * 2,
              height: ZONE_RADIUS * 2,
              transform: "translate(-50%, -50%)",
              background: `radial-gradient(circle, hsla(25, 90%, 55%, 0.22) 0%, hsla(5, 85%, 50%, 0.08) 55%, transparent 72%)`,
            }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{
              scale: [1, 1.05, 1],
              opacity: 1,
              x: [0, zone.driftX, zone.driftX * 0.6],
              y: [0, zone.driftY, zone.driftY * 0.4],
            }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{
              scale: { repeat: Infinity, duration: 1.8, ease: "easeInOut" },
              opacity: { duration: 0.2 },
              x: { duration: 3, ease: "easeInOut" },
              y: { duration: 3, ease: "easeInOut" },
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
});

TargetZones.displayName = "TargetZones";
export default TargetZones;
